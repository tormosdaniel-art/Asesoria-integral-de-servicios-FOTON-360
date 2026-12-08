import { useEffect, useMemo, useState } from 'react';
import {
  ActivityItem,
  CallOutcome,
  DailyMotivationLog,
  Lead,
  LeadStage,
  SalesRepProfile,
  UploadedInvoice,
} from './types';
import {
  INITIAL_LEADS,
  INITIAL_MOTIVATION_LOGS,
  INITIAL_REP_PROFILE,
  STAGE_CONFIG,
} from './data/mockData';
import { NavSection, Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { ProspectFinderView } from './components/ProspectFinderView';
import { PipelineBoardView } from './components/PipelineBoardView';
import { CallingWorkspaceView } from './components/CallingWorkspaceView';
import { MotivationView } from './components/MotivationView';
import { InvoiceStudyPortalView } from './components/InvoiceStudyPortalView';
import { LeadDetailModal } from './components/LeadDetailModal';

const STORAGE_KEYS = {
  LEADS: 'hunter_foton_360_leads_v1',
  REP: 'hunter_foton_360_rep_v1',
  LOGS: 'hunter_foton_360_logs_v1',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function makeActivity(
  type: ActivityItem['type'],
  summary: string,
  outcome?: CallOutcome
): ActivityItem {
  return {
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    type,
    summary,
    outcome,
  };
}

export function App() {
  const [leads, setLeads] = useState<Lead[]>(() =>
    loadFromStorage(STORAGE_KEYS.LEADS, INITIAL_LEADS)
  );
  const [repProfile, setRepProfile] = useState<SalesRepProfile>(() =>
    loadFromStorage(STORAGE_KEYS.REP, INITIAL_REP_PROFILE)
  );
  const [motivationLogs, setMotivationLogs] = useState<DailyMotivationLog[]>(
    () => loadFromStorage(STORAGE_KEYS.LOGS, INITIAL_MOTIVATION_LOGS)
  );

  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [modalLeadId, setModalLeadId] = useState<string | null>(null);
  const [portalLeadId, setPortalLeadId] = useState<string | undefined>(
    undefined
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.LEADS, JSON.stringify(leads));
    } catch {
      // Ignorar errores de cuota en almacenamiento local
    }
  }, [leads]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.REP, JSON.stringify(repProfile));
    } catch {
      // Ignorar errores de cuota en almacenamiento local
    }
  }, [repProfile]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(motivationLogs));
    } catch {
      // Ignorar errores de cuota en almacenamiento local
    }
  }, [motivationLogs]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const awardXp = (amount: number) => {
    setRepProfile((prev) => ({
      ...prev,
      xp: prev.xp + amount,
    }));
  };

  const todayKey = new Date().toISOString().slice(0, 10);
  const todayLog = useMemo(
    () => motivationLogs.find((l) => l.date === todayKey),
    [motivationLogs, todayKey]
  );

  const totalInvoices = useMemo(
    () => leads.reduce((sum, l) => sum + l.invoices.length, 0),
    [leads]
  );

  const selectedModalLead = useMemo(
    () => leads.find((l) => l.id === modalLeadId) || null,
    [leads, modalLeadId]
  );

  const handleAddLead = (
    newLeadData: Omit<
      Lead,
      | 'id'
      | 'createdAt'
      | 'lastActivityAt'
      | 'publicStudyToken'
      | 'invoices'
      | 'activities'
    >
  ) => {
    const nowIso = new Date().toISOString();
    const slug = newLeadData.companyName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 18);
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);

    const created: Lead = {
      ...newLeadData,
      id: `lead-${Date.now()}`,
      createdAt: nowIso,
      lastActivityAt: nowIso,
      publicStudyToken: `foton-${slug || 'lead'}-${randomSuffix}`,
      invoices: [],
      activities: [
        makeActivity(
          'created',
          `Lead añadido (${newLeadData.source}) en etapa ${STAGE_CONFIG[newLeadData.stage].label}.`
        ),
      ],
    };

    setLeads((prev) => [created, ...prev]);
    awardXp(20);
    showToast(`"${created.companyName}" añadido al embudo (+20 XP)`);
  };

  const handleChangeStage = (leadId: string, newStage: LeadStage) => {
    const nowIso = new Date().toISOString();
    const stageLabel = STAGE_CONFIG[newStage].label;
    setLeads((prev) =>
      prev.map((lead) => {
        if (lead.id !== leadId) return lead;
        return {
          ...lead,
          stage: newStage,
          lastActivityAt: nowIso,
          activities: [
            makeActivity('stage_change', `Etapa actualizada a: ${stageLabel}.`),
            ...lead.activities,
          ],
        };
      })
    );
    awardXp(newStage === 'ganado' ? 100 : 15);
    showToast(`Etapa actualizada a "${stageLabel}"`);
  };

  const handleUpdateLead = (leadId: string, patch: Partial<Lead>) => {
    const nowIso = new Date().toISOString();
    setLeads((prev) =>
      prev.map((lead) => {
        if (lead.id !== leadId) return lead;
        return {
          ...lead,
          ...patch,
          lastActivityAt: nowIso,
          activities: [
            makeActivity('note', 'Ficha del negocio actualizada.'),
            ...lead.activities,
          ],
        };
      })
    );
    showToast('Cambios guardados en la ficha');
  };

  const handleDeleteLead = (leadId: string) => {
    setLeads((prev) => prev.filter((l) => l.id !== leadId));
    if (modalLeadId === leadId) setModalLeadId(null);
    showToast('Negocio eliminado del embudo');
  };

  const handleAddNote = (leadId: string, noteText: string) => {
    const nowIso = new Date().toISOString();
    setLeads((prev) =>
      prev.map((lead) => {
        if (lead.id !== leadId) return lead;
        return {
          ...lead,
          lastActivityAt: nowIso,
          activities: [
            makeActivity('note', `Nota: ${noteText}`),
            ...lead.activities,
          ],
        };
      })
    );
    awardXp(10);
    showToast('Nota añadida al historial (+10 XP)');
  };

  const handleRecordCallOutcome = (
    leadId: string,
    outcome: CallOutcome,
    noteText?: string
  ) => {
    const nowIso = new Date().toISOString();
    const xpMap: Record<CallOutcome, number> = {
      contesta_interesado: 35,
      pedir_factura_email: 45,
      pide_info_whatsapp: 25,
      ocupado_llamar_luego: 15,
      no_contesta: 10,
      no_le_interesa: 10,
      numero_equivocado: 5,
    };

    const nextStageMap: Partial<Record<CallOutcome, LeadStage>> = {
      contesta_interesado: 'contacto_efectivo',
      pedir_factura_email: 'solicitud_factura',
      pide_info_whatsapp: 'solicitud_factura',
      ocupado_llamar_luego: 'intento_contacto',
      no_contesta: 'intento_contacto',
      no_le_interesa: 'perdido',
    };

    const labelMap: Record<CallOutcome, string> = {
      contesta_interesado: 'Llamada: contesta e interesado',
      pedir_factura_email: 'Llamada: solicitud de factura / enlace',
      pide_info_whatsapp: 'Llamada: solicita información por WhatsApp',
      ocupado_llamar_luego: 'Llamada: ocupado, llamar más tarde',
      no_contesta: 'Llamada: no contesta',
      no_le_interesa: 'Llamada: no le interesa',
      numero_equivocado: 'Llamada: número equivocado',
    };

    setLeads((prev) =>
      prev.map((lead) => {
        if (lead.id !== leadId) return lead;
        const suggestedStage = nextStageMap[outcome];
        const updatedStage =
          suggestedStage &&
          lead.stage !== 'ganado' &&
          lead.stage !== 'factura_recibida' &&
          lead.stage !== 'propuesta_enviada'
            ? suggestedStage
            : lead.stage;

        const summary = noteText
          ? `${labelMap[outcome]} — "${noteText}"`
          : labelMap[outcome];

        return {
          ...lead,
          stage: updatedStage,
          lastActivityAt: nowIso,
          activities: [
            makeActivity('call', summary, outcome),
            ...lead.activities,
          ],
        };
      })
    );

    const gainedXp = xpMap[outcome] || 10;
    awardXp(gainedXp);
    showToast(`Llamada registrada (+${gainedXp} XP)`);
  };

  const handleLogQuickCall = (lead: Lead) => {
    const nowIso = new Date().toISOString();
    setLeads((prev) =>
      prev.map((item) => {
        if (item.id !== lead.id) return item;
        return {
          ...item,
          stage: item.stage === 'nuevo_lead' ? 'intento_contacto' : item.stage,
          lastActivityAt: nowIso,
          activities: [
            makeActivity(
              'call',
              `Marcación iniciada hacia ${lead.phone}.`,
              'no_contesta'
            ),
            ...item.activities,
          ],
        };
      })
    );
    awardXp(10);
  };

  const handleQuickDashboardCall = () => {
    const target = leads[0];
    if (!target) {
      awardXp(10);
      showToast('+1 llamada sumada (+10 XP)');
      return;
    }
    handleLogQuickCall(target);
    showToast(`Llamada rápida registrada en ${target.companyName} (+10 XP)`);
  };

  const handleSendWhatsappStudyLink = (lead: Lead) => {
    const studyUrl = `${window.location.origin}/estudio/${lead.publicStudyToken}`;
    const greetingName = lead.contactName || 'responsable';
    const message = `Hola ${greetingName}, soy ${repProfile.name.split(' ')[0]} de Fotón 360. Aquí tienes el enlace directo para subir la última factura de ${lead.companyName} y preparar el estudio de ahorro energético sin compromiso: ${studyUrl}`;

    const cleanPhone = lead.phone.replace(/[^0-9]/g, '');
    const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;

    const nowIso = new Date().toISOString();
    setLeads((prev) =>
      prev.map((item) => {
        if (item.id !== lead.id) return item;
        return {
          ...item,
          stage:
            item.stage === 'nuevo_lead' ||
            item.stage === 'intento_contacto' ||
            item.stage === 'contacto_efectivo'
              ? 'solicitud_factura'
              : item.stage,
          lastActivityAt: nowIso,
          activities: [
            makeActivity(
              'whatsapp',
              'Enlace de estudio energético enviado por WhatsApp.',
              'pide_info_whatsapp'
            ),
            ...item.activities,
          ],
        };
      })
    );

    awardXp(20);
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    showToast(`WhatsApp preparado para ${lead.companyName} (+20 XP)`);
  };

  const handleUploadInvoice = (
    leadId: string,
    invoiceData: Omit<UploadedInvoice, 'id' | 'uploadedAt'>
  ) => {
    const nowIso = new Date().toISOString();
    const newInvoice: UploadedInvoice = {
      ...invoiceData,
      id: `inv-${Date.now()}`,
      uploadedAt: nowIso,
    };

    setLeads((prev) =>
      prev.map((lead) => {
        if (lead.id !== leadId) return lead;
        return {
          ...lead,
          stage:
            lead.stage === 'ganado' || lead.stage === 'propuesta_enviada'
              ? lead.stage
              : 'factura_recibida',
          lastActivityAt: nowIso,
          invoices: [newInvoice, ...lead.invoices],
          activities: [
            makeActivity(
              'invoice',
              `Factura recibida: ${newInvoice.fileName} (${newInvoice.sizeKb} KB).`
            ),
            ...lead.activities,
          ],
        };
      })
    );

    awardXp(60);
    showToast(`Factura registrada: ${newInvoice.fileName} (+60 XP)`);
  };

  const handleSaveDailyLog = (
    entry: Omit<DailyMotivationLog, 'date' | 'xpEarned'>
  ) => {
    const xpEarned = 40;
    setMotivationLogs((prev) => {
      const filtered = prev.filter((l) => l.date !== todayKey);
      return [{ ...entry, date: todayKey, xpEarned }, ...filtered];
    });
    awardXp(xpEarned);
    showToast('Check-in diario guardado (+40 XP)');
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 flex flex-col lg:flex-row">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={(sec) => {
          if (sec === 'study_portal' && !portalLeadId && leads[0]) {
            setPortalLeadId(leads[0].id);
          }
          setActiveSection(sec);
        }}
        repProfile={repProfile}
        leadsCount={leads.length}
        invoicesCount={totalInvoices}
        mobileOpen={mobileMenuOpen}
        onToggleMobile={() => setMobileMenuOpen((prev) => !prev)}
      />

      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
        {activeSection === 'dashboard' && (
          <DashboardView
            leads={leads}
            repProfile={repProfile}
            todayLog={todayLog}
            onNavigate={setActiveSection}
            onSelectLead={(id) => setModalLeadId(id)}
            onQuickCallCount={handleQuickDashboardCall}
          />
        )}

        {activeSection === 'prospects' && (
          <ProspectFinderView
            existingLeads={leads}
            onAddLead={handleAddLead}
          />
        )}

        {activeSection === 'pipeline' && (
          <PipelineBoardView
            leads={leads}
            onChangeStage={handleChangeStage}
            onSelectLead={(id) => setModalLeadId(id)}
            onDeleteLead={handleDeleteLead}
            onSendWhatsappStudyLink={handleSendWhatsappStudyLink}
            onLogQuickCall={handleLogQuickCall}
          />
        )}

        {activeSection === 'calling' && (
          <CallingWorkspaceView
            leads={leads}
            repProfile={repProfile}
            onRecordCallOutcome={handleRecordCallOutcome}
            onSendWhatsappStudyLink={handleSendWhatsappStudyLink}
            onSelectLead={(id) => setModalLeadId(id)}
          />
        )}

        {activeSection === 'motivation' && (
          <MotivationView
            repProfile={repProfile}
            logs={motivationLogs}
            onSaveDailyLog={handleSaveDailyLog}
          />
        )}

        {activeSection === 'study_portal' && (
          <InvoiceStudyPortalView
            leads={leads}
            selectedLeadId={portalLeadId}
            onSelectLeadId={(id) => setPortalLeadId(id)}
            onUploadInvoice={handleUploadInvoice}
            onSendWhatsappStudyLink={handleSendWhatsappStudyLink}
          />
        )}
      </main>

      {selectedModalLead && (
        <LeadDetailModal
          lead={selectedModalLead}
          onClose={() => setModalLeadId(null)}
          onUpdateLead={handleUpdateLead}
          onAddNote={handleAddNote}
          onSendWhatsappStudyLink={handleSendWhatsappStudyLink}
          onOpenInvoicePortal={(id) => {
            setPortalLeadId(id);
            setActiveSection('study_portal');
          }}
        />
      )}

      {toastMessage && (
        <div className="fixed bottom-4 right-4 z-50 bg-[#0B1F3A] text-white text-xs font-bold px-4 py-3 rounded-xl shadow-xl border border-sky-400/30">
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default App;

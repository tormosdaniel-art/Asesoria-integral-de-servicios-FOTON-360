import React, { useMemo, useState } from 'react';
import {
  Phone,
  MessageSquare,
  Copy,
  Check,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { CallOutcome, Lead, SalesRepProfile } from '../types';
import { SALES_SCRIPTS, STAGE_CONFIG } from '../data/mockData';

interface CallingWorkspaceViewProps {
  leads: Lead[];
  repProfile: SalesRepProfile;
  onRecordCallOutcome: (
    leadId: string,
    outcome: CallOutcome,
    noteText?: string
  ) => void;
  onSendWhatsappStudyLink: (lead: Lead) => void;
  onSelectLead: (leadId: string) => void;
}

const CALL_OUTCOMES: {
  id: CallOutcome;
  label: string;
  xp: number;
  style: string;
}[] = [
  {
    id: 'contesta_interesado',
    label: 'Contesta e interesado',
    xp: 35,
    style: 'bg-emerald-600 hover:bg-emerald-700 text-white',
  },
  {
    id: 'pedir_factura_email',
    label: 'Pedir factura / enlace',
    xp: 45,
    style: 'bg-[#1E56A0] hover:bg-[#0B1F3A] text-white',
  },
  {
    id: 'pide_info_whatsapp',
    label: 'Enviar info WhatsApp',
    xp: 25,
    style: 'bg-teal-600 hover:bg-teal-700 text-white',
  },
  {
    id: 'ocupado_llamar_luego',
    label: 'Ocupado · llamar luego',
    xp: 15,
    style: 'bg-amber-500 hover:bg-amber-600 text-slate-950',
  },
  {
    id: 'no_contesta',
    label: 'No contesta',
    xp: 10,
    style: 'bg-slate-700 hover:bg-slate-800 text-white',
  },
  {
    id: 'no_le_interesa',
    label: 'No le interesa',
    xp: 10,
    style: 'bg-rose-600 hover:bg-rose-700 text-white',
  },
  {
    id: 'numero_equivocado',
    label: 'Número incorrecto',
    xp: 5,
    style: 'bg-slate-200 hover:bg-slate-300 text-slate-800',
  },
];

export const CallingWorkspaceView: React.FC<CallingWorkspaceViewProps> = ({
  leads,
  repProfile,
  onRecordCallOutcome,
  onSendWhatsappStudyLink,
  onSelectLead,
}) => {
  const callableLeads = useMemo(
    () => leads.filter((l) => l.stage !== 'ganado' && l.stage !== 'perdido'),
    [leads]
  );

  const [currentIndex, setCurrentIndex] = useState(0);
  const [callNote, setCallNote] = useState('');
  const [selectedScriptId, setSelectedScriptId] = useState(SALES_SCRIPTS[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeLead =
    callableLeads[Math.min(currentIndex, Math.max(0, callableLeads.length - 1))] ||
    leads[0];

  const activeScript =
    SALES_SCRIPTS.find((s) => s.id === selectedScriptId) || SALES_SCRIPTS[0];

  const personalizedScript = useMemo(() => {
    if (!activeLead) return activeScript.body;
    const studyUrl = `${window.location.origin}/estudio/${activeLead.publicStudyToken}`;
    return activeScript.body
      .replace(/\[Nombre\]/g, activeLead.contactName || 'responsable')
      .replace(/\[Comercial\]/g, repProfile.name.split(' ')[0] || 'Daniel')
      .replace(/\[Empresa\]/g, activeLead.companyName)
      .replace(/\[Ciudad\]/g, activeLead.city)
      .replace(/\[EnlaceEstudio\]/g, studyUrl)
      .replace(/\[Ahorro\]/g, String(activeLead.estimatedSavingPct || 18))
      .replace(
        /\[EurosMes\]/g,
        String(
          Math.round(
            ((activeLead.estimatedMonthlySpendEur || 1000) *
              (activeLead.estimatedSavingPct || 18)) /
              100
          )
        )
      );
  }, [activeLead, activeScript, repProfile.name]);

  const handleCopyScript = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setCopiedId(null);
    }
  };

  const handleOutcome = (outcome: CallOutcome) => {
    if (!activeLead) return;
    onRecordCallOutcome(activeLead.id, outcome, callNote.trim() || undefined);
    setCallNote('');
    if (callableLeads.length > 1) {
      setCurrentIndex((prev) => (prev + 1) % callableLeads.length);
    }
  };

  if (!activeLead) {
    return (
      <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-slate-600">
        No hay leads disponibles para llamar en este momento.
      </div>
    );
  }

  const stageCfg = STAGE_CONFIG[activeLead.stage];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Plan de Llamadas & Guiones
          </h1>
          <p className="text-sm text-slate-500">
            Marca, registra el resultado en un toque y suma XP para tu racha.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setCurrentIndex((prev) =>
                prev === 0 ? Math.max(0, callableLeads.length - 1) : prev - 1
              )
            }
            className="p-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700"
            aria-label="Lead anterior"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-bold px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-700">
            {Math.min(currentIndex + 1, callableLeads.length)} /{' '}
            {callableLeads.length}
          </span>
          <button
            type="button"
            onClick={() =>
              setCurrentIndex((prev) =>
                callableLeads.length ? (prev + 1) % callableLeads.length : 0
              )
            }
            className="p-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700"
            aria-label="Siguiente lead"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Tarjeta activa de marcación */}
        <div className="xl:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-0.5 rounded-full ${stageCfg.badgeBg} ${stageCfg.badgeText} mb-2`}
              >
                <span className={`w-2 h-2 rounded-full ${stageCfg.dotColor}`} />
                {stageCfg.label}
              </span>
              <button
                type="button"
                onClick={() => onSelectLead(activeLead.id)}
                className="block text-left"
              >
                <h2 className="text-xl font-extrabold text-slate-900 hover:text-[#1E56A0]">
                  {activeLead.companyName}
                </h2>
              </button>
              <p className="text-xs text-slate-500 mt-0.5">
                {activeLead.sector} · {activeLead.address}, {activeLead.city}
              </p>
              {activeLead.contactName && (
                <p className="text-xs font-semibold text-slate-700 mt-1">
                  Contacto: {activeLead.contactName}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`tel:${activeLead.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B1F3A] hover:bg-[#1E56A0] text-white text-xs font-bold shadow transition"
              >
                <Phone className="w-4 h-4" />
                <span>{activeLead.phone}</span>
              </a>
              <button
                type="button"
                onClick={() => onSendWhatsappStudyLink(activeLead)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
              >
                <MessageSquare className="w-4 h-4" />
                <span>WhatsApp Factura</span>
              </button>
            </div>
          </div>

          {activeLead.notes && (
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 text-xs text-slate-700">
              <span className="font-bold text-slate-900">Nota previa: </span>
              {activeLead.notes}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Nota rápida de la llamada (opcional)
            </label>
            <input
              type="text"
              value={callNote}
              onChange={(e) => setCallNote(e.target.value)}
              placeholder="Ej: Hablado con encargado, pide enviar factura por WhatsApp..."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2B7DE9]"
            />
          </div>

          <div>
            <div className="text-xs font-bold text-slate-700 mb-2.5 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>Registrar resultado de la llamada:</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {CALL_OUTCOMES.map((out) => (
                <button
                  key={out.id}
                  type="button"
                  onClick={() => handleOutcome(out.id)}
                  className={`flex items-center justify-between px-4 py-2.5 rounded-xl text-xs font-bold transition shadow-sm ${out.style}`}
                >
                  <span>{out.label}</span>
                  <span className="text-[11px] opacity-90">+{out.xp} XP</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Guiones comerciales personalizados */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <h2 className="text-base font-extrabold text-slate-900">
              Argumentarios Listos
            </h2>

            <div className="flex flex-wrap gap-1.5">
              {SALES_SCRIPTS.map((script) => (
                <button
                  key={script.id}
                  type="button"
                  onClick={() => setSelectedScriptId(script.id)}
                  className={`text-[11px] font-bold px-2.5 py-1 rounded-lg transition ${
                    selectedScriptId === script.id
                      ? 'bg-[#1E56A0] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {script.stageTag}
                </button>
              ))}
            </div>

            <div className="text-xs font-bold text-slate-800 pt-1">
              {activeScript.title}
            </div>

            <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-100 text-xs text-slate-800 whitespace-pre-line leading-relaxed">
              {personalizedScript}
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleCopyScript(personalizedScript, activeScript.id)}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B1F3A] hover:bg-[#1E56A0] text-white text-xs font-bold transition"
          >
            {copiedId === activeScript.id ? (
              <>
                <Check className="w-4 h-4 text-emerald-300" />
                <span>¡Guion copiado!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copiar guion personalizado</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

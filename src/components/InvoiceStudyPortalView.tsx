import React, { useMemo, useState } from 'react';
import {
  FileCheck2,
  Upload,
  Link2,
  Copy,
  Check,
  MessageSquare,
  FileText,
} from 'lucide-react';
import { Lead, UploadedInvoice } from '../types';
import { STAGE_CONFIG } from '../data/mockData';

interface InvoiceStudyPortalViewProps {
  leads: Lead[];
  selectedLeadId?: string;
  onSelectLeadId: (leadId: string) => void;
  onUploadInvoice: (
    leadId: string,
    invoice: Omit<UploadedInvoice, 'id' | 'uploadedAt'>
  ) => void;
  onSendWhatsappStudyLink: (lead: Lead) => void;
}

export const InvoiceStudyPortalView: React.FC<InvoiceStudyPortalViewProps> = ({
  leads,
  selectedLeadId,
  onSelectLeadId,
  onUploadInvoice,
  onSendWhatsappStudyLink,
}) => {
  const activeLead = useMemo(
    () => leads.find((l) => l.id === selectedLeadId) || leads[0],
    [leads, selectedLeadId]
  );

  const [invoiceNotes, setInvoiceNotes] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  const studyUrl = activeLead
    ? `${window.location.origin}/estudio/${activeLead.publicStudyToken}`
    : '';

  const handleCopyUrl = async () => {
    if (!studyUrl) return;
    try {
      await navigator.clipboard.writeText(studyUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      setCopiedLink(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeLead) return;

    onUploadInvoice(activeLead.id, {
      fileName: file.name,
      fileType: file.type || 'application/pdf',
      sizeKb: Math.max(12, Math.round(file.size / 1024)),
      notes: invoiceNotes.trim() || undefined,
    });

    setInvoiceNotes('');
    e.target.value = '';
  };

  const handleSimulateSampleInvoice = () => {
    if (!activeLead) return;
    const safeSlug = activeLead.companyName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');

    onUploadInvoice(activeLead.id, {
      fileName: `factura_energia_${safeSlug || 'cliente'}.pdf`,
      fileType: 'application/pdf',
      sizeKb: 368,
      notes:
        invoiceNotes.trim() ||
        'Factura adjuntada para estudio comparativo de luz y gas.',
    });
    setInvoiceNotes('');
  };

  if (!activeLead) {
    return (
      <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-slate-600">
        Añade primero un negocio en el Buscador B2B para gestionar facturas.
      </div>
    );
  }

  const stageCfg = STAGE_CONFIG[activeLead.stage];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Portal de Facturas & Enlace de Estudio
        </h1>
        <p className="text-sm text-slate-500">
          Comparte el enlace directo con el cliente o sube su factura en PDF/foto para iniciar el estudio.
        </p>
      </div>

      {/* Selector de negocio */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex-1">
          <label className="block text-xs font-bold text-slate-500 mb-1">
            SELECCIONAR NEGOCIO
          </label>
          <select
            value={activeLead.id}
            onChange={(e) => onSelectLeadId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-bold text-slate-900 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#2B7DE9]"
          >
            {leads.map((lead) => (
              <option key={lead.id} value={lead.id}>
                {lead.companyName} — {lead.city} ({lead.invoices.length} factura
                {lead.invoices.length === 1 ? '' : 's'})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`text-xs font-bold px-3 py-1.5 rounded-full ${stageCfg.badgeBg} ${stageCfg.badgeText}`}
          >
            {stageCfg.label}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Enlace del cliente + Subida de factura */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-5">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Link2 className="w-5 h-5 text-[#1E56A0]" />
              <span>Enlace Directo para el Cliente</span>
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Envía este enlace por WhatsApp para que suba su última factura en segundos.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
            <span className="text-xs font-mono text-slate-700 truncate">
              {studyUrl}
            </span>
            <button
              type="button"
              onClick={handleCopyUrl}
              className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0B1F3A] text-white text-xs font-bold"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Copiado</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copiar</span>
                </>
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={() => onSendWhatsappStudyLink(activeLead)}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Enviar enlace por WhatsApp a {activeLead.companyName}</span>
          </button>

          <div className="pt-4 border-t border-slate-100 space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Upload className="w-4 h-4 text-[#1E56A0]" />
              <span>Adjuntar Factura (PDF o Foto)</span>
            </h3>

            <input
              type="text"
              value={invoiceNotes}
              onChange={(e) => setInvoiceNotes(e.target.value)}
              placeholder="Notas de la factura (ej: potencia 10,35 kW, tarifa 2.0TD / 3.0TD)..."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
            />

            <div className="flex flex-wrap items-center gap-2.5">
              <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1E56A0] hover:bg-[#0B1F3A] text-white text-xs font-bold transition">
                <Upload className="w-4 h-4" />
                <span>Seleccionar archivo</span>
                <input
                  type="file"
                  accept=".pdf,image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              <button
                type="button"
                onClick={handleSimulateSampleInvoice}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition"
              >
                <FileCheck2 className="w-4 h-4 text-cyan-700" />
                <span>Registrar factura de prueba</span>
              </button>
            </div>
          </div>
        </div>

        {/* Historial de facturas del negocio */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-extrabold text-slate-900">
              Facturas en {activeLead.companyName}
            </h2>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-cyan-50 text-cyan-800">
              {activeLead.invoices.length} archivo(s)
            </span>
          </div>

          {activeLead.invoices.length === 0 ? (
            <div className="p-8 rounded-xl border border-dashed border-slate-200 text-center text-xs text-slate-500">
              Aún no hay facturas registradas para este negocio. Sube un archivo o envía el enlace por WhatsApp.
            </div>
          ) : (
            <div className="space-y-3">
              {activeLead.invoices.map((inv) => (
                <div
                  key={inv.id}
                  className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/70 flex items-start gap-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-cyan-100 text-cyan-800 flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-extrabold text-slate-900 truncate">
                      {inv.fileName}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {inv.sizeKb} KB · Subida el{' '}
                      {new Date(inv.uploadedAt).toLocaleString('es-ES')}
                    </div>
                    {inv.notes && (
                      <p className="text-xs text-slate-700 mt-1.5">
                        {inv.notes}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

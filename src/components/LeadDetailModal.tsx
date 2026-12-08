import React, { useState } from 'react';
import {
  X,
  Phone,
  MessageSquare,
  FileCheck2,
  Save,
  MapPin,
  Clock,
} from 'lucide-react';
import { Lead, LeadStage } from '../types';
import { STAGE_CONFIG } from '../data/mockData';

interface LeadDetailModalProps {
  lead: Lead;
  onClose: () => void;
  onUpdateLead: (leadId: string, patch: Partial<Lead>) => void;
  onAddNote: (leadId: string, noteText: string) => void;
  onSendWhatsappStudyLink: (lead: Lead) => void;
  onOpenInvoicePortal: (leadId: string) => void;
}

export const LeadDetailModal: React.FC<LeadDetailModalProps> = ({
  lead,
  onClose,
  onUpdateLead,
  onAddNote,
  onSendWhatsappStudyLink,
  onOpenInvoicePortal,
}) => {
  const [contactName, setContactName] = useState(lead.contactName || '');
  const [phone, setPhone] = useState(lead.phone);
  const [email, setEmail] = useState(lead.email || '');
  const [stage, setStage] = useState<LeadStage>(lead.stage);
  const [priority, setPriority] = useState<'Alta' | 'Media' | 'Baja'>(
    lead.priority
  );
  const [estimatedSpend, setEstimatedSpend] = useState(
    String(lead.estimatedMonthlySpendEur || 1000)
  );
  const [notes, setNotes] = useState(lead.notes);
  const [newActivityNote, setNewActivityNote] = useState('');

  const sortedStages = Object.entries(STAGE_CONFIG).sort(
    (a, b) => a[1].order - b[1].order
  ) as [LeadStage, (typeof STAGE_CONFIG)[LeadStage]][];

  const handleSaveChanges = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateLead(lead.id, {
      contactName: contactName.trim() || undefined,
      phone: phone.trim(),
      email: email.trim() || undefined,
      stage,
      priority,
      estimatedMonthlySpendEur: Number(estimatedSpend) || 0,
      notes,
    });
    onClose();
  };

  const handleAddActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newActivityNote.trim()) return;
    onAddNote(lead.id, newActivityNote.trim());
    setNewActivityNote('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-[1px]"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl border border-slate-200 p-5 sm:p-7 space-y-6">
        {/* Cabecera */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <span className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-[#1E56A0] mb-1">
              {lead.sector}
            </span>
            <h2 className="text-xl font-extrabold text-slate-900">
              {lead.companyName}
            </h2>
            <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              <span>
                {lead.address}, {lead.city}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            aria-label="Cerrar ficha"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Botones de acción rápida */}
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`tel:${lead.phone.replace(/\s+/g, '')}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B1F3A] text-white text-xs font-bold"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Llamar ({lead.phone})</span>
          </a>

          <button
            type="button"
            onClick={() => onSendWhatsappStudyLink(lead)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Enviar enlace WhatsApp</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onOpenInvoicePortal(lead.id);
              onClose();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-700 text-white text-xs font-bold"
          >
            <FileCheck2 className="w-3.5 h-3.5" />
            <span>Facturas ({lead.invoices.length})</span>
          </button>
        </div>

        {/* Formulario de datos del lead */}
        <form onSubmit={handleSaveChanges} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Persona de contacto
              </label>
              <input
                type="text"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Teléfono
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Etapa del embudo
              </label>
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value as LeadStage)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white font-semibold"
              >
                {sortedStages.map(([key, cfg]) => (
                  <option key={key} value={key}>
                    {cfg.order}. {cfg.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Prioridad
              </label>
              <select
                value={priority}
                onChange={(e) =>
                  setPriority(e.target.value as 'Alta' | 'Media' | 'Baja')
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white font-semibold"
              >
                <option value="Alta">Alta</option>
                <option value="Media">Media</option>
                <option value="Baja">Baja</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">
                Gasto mensual estimado (€)
              </label>
              <input
                type="number"
                min={0}
                value={estimatedSpend}
                onChange={(e) => setEstimatedSpend(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              Notas generales del negocio
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1E56A0] hover:bg-[#0B1F3A] text-white text-xs font-bold"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Guardar cambios</span>
            </button>
          </div>
        </form>

        {/* Historial de actividad */}
        <div className="pt-4 border-t border-slate-100 space-y-3">
          <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-[#1E56A0]" />
            <span>Historial de Actividad</span>
          </h3>

          <form onSubmit={handleAddActivity} className="flex gap-2">
            <input
              type="text"
              value={newActivityNote}
              onChange={(e) => setNewActivityNote(e.target.value)}
              placeholder="Añadir nota de seguimiento..."
              className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold"
            >
              Añadir
            </button>
          </form>

          <div className="space-y-2 max-h-48 overflow-y-auto">
            {lead.activities.map((act) => (
              <div
                key={act.id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs flex items-start justify-between gap-3"
              >
                <span className="text-slate-800 font-medium">
                  {act.summary}
                </span>
                <span className="text-[10px] text-slate-400 shrink-0">
                  {new Date(act.timestamp).toLocaleDateString('es-ES')}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

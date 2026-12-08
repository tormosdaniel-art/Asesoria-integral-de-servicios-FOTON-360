import React, { useMemo, useState } from 'react';
import {
  Phone,
  MessageSquare,
  FileCheck2,
  Search,
  ChevronRight,
  Trash2,
} from 'lucide-react';
import { Lead, LeadStage } from '../types';
import { STAGE_CONFIG } from '../data/mockData';

interface PipelineBoardViewProps {
  leads: Lead[];
  onChangeStage: (leadId: string, stage: LeadStage) => void;
  onSelectLead: (leadId: string) => void;
  onDeleteLead: (leadId: string) => void;
  onSendWhatsappStudyLink: (lead: Lead) => void;
  onLogQuickCall: (lead: Lead) => void;
}

export const PipelineBoardView: React.FC<PipelineBoardViewProps> = ({
  leads,
  onChangeStage,
  onSelectLead,
  onDeleteLead,
  onSendWhatsappStudyLink,
  onLogQuickCall,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [stageFilter, setStageFilter] = useState<string>('ALL');

  const sortedStages = useMemo(
    () =>
      Object.entries(STAGE_CONFIG).sort((a, b) => a[1].order - b[1].order) as [
        LeadStage,
        (typeof STAGE_CONFIG)[LeadStage]
      ][],
    []
  );

  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      const matchesStage = stageFilter === 'ALL' || lead.stage === stageFilter;
      const q = searchTerm.trim().toLowerCase();
      const matchesSearch =
        !q ||
        lead.companyName.toLowerCase().includes(q) ||
        (lead.contactName && lead.contactName.toLowerCase().includes(q)) ||
        lead.phone.toLowerCase().includes(q) ||
        lead.city.toLowerCase().includes(q);
      return matchesStage && matchesSearch;
    });
  }, [leads, searchTerm, stageFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Embudo CRM · 10 Etapas
          </h1>
          <p className="text-sm text-slate-500">
            Avanza cada oportunidad desde el primer contacto hasta la firma y el ahorro.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold text-slate-700 bg-white px-3.5 py-2 rounded-xl border border-slate-200 shadow-sm">
          <span>Total filtrados:</span>
          <span className="text-[#1E56A0]">{filteredLeads.length}</span>
        </div>
      </div>

      {/* Barra de búsqueda y filtro por etapa */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por empresa, contacto, teléfono o ciudad..."
            className="w-full pl-10 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2B7DE9]"
          />
        </div>

        <select
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#2B7DE9]"
        >
          <option value="ALL">Todas las etapas ({leads.length})</option>
          {sortedStages.map(([key, cfg]) => (
            <option key={key} value={key}>
              {cfg.order}. {cfg.label}
            </option>
          ))}
        </select>
      </div>

      {/* Chips rápidos de etapas */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setStageFilter('ALL')}
          className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition ${
            stageFilter === 'ALL'
              ? 'bg-[#0B1F3A] text-white'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          Todos ({leads.length})
        </button>
        {sortedStages.map(([key, cfg]) => {
          const count = leads.filter((l) => l.stage === key).length;
          const active = stageFilter === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setStageFilter(key)}
              className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition ${
                active
                  ? 'bg-[#1E56A0] text-white'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${cfg.dotColor}`} />
              <span>{cfg.shortLabel}</span>
              <span className="opacity-75">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Listado de tarjetas de leads */}
      {filteredLeads.length === 0 ? (
        <div className="bg-white p-10 rounded-2xl border border-slate-200/80 text-center text-slate-500 text-sm">
          No hay negocios que coincidan con el filtro actual.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredLeads.map((lead) => {
            const stageCfg = STAGE_CONFIG[lead.stage];
            return (
              <div
                key={lead.id}
                className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:border-[#2B7DE9]/60 transition flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span
                      className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full ${stageCfg.badgeBg} ${stageCfg.badgeText}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${stageCfg.dotColor}`} />
                      {stageCfg.label}
                    </span>

                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md ${
                        lead.priority === 'Alta'
                          ? 'bg-rose-50 text-rose-700'
                          : lead.priority === 'Media'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      Prioridad {lead.priority}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectLead(lead.id)}
                    className="text-left group w-full"
                  >
                    <h3 className="text-base font-extrabold text-slate-900 group-hover:text-[#1E56A0] flex items-center gap-1">
                      <span className="truncate">{lead.companyName}</span>
                      <ChevronRight className="w-4 h-4 shrink-0 opacity-50 group-hover:opacity-100" />
                    </h3>
                  </button>

                  <p className="text-xs text-slate-500 mt-0.5">
                    {lead.sector} · {lead.city}
                  </p>
                  {lead.contactName && (
                    <p className="text-xs font-medium text-slate-700 mt-1">
                      Contacto: {lead.contactName}
                    </p>
                  )}

                  <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800">{lead.phone}</span>
                    {lead.invoices.length > 0 ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full">
                        <FileCheck2 className="w-3.5 h-3.5" />
                        {lead.invoices.length} factura(s)
                      </span>
                    ) : (
                      <span className="text-slate-400">
                        ~{lead.estimatedMonthlySpendEur || 950}€/mes
                      </span>
                    )}
                  </div>
                </div>

                {/* Selector directo de etapa + acciones rápidas */}
                <div className="space-y-2.5">
                  <select
                    value={lead.stage}
                    onChange={(e) =>
                      onChangeStage(lead.id, e.target.value as LeadStage)
                    }
                    aria-label={`Etapa de ${lead.companyName}`}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-800 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#2B7DE9]"
                  >
                    {sortedStages.map(([key, cfg]) => (
                      <option key={key} value={key}>
                        {cfg.order}. {cfg.label}
                      </option>
                    ))}
                  </select>

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <a
                        href={`tel:${lead.phone.replace(/\s+/g, '')}`}
                        onClick={() => onLogQuickCall(lead)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1E56A0] hover:bg-[#0B1F3A] text-white text-xs font-bold transition"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        <span>Llamar</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => onSendWhatsappStudyLink(lead)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onDeleteLead(lead.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                      title="Eliminar lead"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

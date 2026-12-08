import React from 'react';
import {
  PhoneCall,
  FileSpreadsheet,
  TrendingUp,
  Sparkles,
  ArrowRight,
  Building2,
  Flame,
  CalendarClock,
} from 'lucide-react';
import { DailyMotivationLog, Lead, SalesRepProfile } from '../types';
import { STAGE_CONFIG } from '../data/mockData';
import { NavSection } from './Sidebar';

interface DashboardViewProps {
  leads: Lead[];
  repProfile: SalesRepProfile;
  todayLog?: DailyMotivationLog;
  onNavigate: (section: NavSection) => void;
  onSelectLead: (leadId: string) => void;
  onQuickCallCount: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  leads,
  repProfile,
  todayLog,
  onNavigate,
  onSelectLead,
  onQuickCallCount,
}) => {
  const totalInvoices = leads.reduce((acc, l) => acc + l.invoices.length, 0);
  const totalEstimatedMonthlyEur = leads.reduce(
    (acc, l) => acc + (l.estimatedMonthlySpendEur || 0),
    0
  );
  const avgSavingPct =
    leads.length > 0
      ? Math.round(
          leads.reduce((acc, l) => acc + (l.estimatedSavingPct || 15), 0) /
            leads.length
        )
      : 15;

  const callsLoggedToday = leads.reduce(
    (acc, l) =>
      acc +
      l.activities.filter(
        (a) =>
          a.type === 'call' &&
          a.timestamp.startsWith(new Date().toISOString().slice(0, 10))
      ).length,
    0
  );

  const callsProgressPct = Math.min(
    100,
    Math.round((callsLoggedToday / Math.max(1, repProfile.dailyCallsTarget)) * 100)
  );
  const invoicesProgressPct = Math.min(
    100,
    Math.round(
      (totalInvoices / Math.max(1, repProfile.dailyInvoicesTarget)) * 100
    )
  );

  const sortedStages = Object.entries(STAGE_CONFIG).sort(
    (a, b) => a[1].order - b[1].order
  );

  const priorityLeads = [...leads]
    .sort((a, b) => {
      const pWeight = { Alta: 3, Media: 2, Baja: 1 };
      return pWeight[b.priority] - pWeight[a.priority];
    })
    .slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Cabecera de bienvenida */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-gradient-to-r from-[#0B1F3A] via-[#1E56A0] to-[#2B7DE9] text-white p-6 rounded-2xl shadow-md">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-white/15 text-sky-100 mb-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Modo Caza Activa · Energía & Gas B2B</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Hola, {repProfile.name}
          </h1>
          <p className="text-sm text-sky-100/90 mt-1">
            {todayLog?.focusGoal
              ? `Objetivo de hoy: ${todayLog.focusGoal}`
              : 'Registra tu estado y objetivo diario en Motivación & Rachas para arrancar a tope.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onQuickCallCount}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs shadow transition"
          >
            <PhoneCall className="w-4 h-4" />
            <span>+1 Llamada Rápida</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('prospects')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-xs border border-white/20 transition"
          >
            <span>Buscar Negocios</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* KPIs principales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-2">
            <span>LEADS ACTIVOS</span>
            <Building2 className="w-4 h-4 text-[#1E56A0]" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900">
            {leads.length}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Ahorro medio estimado:{' '}
            <span className="font-bold text-emerald-600">~{avgSavingPct}%</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-2">
            <span>FACTURAS RECIBIDAS</span>
            <FileSpreadsheet className="w-4 h-4 text-cyan-600" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900">
            {totalInvoices}
          </div>
          <div className="mt-2 w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-cyan-600 rounded-full"
              style={{ width: `${invoicesProgressPct}%` }}
            />
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            Meta diaria: {repProfile.dailyInvoicesTarget} facturas
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-2">
            <span>LLAMADAS HOY</span>
            <PhoneCall className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900">
            {callsLoggedToday}
            <span className="text-sm font-semibold text-slate-400">
              /{repProfile.dailyCallsTarget}
            </span>
          </div>
          <div className="mt-2 w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-indigo-600 rounded-full"
              style={{ width: `${callsProgressPct}%` }}
            />
          </div>
          <div className="text-[11px] text-slate-500 mt-1">
            {callsProgressPct}% del objetivo diario
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold mb-2">
            <span>POTENCIAL MENSUAL</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-3xl font-extrabold text-slate-900">
            {totalEstimatedMonthlyEur.toLocaleString('es-ES')}€
          </div>
          <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-amber-500" />
            <span>Racha actual: {repProfile.streakDays} días</span>
          </div>
        </div>
      </div>

      {/* Embudo resumido + Próximos leads */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-extrabold text-slate-900">
                Distribución del Embudo (10 Etapas)
              </h2>
              <p className="text-xs text-slate-500">
                Visión rápida de dónde están tus oportunidades energéticas
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('pipeline')}
              className="text-xs font-bold text-[#1E56A0] hover:underline flex items-center gap-1"
            >
              <span>Abrir Embudo</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {sortedStages.map(([stageKey, cfg]) => {
              const count = leads.filter((l) => l.stage === stageKey).length;
              return (
                <button
                  key={stageKey}
                  type="button"
                  onClick={() => onNavigate('pipeline')}
                  className="p-3 rounded-xl border border-slate-200/80 hover:border-[#2B7DE9] bg-slate-50/70 hover:bg-blue-50/40 text-left transition"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className={`w-2.5 h-2.5 rounded-full ${cfg.dotColor}`} />
                    <span className="text-lg font-extrabold text-slate-900">
                      {count}
                    </span>
                  </div>
                  <div className="text-[11px] font-bold text-slate-700 leading-snug">
                    {cfg.label}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-[#1E56A0]" />
              <span>Prioridades del Día</span>
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('calling')}
              className="text-xs font-bold text-[#1E56A0] hover:underline"
            >
              Llamar
            </button>
          </div>

          <div className="space-y-3">
            {priorityLeads.map((lead) => {
              const stageCfg = STAGE_CONFIG[lead.stage];
              return (
                <button
                  key={lead.id}
                  type="button"
                  onClick={() => onSelectLead(lead.id)}
                  className="w-full p-3 rounded-xl border border-slate-200/80 hover:border-[#2B7DE9] bg-slate-50/60 text-left transition flex items-start justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-slate-900 truncate">
                      {lead.companyName}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {lead.sector} · {lead.city}
                    </div>
                  </div>
                  <span
                    className={`shrink-0 text-[10px] font-bold px-2 py-0.5 rounded-full ${stageCfg.badgeBg} ${stageCfg.badgeText}`}
                  >
                    {stageCfg.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

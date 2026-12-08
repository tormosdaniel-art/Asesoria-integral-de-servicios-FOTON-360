import React from 'react';
import {
  LayoutDashboard,
  Search,
  Kanban,
  PhoneCall,
  Flame,
  FileCheck2,
  Menu,
  X,
  Zap,
} from 'lucide-react';
import { SalesRepProfile } from '../types';
import { MOTIVATION_LEVELS } from '../data/mockData';

export type NavSection =
  | 'dashboard'
  | 'prospects'
  | 'pipeline'
  | 'calling'
  | 'motivation'
  | 'study_portal';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  repProfile: SalesRepProfile;
  leadsCount: number;
  invoicesCount: number;
  mobileOpen: boolean;
  onToggleMobile: () => void;
}

const NAV_ITEMS: {
  id: NavSection;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    subtitle: 'KPIs, embudo y ritmo diario',
    icon: LayoutDashboard,
  },
  {
    id: 'prospects',
    label: 'Buscador B2B',
    subtitle: 'Captación de negocios y leads',
    icon: Search,
  },
  {
    id: 'pipeline',
    label: 'Embudo CRM',
    subtitle: '10 etapas y seguimiento',
    icon: Kanban,
  },
  {
    id: 'calling',
    label: 'Plan de Llamadas',
    subtitle: 'Marcación y guiones rápidos',
    icon: PhoneCall,
  },
  {
    id: 'motivation',
    label: 'Motivación & Rachas',
    subtitle: 'XP, racha diaria y ánimo',
    icon: Flame,
  },
  {
    id: 'study_portal',
    label: 'Portal Facturas',
    subtitle: 'Enlace cliente y carga PDF/foto',
    icon: FileCheck2,
  },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  repProfile,
  leadsCount,
  invoicesCount,
  mobileOpen,
  onToggleMobile,
}) => {
  const currentLevel =
    [...MOTIVATION_LEVELS]
      .reverse()
      .find((lvl) => repProfile.xp >= lvl.minXp) || MOTIVATION_LEVELS[0];

  const progressPct = Math.min(
    100,
    Math.max(
      8,
      Math.round(
        ((repProfile.xp - currentLevel.minXp) /
          Math.max(1, currentLevel.nextXp - currentLevel.minXp)) *
          100
      )
    )
  );

  const renderContent = () => (
    <div className="flex flex-col h-full bg-[#0B1F3A] text-white select-none">
      {/* Cabecera de marca */}
      <div className="px-5 pt-5 pb-4 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2B7DE9] to-[#1E56A0] flex items-center justify-center shadow-lg shadow-blue-950/50">
            <Zap className="w-5 h-5 text-amber-300 fill-amber-300" />
          </div>
          <div>
            <div className="font-extrabold tracking-tight text-base leading-tight">
              HUNTER FOTÓN <span className="text-sky-400">360</span>
            </div>
            <div className="text-[11px] text-slate-300 font-medium">
              CRM Comercial Energía
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleMobile}
          className="lg:hidden p-1.5 rounded-lg text-slate-300 hover:bg-white/10"
          aria-label="Cerrar menú"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Tarjeta de nivel y racha */}
      <div className="mx-4 mt-4 p-3.5 rounded-xl bg-white/5 border border-white/10">
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="font-semibold text-sky-300 flex items-center gap-1.5">
            <span>{currentLevel.badge}</span>
            <span>{currentLevel.title}</span>
          </span>
          <span className="font-bold text-amber-300">
            🔥 {repProfile.streakDays}d
          </span>
        </div>
        <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden mb-1.5">
          <div
            className="h-full bg-gradient-to-r from-sky-400 to-amber-300 rounded-full transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <div className="flex items-center justify-between text-[11px] text-slate-300">
          <span>{repProfile.xp} XP</span>
          <span>Meta: {currentLevel.nextXp} XP</span>
        </div>
      </div>

      {/* Navegación principal */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectSection(item.id);
                if (mobileOpen) onToggleMobile();
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left transition-all ${
                active
                  ? 'bg-[#1E56A0] text-white shadow-md shadow-blue-950/40 border border-sky-400/30'
                  : 'text-slate-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  active ? 'text-sky-300' : 'text-slate-400'
                }`}
              />
              <div className="flex-1 min-w-0">
                <div className="text-xs font-bold truncate">{item.label}</div>
                <div className="text-[10px] text-slate-400 truncate">
                  {item.subtitle}
                </div>
              </div>
              {item.id === 'pipeline' && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/10 text-sky-200">
                  {leadsCount}
                </span>
              )}
              {item.id === 'study_portal' && invoicesCount > 0 && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                  {invoicesCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Pie del comercial */}
      <div className="p-4 border-t border-white/10 bg-black/20">
        <div className="text-xs font-bold text-white truncate">
          {repProfile.name}
        </div>
        <div className="text-[11px] text-slate-400 truncate">
          {repProfile.role}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Barra superior móvil */}
      <div className="lg:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-3 bg-[#0B1F3A] text-white border-b border-white/10">
        <button
          type="button"
          onClick={onToggleMobile}
          className="p-2 rounded-lg bg-white/10 text-white hover:bg-white/15"
          aria-label="Abrir menú"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2 font-extrabold text-sm">
          <Zap className="w-4 h-4 text-amber-300 fill-amber-300" />
          <span>HUNTER FOTÓN 360</span>
        </div>
        <div className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-400/20 text-amber-300">
          🔥 {repProfile.streakDays}d
        </div>
      </div>

      {/* Drawer móvil */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-[1px]"
            onClick={onToggleMobile}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-50">
            {renderContent()}
          </div>
        </div>
      )}

      {/* Barra lateral fija en escritorio */}
      <aside className="hidden lg:block w-72 shrink-0 h-screen sticky top-0">
        {renderContent()}
      </aside>
    </>
  );
};

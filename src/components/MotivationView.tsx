import React, { useState } from 'react';
import {
  Flame,
  Trophy,
  BatteryCharging,
  Smile,
  CheckCircle2,
  Target,
} from 'lucide-react';
import { DailyMotivationLog, SalesRepProfile } from '../types';
import { MOTIVATION_LEVELS } from '../data/mockData';

interface MotivationViewProps {
  repProfile: SalesRepProfile;
  logs: DailyMotivationLog[];
  onSaveDailyLog: (entry: Omit<DailyMotivationLog, 'date' | 'xpEarned'>) => void;
}

const MOOD_LABELS: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: 'Bajo',
  2: 'Cansado',
  3: 'Normal',
  4: 'Enfocado',
  5: 'Imparable',
};

export const MotivationView: React.FC<MotivationViewProps> = ({
  repProfile,
  logs,
  onSaveDailyLog,
}) => {
  const todayKey = new Date().toISOString().slice(0, 10);
  const existingToday = logs.find((l) => l.date === todayKey);

  const [moodScore, setMoodScore] = useState<1 | 2 | 3 | 4 | 5>(
    existingToday?.moodScore || 4
  );
  const [energyLevel, setEnergyLevel] = useState<1 | 2 | 3 | 4 | 5>(
    existingToday?.energyLevel || 4
  );
  const [focusGoal, setFocusGoal] = useState(
    existingToday?.focusGoal ||
      'Conseguir al menos 5 facturas de clientes B2B hoy'
  );
  const [winsToday, setWinsToday] = useState(existingToday?.winsToday || '');
  const [blockersToday, setBlockersToday] = useState(
    existingToday?.blockersToday || ''
  );
  const [savedBanner, setSavedBanner] = useState(false);

  const currentLevel =
    [...MOTIVATION_LEVELS]
      .reverse()
      .find((lvl) => repProfile.xp >= lvl.minXp) || MOTIVATION_LEVELS[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveDailyLog({
      moodScore,
      energyLevel,
      focusGoal: focusGoal.trim() || 'Cumplir plan de llamadas y facturas',
      winsToday: winsToday.trim(),
      blockersToday: blockersToday.trim(),
      callsTarget: repProfile.dailyCallsTarget,
      invoicesTarget: repProfile.dailyInvoicesTarget,
    });
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2500);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">
          Motivación, Rachas & Ritmo Diario
        </h1>
        <p className="text-sm text-slate-500">
          Mantén el foco, mide tu energía diaria y haz crecer tu racha comercial.
        </p>
      </div>

      {/* Tarjetas de racha, XP y nivel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
            <Flame className="w-6 h-6 fill-amber-500" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">
              RACHA ACTIVA
            </div>
            <div className="text-2xl font-extrabold text-slate-900">
              {repProfile.streakDays} días
            </div>
            <div className="text-[11px] text-slate-400">
              Mejor marca: {repProfile.bestStreakDays} días
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-100 text-[#1E56A0] flex items-center justify-center shrink-0">
            <Trophy className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">
              EXPERIENCIA TOTAL
            </div>
            <div className="text-2xl font-extrabold text-slate-900">
              {repProfile.xp} XP
            </div>
            <div className="text-[11px] text-slate-400">
              Meta siguiente nivel: {currentLevel.nextXp} XP
            </div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-2xl shrink-0">
            {currentLevel.badge}
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">
              RANGO ACTUAL
            </div>
            <div className="text-xl font-extrabold text-slate-900">
              {currentLevel.title}
            </div>
            <div className="text-[11px] text-slate-400">
              Objetivos: {repProfile.dailyCallsTarget} llamadas ·{' '}
              {repProfile.dailyInvoicesTarget} facturas
            </div>
          </div>
        </div>
      </div>

      {/* Formulario de check-in diario + historial */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <form
          onSubmit={handleSubmit}
          className="xl:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-5"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Target className="w-5 h-5 text-[#1E56A0]" />
              <span>Check-in Diario ({todayKey})</span>
            </h2>
            {savedBanner && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
                <CheckCircle2 className="w-4 h-4" />
                Guardado (+40 XP)
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-2">
                <Smile className="w-4 h-4 text-amber-500" />
                <span>Estado de ánimo ({MOOD_LABELS[moodScore]})</span>
              </label>
              <div className="grid grid-cols-5 gap-1.5">
                {([1, 2, 3, 4, 5] as const).map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setMoodScore(val)}
                    className={`py-2 rounded-xl text-xs font-extrabold border transition ${
                      moodScore === val
                        ? 'bg-[#0B1F3A] text-white border-[#0B1F3A]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700 mb-2">
                <BatteryCharging className="w-4 h-4 text-emerald-600" />
                <span>Nivel de energía ({energyLevel}/5)</span>
              </label>
              <div className="grid grid-cols-5 gap-1.5">
                {([1, 2, 3, 4, 5] as const).map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setEnergyLevel(val)}
                    className={`py-2 rounded-xl text-xs font-extrabold border transition ${
                      energyLevel === val
                        ? 'bg-[#1E56A0] text-white border-[#1E56A0]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {val}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Objetivo principal de hoy
            </label>
            <input
              type="text"
              value={focusGoal}
              onChange={(e) => setFocusGoal(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2B7DE9]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Victorias / avances de hoy
              </label>
              <textarea
                rows={3}
                value={winsToday}
                onChange={(e) => setWinsToday(e.target.value)}
                placeholder="Ej: 2 clientes pidieron estudio energético..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2B7DE9]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Bloqueos o ajustes para mañana
              </label>
              <textarea
                rows={3}
                value={blockersToday}
                onChange={(e) => setBlockersToday(e.target.value)}
                placeholder="Ej: Llamar a hostelería fuera de horas punta..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#2B7DE9]"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#0B1F3A] hover:bg-[#1E56A0] text-white text-xs font-bold transition"
            >
              Guardar Check-in Diario
            </button>
          </div>
        </form>

        {/* Historial de registros */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
          <h2 className="text-base font-extrabold text-slate-900">
            Registro de Jornadas
          </h2>

          <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
            {logs.map((entry) => (
              <div
                key={entry.date}
                className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/70 space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-extrabold text-slate-900">
                    {entry.date}
                  </span>
                  <span className="font-bold text-[#1E56A0]">
                    +{entry.xpEarned} XP
                  </span>
                </div>
                <div className="text-[11px] text-slate-600">
                  Ánimo: <span className="font-bold">{entry.moodScore}/5</span> ·
                  Energía:{' '}
                  <span className="font-bold">{entry.energyLevel}/5</span>
                </div>
                <p className="text-xs text-slate-700 font-medium">
                  {entry.focusGoal}
                </p>
                {entry.winsToday && (
                  <p className="text-[11px] text-emerald-700">
                    ✓ {entry.winsToday}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

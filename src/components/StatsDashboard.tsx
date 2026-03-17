'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { PersistedState, DailyHarvestEntry } from '@/lib/storage';
import { GoldCoinIcon, HistoryIcon, FireIcon, ChartIcon, SparkleIcon } from '@/components/PixelIcons';

interface StatsDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  persisted: PersistedState;
}

function SummaryCard({
  icon, label, value, highlight, sub,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  highlight?: boolean;
  sub?: string;
}) {
  return (
    <div className={`flex flex-col items-center justify-center gap-1.5 px-3 py-4 rounded-2xl border ${
      highlight
        ? 'bg-gradient-to-b from-amber-500/20 to-amber-600/10 border-amber-500/40'
        : 'bg-stone-800/60 border-stone-700/60'
    }`}>
      <span className={`${highlight ? 'text-amber-400' : 'text-stone-400'}`}>{icon}</span>
      <p className={`font-pixel text-sm font-bold leading-tight ${highlight ? 'text-amber-300' : 'text-stone-100'}`}>
        {value}
      </p>
      <p className="font-pixel text-[7px] text-stone-500 uppercase tracking-widest text-center leading-tight">
        {label}
      </p>
      {sub && (
        <p className="font-pixel text-[6px] text-stone-600 leading-none">{sub}</p>
      )}
    </div>
  );
}

function getLast14Days(dailyHarvest: DailyHarvestEntry[]) {
  return Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - i));
    const key = d.toISOString().split('T')[0];
    const entry = dailyHarvest.find((h) => h.date === key);
    const dow = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'][d.getDay()];
    return {
      key,
      label: dow,
      dayNum: d.getDate(),
      count: entry?.count ?? 0,
      goldEarned: entry?.goldEarned ?? 0,
      isToday: i === 13,
    };
  });
}

function formatBarLabel(val: number, tab: 'harvests' | 'gold'): string {
  if (tab === 'gold' && val >= 1000) return `${(val / 1000).toFixed(1)}k`;
  return String(val);
}

export default function StatsDashboard({ isOpen, onClose, persisted }: StatsDashboardProps) {
  const [tab, setTab] = useState<'harvests' | 'gold'>('harvests');

  const days = getLast14Days(persisted.dailyHarvest);
  const values = days.map((d) => (tab === 'harvests' ? d.count : d.goldEarned));
  const maxValue = Math.max(...values, 1);

  const BAR_MAX_H = 72;
  const BAR_MIN_H = 3;

  const activeDays = persisted.dailyHarvest.length;
  const avgHarvests = activeDays > 0
    ? (persisted.dailyHarvest.reduce((s, d) => s + d.count, 0) / activeDays).toFixed(1)
    : '0';
  const bestDayCount = persisted.dailyHarvest.reduce((m, d) => Math.max(m, d.count), 0);
  const totalGoldAllTime = persisted.dailyHarvest.reduce((s, d) => s + d.goldEarned, 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            className="relative z-10 w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl"
            style={{
              background: 'linear-gradient(160deg, #1c1917 0%, #141210 100%)',
              border: '1px solid #3d3530',
              boxShadow: '0 0 0 1px #2a2220, 0 24px 64px rgba(0,0,0,0.7)',
            }}
            initial={{ scale: 0.92, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 10 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 pt-5 pb-4">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center">
                  <ChartIcon className="w-3.5 h-3.5 text-amber-400" />
                </div>
                <h2 className="font-pixel text-[10px] text-stone-200 tracking-wide">Statistics</h2>
              </div>
              <button
                onClick={onClose}
                className="w-7 h-7 rounded-xl bg-stone-800/80 border border-stone-700/60 flex items-center justify-center text-stone-400 hover:text-stone-200 hover:bg-stone-700/80 transition-colors font-pixel text-[10px]"
              >
                ✕
              </button>
            </div>

            {/* Divider */}
            <div className="mx-5 h-px bg-gradient-to-r from-transparent via-stone-700/80 to-transparent" />

            <div className="p-5 space-y-5">
              {/* Summary cards 2x2 */}
              <div className="grid grid-cols-2 gap-2.5">
                <SummaryCard
                  icon={<GoldCoinIcon className="w-5 h-5" />}
                  label="Total Gold"
                  value={`${persisted.totalGold.toLocaleString()}G`}
                  highlight
                />
                <SummaryCard
                  icon={<HistoryIcon className="w-5 h-5" />}
                  label="Harvests"
                  value={persisted.totalHarvests}
                />
                <SummaryCard
                  icon={<FireIcon className="w-5 h-5" />}
                  label="Streak"
                  value={`${persisted.currentStreak}d`}
                  highlight={persisted.currentStreak >= 3}
                  sub={persisted.currentStreak >= 3 ? 'on fire!' : undefined}
                />
                <SummaryCard
                  icon={<SparkleIcon className="w-5 h-5" />}
                  label="Best Streak"
                  value={`${persisted.bestStreak}d`}
                />
              </div>

              {/* Chart section */}
              <div className="rounded-2xl bg-stone-900/60 border border-stone-800/80 p-4 space-y-3">
                {/* Tab toggle + label */}
                <div className="flex items-center justify-between">
                  <p className="font-pixel text-[8px] text-stone-500 uppercase tracking-widest">
                    Last 14 Days
                  </p>
                  <div className="flex rounded-xl overflow-hidden border border-stone-700/80 bg-stone-800/60">
                    {(['harvests', 'gold'] as const).map((t) => (
                      <button
                        key={t}
                        className={`font-pixel text-[7px] px-3 py-1.5 transition-colors capitalize ${
                          tab === t
                            ? 'bg-amber-500 text-stone-900'
                            : 'text-stone-500 hover:text-stone-300'
                        }`}
                        onClick={() => setTab(t)}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Bar chart */}
                <div className="flex items-end gap-1" style={{ height: 88 }}>
                  {days.map((day, i) => {
                    const val = values[i];
                    const barH = val > 0
                      ? BAR_MIN_H + (val / maxValue) * (BAR_MAX_H - BAR_MIN_H)
                      : BAR_MIN_H;
                    return (
                      <div key={day.key} className="flex-1 flex flex-col items-center justify-end gap-1 h-full">
                        {val > 0 && (
                          <span className={`font-pixel text-[5px] leading-none ${day.isToday ? 'text-amber-400' : 'text-stone-500'}`}>
                            {formatBarLabel(val, tab)}
                          </span>
                        )}
                        <motion.div
                          key={`${tab}-${day.key}`}
                          className={`w-full rounded-sm ${
                            day.isToday
                              ? 'bg-amber-400'
                              : val > 0
                              ? 'bg-stone-500'
                              : 'bg-stone-800/60'
                          }`}
                          style={day.isToday && val > 0 ? { boxShadow: '0 0 6px rgba(251,191,36,0.5)' } : {}}
                          initial={{ height: 0 }}
                          animate={{ height: barH }}
                          transition={{ delay: i * 0.025, duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                        />
                      </div>
                    );
                  })}
                </div>

                {/* Day labels */}
                <div className="flex gap-1">
                  {days.map((day, i) => (
                    <div key={day.key} className="flex-1 text-center">
                      <span className={`font-pixel text-[5px] leading-none ${
                        day.isToday ? 'text-amber-400' : 'text-stone-700'
                      }`}>
                        {day.isToday ? '★' : (i % 2 === 0 ? day.dayNum : '')}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Footer stats */}
                <div className="flex justify-between font-pixel text-[7px] text-stone-600 pt-1 border-t border-stone-800">
                  <span>avg {avgHarvests}/day</span>
                  {bestDayCount > 0 && <span>best: {bestDayCount} {tab === 'gold' ? 'G' : '🌿'}</span>}
                </div>
              </div>

              {/* Total gold earned row */}
              {totalGoldAllTime > 0 && (
                <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-stone-900/40 border border-stone-800/60">
                  <span className="font-pixel text-[7px] text-stone-500 uppercase tracking-widest">Total Earned (30d)</span>
                  <span className="font-pixel text-[9px] text-amber-400">{totalGoldAllTime.toLocaleString()}G</span>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

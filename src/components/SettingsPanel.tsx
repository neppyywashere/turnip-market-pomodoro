'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Season } from '@/lib/seasons';
import { getAllSeasons } from '@/lib/seasons';
import { GearIcon, SpeakerIcon, LeafIcon } from '@/components/PixelIcons';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  soundEnabled: boolean;
  bgmEnabled: boolean;
  seasonOverride: string | null;
  onUpdateFocus: (val: number) => void;
  onUpdateShortBreak: (val: number) => void;
  onUpdateLongBreak: (val: number) => void;
  onToggleSound: () => void;
  onToggleBgm: () => void;
  onSetSeason: (val: string | null) => void;
  onExport: () => void;
  onImport: (json: string) => boolean;
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (val: number) => void;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="font-pixel text-[10px] opacity-70">{label}</span>
        <span className="font-pixel text-xs font-bold">{value}{unit}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full h-2 rounded-full appearance-none cursor-pointer
          bg-white/20 accent-amber-500
          [&::-webkit-slider-thumb]:appearance-none
          [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4
          [&::-webkit-slider-thumb]:rounded-full
          [&::-webkit-slider-thumb]:bg-amber-400
          [&::-webkit-slider-thumb]:shadow-md
          [&::-webkit-slider-thumb]:border-2
          [&::-webkit-slider-thumb]:border-amber-600"
      />
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <button
      onClick={onChange}
      className="flex items-center justify-between w-full py-1"
    >
      <span className="font-pixel text-[10px] opacity-70">{label}</span>
      <div
        className={`
          relative w-10 h-5 rounded-full transition-colors duration-200
          ${checked ? 'bg-emerald-500' : 'bg-white/20'}
        `}
      >
        <motion.div
          className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow-md"
          animate={{ left: checked ? '22px' : '2px' }}
          transition={{ type: 'spring', stiffness: 500, damping: 35 }}
        />
      </div>
    </button>
  );
}

export default function SettingsPanel({
  isOpen,
  onClose,
  focusMinutes,
  shortBreakMinutes,
  longBreakMinutes,
  soundEnabled,
  bgmEnabled,
  seasonOverride,
  onUpdateFocus,
  onUpdateShortBreak,
  onUpdateLongBreak,
  onToggleSound,
  onToggleBgm,
  onSetSeason,
  onExport,
  onImport,
}: SettingsPanelProps) {
  const seasons = getAllSeasons();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const json = ev.target?.result as string;
      const ok = onImport(json);
      setImportStatus(ok ? 'success' : 'error');
      setTimeout(() => setImportStatus('idle'), 3000);
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center px-4 pb-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Settings"
            className="relative z-10 w-full max-w-sm bg-gradient-to-b from-stone-800 to-stone-900
              rounded-2xl border border-white/10 shadow-2xl overflow-hidden"
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: 'spring', damping: 25 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-white/10">
              <h3 className="font-pixel text-sm text-white flex items-center gap-1.5">
                <GearIcon className="w-4 h-4" /> Settings
              </h3>
              <button
                onClick={onClose}
                aria-label="Close settings"
                className="font-pixel text-xs text-white/50 hover:text-white/80 transition-colors px-1"
              >
                <svg viewBox="0 0 12 12" className="w-3 h-3" aria-hidden="true">
                  <line x1="2" y1="2" x2="10" y2="10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  <line x1="10" y1="2" x2="2" y2="10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            {/* Content */}
            <div className="px-5 py-3 space-y-3 text-white">
              {/* Timer durations */}
              <div className="space-y-2">
                <p className="font-pixel text-[10px] text-amber-400 uppercase tracking-wider flex items-center gap-1">
                  <svg viewBox="0 0 16 16" className="w-3 h-3" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="1.5" /><line x1="8" y1="4" x2="8" y2="8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><line x1="8" y1="8" x2="11" y2="10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
                  Timer
                </p>
                <Slider
                  label="Focus Duration"
                  value={focusMinutes}
                  min={5}
                  max={60}
                  step={5}
                  unit=" min"
                  onChange={onUpdateFocus}
                />
                <Slider
                  label="Short Break"
                  value={shortBreakMinutes}
                  min={1}
                  max={15}
                  step={1}
                  unit=" min"
                  onChange={onUpdateShortBreak}
                />
                <Slider
                  label="Long Break"
                  value={longBreakMinutes}
                  min={10}
                  max={30}
                  step={5}
                  unit=" min"
                  onChange={onUpdateLongBreak}
                />
              </div>

              {/* Audio */}
              <div className="space-y-2">
                <p className="font-pixel text-[10px] text-amber-400 uppercase tracking-wider flex items-center gap-1">
                  <SpeakerIcon className="w-3 h-3" /> Audio
                </p>
                <Toggle label="Sound Effects" checked={soundEnabled} onChange={onToggleSound} />
                <Toggle label="Background Music" checked={bgmEnabled} onChange={onToggleBgm} />
              </div>

              {/* Season */}
              <div className="space-y-2">
                <p className="font-pixel text-[10px] text-amber-400 uppercase tracking-wider flex items-center gap-1">
                  <LeafIcon className="w-3 h-3" /> Season
                </p>
                <div className="grid grid-cols-5 gap-1.5">
                  <button
                    onClick={() => onSetSeason(null)}
                    className={`py-2 rounded-lg font-pixel text-[9px] transition-all
                      ${!seasonOverride
                        ? 'bg-amber-500 text-white'
                        : 'bg-white/10 text-white/50 hover:bg-white/20'
                      }`}
                  >
                    Auto
                  </button>
                  {seasons.map((s: Season) => (
                    <button
                      key={s}
                      onClick={() => onSetSeason(s)}
                      className={`py-2 rounded-lg font-pixel text-[9px] capitalize transition-all
                        ${seasonOverride === s
                          ? 'bg-amber-500 text-white'
                          : 'bg-white/10 text-white/50 hover:bg-white/20'
                        }`}
                    >
                      {s.slice(0, 3)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Data */}
              <div className="space-y-2">
                <p className="font-pixel text-[10px] text-amber-400 uppercase tracking-wider flex items-center gap-1">
                  <svg viewBox="0 0 16 16" className="w-3 h-3" aria-hidden="true">
                    <rect x="2" y="2" width="12" height="12" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
                    <line x1="5" y1="6" x2="11" y2="6" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
                    <line x1="5" y1="9" x2="9" y2="9" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
                  </svg>
                  Data
                </p>

                <div className="flex gap-2">
                  <button
                    onClick={onExport}
                    aria-label="Export save data as JSON file"
                    className="flex-1 py-2 rounded-lg font-pixel text-[9px] bg-white/10 text-white/70
                      hover:bg-white/20 transition-colors border border-white/10"
                  >
                    📤 Export
                  </button>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    aria-label="Import save data from JSON file"
                    className="flex-1 py-2 rounded-lg font-pixel text-[9px] bg-white/10 text-white/70
                      hover:bg-white/20 transition-colors border border-white/10"
                  >
                    📥 Import
                  </button>
                </div>

                {importStatus !== 'idle' && (
                  <motion.p
                    className={`font-pixel text-[8px] text-center py-1 rounded-lg ${
                      importStatus === 'success'
                        ? 'text-emerald-400 bg-emerald-500/10'
                        : 'text-rose-400 bg-rose-500/10'
                    }`}
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    {importStatus === 'success' ? '✓ Data imported successfully!' : '✗ Invalid file — import failed'}
                  </motion.p>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json"
                  className="hidden"
                  aria-hidden="true"
                  onChange={handleFileChange}
                />

              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

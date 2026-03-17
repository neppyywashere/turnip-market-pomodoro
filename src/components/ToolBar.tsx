'use client';

import { motion } from 'framer-motion';
import type { TimerState } from '@/lib/timer';
import { HoeIcon, WateringCanIcon, SickleIcon } from '@/components/PixelIcons';

interface ToolBarProps {
  timerState: TimerState;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onReset: () => void;
}

interface ToolButtonProps {
  label: string;
  ariaLabel: string;
  icon: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  variant: 'start' | 'pause' | 'reset';
}

function ToolButton({ label, ariaLabel, icon, onClick, disabled, variant }: ToolButtonProps) {
  const colorMap = {
    start: 'from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 shadow-emerald-900/30',
    pause: 'from-sky-600 to-sky-700 hover:from-sky-500 hover:to-sky-600 shadow-sky-900/30',
    reset: 'from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 shadow-rose-900/30',
  };

  return (
    <motion.button
      aria-label={ariaLabel}
      onClick={onClick}
      disabled={disabled}
      className={`
        relative flex flex-col items-center gap-1 px-5 py-3 rounded-xl
        bg-gradient-to-b ${colorMap[variant]}
        text-white font-pixel text-[10px] md:text-xs
        shadow-lg border-2 border-white/10
        disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:scale-100
        transition-colors duration-200
      `}
      whileHover={disabled ? undefined : { scale: 1.05, y: -2 }}
      whileTap={disabled ? undefined : { scale: 0.95, y: 1 }}
    >
      <span className="flex items-center justify-center">{icon}</span>
      <span>{label}</span>

      {/* Pixel-art button shine */}
      <div className="absolute top-0.5 left-1 right-1 h-1 bg-white/20 rounded-full" />
    </motion.button>
  );
}

export default function ToolBar({ timerState, onStart, onPause, onResume, onReset }: ToolBarProps) {
  const isIdle = timerState === 'IDLE';
  const isFocusing = timerState === 'FOCUS';
  const isPaused = timerState === 'PAUSED';
  const isBreaking = timerState === 'BREAK';
  const isBreakPaused = timerState === 'BREAK_PAUSED';
  const isHarvestReady = timerState === 'HARVEST_READY';

  return (
    <div className="flex items-center justify-center gap-3 md:gap-4">
      {/* Hoe — Start / Resume */}
      <ToolButton
        icon={<HoeIcon className="w-7 h-7" />}
        label={isPaused || isBreakPaused ? 'Resume' : 'Plant!'}
        ariaLabel={isPaused || isBreakPaused ? 'Resume timer' : 'Start focus session'}
        variant="start"
        onClick={isPaused || isBreakPaused ? onResume : onStart}
        disabled={isFocusing || isBreaking || isHarvestReady}
      />

      {/* Watering Can — Pause */}
      <ToolButton
        icon={<WateringCanIcon className="w-7 h-7" />}
        label="Pause"
        ariaLabel="Pause timer"
        variant="pause"
        onClick={onPause}
        disabled={isIdle || isPaused || isHarvestReady || isBreakPaused}
      />

      {/* Sickle — Reset */}
      <ToolButton
        icon={<SickleIcon className="w-7 h-7" />}
        label="Reset"
        ariaLabel="Reset timer"
        variant="reset"
        onClick={onReset}
        disabled={isIdle}
      />
    </div>
  );
}

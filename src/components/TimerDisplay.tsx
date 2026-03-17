'use client';

import { motion } from 'framer-motion';
import { formatTime } from '@/lib/timer';
import type { TimerState, GrowthStage } from '@/lib/timer';

interface TimerDisplayProps {
  remainingSeconds: number;
  totalSeconds: number;
  timerState: TimerState;
  growthStage: GrowthStage;
  completedSessions: number;
}

/** Status messages per timer state. */
function getStatusMessage(state: TimerState, stage: GrowthStage): string {
  switch (state) {
    case 'IDLE': return 'Ready to Plant';
    case 'FOCUS':
      switch (stage) {
        case 'seed': return 'Planting...';
        case 'sprout': return 'Sprouting!';
        case 'leaves': return 'Growing strong!';
        case 'ready': return 'Almost there!';
        default: return 'Focusing...';
      }
    case 'PAUSED': return 'Paused';
    case 'HARVEST_READY': return 'Harvest Time!';
    case 'BREAK': return 'Taking a break...';
    case 'BREAK_PAUSED': return 'Break paused';
    default: return '';
  }
}

export default function TimerDisplay({
  remainingSeconds,
  totalSeconds,
  timerState,
  growthStage,
  completedSessions,
}: TimerDisplayProps) {
  const sessionInCycle = (completedSessions % 4) + 1;
  const showSessionCounter = timerState !== 'IDLE';
  const progress = totalSeconds > 0 ? 1 - remainingSeconds / totalSeconds : 0;
  const statusMessage = getStatusMessage(timerState, growthStage);

  const circumference = 2 * Math.PI * 52;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Screen reader live region */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {statusMessage}. {formatTime(remainingSeconds)} remaining.
      </div>

      {/* Circular progress ring + time display */}
      <div
        role="timer"
        aria-label={`${formatTime(remainingSeconds)} remaining — ${statusMessage}`}
        className="relative w-44 h-44 md:w-52 md:h-52"
      >
        {/* Background ring */}
        <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 120 120">
          <circle
            cx="60"
            cy="60"
            r="52"
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            className="text-white/10"
          />
          {/* Progress arc */}
          <motion.circle
            cx="60"
            cy="60"
            r="52"
            fill="none"
            stroke="url(#timerGradient)"
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            animate={{ strokeDashoffset }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
          <defs>
            <linearGradient id="timerGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFD700" />
              <stop offset="50%" stopColor="#FFA726" />
              <stop offset="100%" stopColor="#FF7043" />
            </linearGradient>
          </defs>
        </svg>

        {/* Time text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            className="font-pixel text-3xl md:text-4xl tracking-wider"
            key={formatTime(remainingSeconds)}
            animate={timerState === 'HARVEST_READY' ? { scale: [1, 1.05, 1] } : {}}
            transition={{ duration: 1, repeat: Infinity }}
          >
            {formatTime(remainingSeconds)}
          </motion.span>
        </div>
      </div>

      {/* Status message */}
      <motion.p
        className="font-pixel text-xs md:text-sm opacity-80 text-center"
        key={statusMessage}
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 0.8, y: 0 }}
        transition={{ duration: 0.3 }}
        aria-hidden="true"
      >
        {statusMessage}
      </motion.p>

      {/* Session counter */}
      {showSessionCounter && (
        <motion.div
          className="flex gap-1.5 items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className={`w-2 h-2 rounded-full transition-colors duration-300 ${
                n < sessionInCycle
                  ? 'bg-yellow-400'
                  : n === sessionInCycle
                  ? 'bg-white'
                  : 'bg-white/25'
              }`}
            />
          ))}
          <span className="font-pixel text-[9px] opacity-50 ml-1">
            {sessionInCycle === 1 && completedSessions > 0 ? 'Long break next!' : `${sessionInCycle}/4`}
          </span>
        </motion.div>
      )}
    </div>
  );
}

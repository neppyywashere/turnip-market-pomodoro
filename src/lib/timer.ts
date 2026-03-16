/**
 * Timer state machine and countdown logic for the Pomodoro timer.
 * States: IDLE → FOCUS → HARVEST_READY → BREAK → IDLE
 */

export type TimerState = 'IDLE' | 'FOCUS' | 'PAUSED' | 'HARVEST_READY' | 'BREAK' | 'BREAK_PAUSED';

export type GrowthStage = 'empty' | 'seed' | 'sprout' | 'leaves' | 'ready';

export interface TimerConfig {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
}

export const DEFAULT_CONFIG: TimerConfig = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
};

/**
 * Maps elapsed percentage (0–1) of a focus session to a growth stage.
 */
export function getGrowthStage(elapsedPercent: number): GrowthStage {
  if (elapsedPercent <= 0) return 'seed';
  if (elapsedPercent < 0.33) return 'seed';
  if (elapsedPercent < 0.66) return 'sprout';
  if (elapsedPercent < 1) return 'leaves';
  return 'ready';
}

/**
 * Formats remaining seconds into MM:SS display string.
 */
export function formatTime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Calculates the elapsed percentage given remaining and total seconds.
 */
export function getElapsedPercent(remainingSeconds: number, totalSeconds: number): number {
  if (totalSeconds <= 0) return 0;
  return 1 - remainingSeconds / totalSeconds;
}

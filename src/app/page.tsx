'use client';

import { useReducer, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import FarmView from '@/components/FarmView';
import TimerDisplay from '@/components/TimerDisplay';
import ToolBar from '@/components/ToolBar';
import { GearIcon, TreeIcon, CherryBlossomIcon, SunIcon, FallingLeafIcon, SnowflakeIcon, TurnipReadyIcon } from '@/components/PixelIcons';
import HarvestModal from '@/components/HarvestModal';
import StatsPanel from '@/components/StatsPanel';
import SettingsPanel from '@/components/SettingsPanel';
import { getGrowthStage, getElapsedPercent } from '@/lib/timer';
import type { TimerState, GrowthStage } from '@/lib/timer';
import { loadState, saveState, recordHarvest, getTodayHarvest } from '@/lib/storage';
import type { PersistedState } from '@/lib/storage';
import { getDailyMarketPrice, calculateGoldEarned } from '@/lib/market';
import { getCurrentSeason, getSeasonTheme } from '@/lib/seasons';
import type { Season } from '@/lib/seasons';
import { audioManager } from '@/lib/audio';

// ─── State & Actions ─────────────────────────────────────

interface AppState {
  timerState: TimerState;
  remainingSeconds: number;
  totalSeconds: number;
  growthStage: GrowthStage;
  showHarvestModal: boolean;
  showSettings: boolean;
  lastGoldEarned: number;
  persisted: PersistedState;
  isHydrated: boolean;
}

type Action =
  | { type: 'HYDRATE'; persisted: PersistedState }
  | { type: 'START_FOCUS' }
  | { type: 'PAUSE' }
  | { type: 'RESUME' }
  | { type: 'RESET' }
  | { type: 'TICK' }
  | { type: 'FOCUS_COMPLETE' }
  | { type: 'HARVEST'; goldEarned: number }
  | { type: 'START_BREAK' }
  | { type: 'BREAK_COMPLETE' }
  | { type: 'TOGGLE_SETTINGS' }
  | { type: 'UPDATE_FOCUS_MINUTES'; value: number }
  | { type: 'UPDATE_SHORT_BREAK'; value: number }
  | { type: 'UPDATE_LONG_BREAK'; value: number }
  | { type: 'TOGGLE_SOUND' }
  | { type: 'TOGGLE_BGM' }
  | { type: 'SET_SEASON'; value: string | null };

function getInitialState(): AppState {
  return {
    timerState: 'IDLE',
    remainingSeconds: 25 * 60,
    totalSeconds: 25 * 60,
    growthStage: 'empty',
    showHarvestModal: false,
    showSettings: false,
    lastGoldEarned: 0,
    persisted: loadState(),
    isHydrated: false,
  };
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'HYDRATE': {
      const p = action.persisted;
      return {
        ...state,
        isHydrated: true,
        persisted: p,
        remainingSeconds: p.focusMinutes * 60,
        totalSeconds: p.focusMinutes * 60,
      };
    }
    case 'START_FOCUS': {
      const total = state.persisted.focusMinutes * 60;
      return {
        ...state,
        timerState: 'FOCUS',
        remainingSeconds: total,
        totalSeconds: total,
        growthStage: 'seed',
      };
    }
    case 'PAUSE':
      return {
        ...state,
        timerState: state.timerState === 'FOCUS' ? 'PAUSED'
          : state.timerState === 'BREAK' ? 'BREAK_PAUSED'
          : state.timerState,
      };
    case 'RESUME':
      return {
        ...state,
        timerState: state.timerState === 'PAUSED' ? 'FOCUS'
          : state.timerState === 'BREAK_PAUSED' ? 'BREAK'
          : state.timerState,
      };
    case 'RESET':
      return {
        ...state,
        timerState: 'IDLE',
        remainingSeconds: state.persisted.focusMinutes * 60,
        totalSeconds: state.persisted.focusMinutes * 60,
        growthStage: 'empty',
        showHarvestModal: false,
      };
    case 'TICK': {
      const remaining = Math.max(0, state.remainingSeconds - 1);
      const elapsed = getElapsedPercent(remaining, state.totalSeconds);
      const newStage = state.timerState === 'FOCUS' || state.timerState === 'PAUSED'
        ? getGrowthStage(elapsed)
        : state.growthStage;
      return {
        ...state,
        remainingSeconds: remaining,
        growthStage: newStage,
      };
    }
    case 'FOCUS_COMPLETE':
      return {
        ...state,
        timerState: 'HARVEST_READY',
        remainingSeconds: 0,
        growthStage: 'ready',
      };
    case 'HARVEST':
      return {
        ...state,
        showHarvestModal: true,
        lastGoldEarned: action.goldEarned,
        persisted: recordHarvest(state.persisted, action.goldEarned),
      };
    case 'START_BREAK': {
      const breakTotal = state.persisted.shortBreakMinutes * 60;
      return {
        ...state,
        timerState: 'BREAK',
        remainingSeconds: breakTotal,
        totalSeconds: breakTotal,
        showHarvestModal: false,
        growthStage: 'empty',
      };
    }
    case 'BREAK_COMPLETE':
      return {
        ...state,
        timerState: 'IDLE',
        remainingSeconds: state.persisted.focusMinutes * 60,
        totalSeconds: state.persisted.focusMinutes * 60,
        growthStage: 'empty',
      };
    case 'TOGGLE_SETTINGS':
      return { ...state, showSettings: !state.showSettings };
    case 'UPDATE_FOCUS_MINUTES': {
      const newPersisted = { ...state.persisted, focusMinutes: action.value };
      return {
        ...state,
        persisted: newPersisted,
        ...(state.timerState === 'IDLE' ? {
          remainingSeconds: action.value * 60,
          totalSeconds: action.value * 60,
        } : {}),
      };
    }
    case 'UPDATE_SHORT_BREAK':
      return { ...state, persisted: { ...state.persisted, shortBreakMinutes: action.value } };
    case 'UPDATE_LONG_BREAK':
      return { ...state, persisted: { ...state.persisted, longBreakMinutes: action.value } };
    case 'TOGGLE_SOUND':
      return { ...state, persisted: { ...state.persisted, soundEnabled: !state.persisted.soundEnabled } };
    case 'TOGGLE_BGM':
      return { ...state, persisted: { ...state.persisted, bgmEnabled: !state.persisted.bgmEnabled } };
    case 'SET_SEASON':
      return { ...state, persisted: { ...state.persisted, seasonOverride: action.value } };
    default:
      return state;
  }
}

// ─── Main Page Component ─────────────────────────────────

export default function Home() {
  const [state, dispatch] = useReducer(reducer, undefined, getInitialState);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Hydrate from localStorage on mount
  useEffect(() => {
    const persisted = loadState();
    dispatch({ type: 'HYDRATE', persisted });
  }, []);

  // Save to localStorage whenever persisted state changes
  useEffect(() => {
    if (state.isHydrated) {
      saveState(state.persisted);
    }
  }, [state.persisted, state.isHydrated]);

  // Update audio manager when settings change
  useEffect(() => {
    audioManager.setSfxEnabled(state.persisted.soundEnabled);
    audioManager.setBgmEnabled(state.persisted.bgmEnabled);
  }, [state.persisted.soundEnabled, state.persisted.bgmEnabled]);

  // If bgmEnabled is toggled ON while timer is already running, start BGM
  useEffect(() => {
    if (state.persisted.bgmEnabled) {
      const isActive = state.timerState === 'FOCUS' || state.timerState === 'BREAK';
      if (isActive) audioManager.playBgm();
    }
  }, [state.persisted.bgmEnabled]); // eslint-disable-line react-hooks/exhaustive-deps

  // Timer tick
  useEffect(() => {
    if (state.timerState === 'FOCUS' || state.timerState === 'BREAK') {
      intervalRef.current = setInterval(() => {
        dispatch({ type: 'TICK' });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [state.timerState]);

  // Detect timer completion
  useEffect(() => {
    if (state.remainingSeconds <= 0 && state.timerState === 'FOCUS') {
      dispatch({ type: 'FOCUS_COMPLETE' });
      audioManager.playHarvestBell();
    } else if (state.remainingSeconds <= 0 && state.timerState === 'BREAK') {
      dispatch({ type: 'BREAK_COMPLETE' });
      audioManager.playClick();
    }
  }, [state.remainingSeconds, state.timerState]);

  // Season & theme
  const activeSeason: Season = (state.persisted.seasonOverride as Season) || getCurrentSeason();
  const theme = getSeasonTheme(activeSeason);
  const marketPrice = getDailyMarketPrice();

  // Season icon map
  const seasonIcons: Record<string, React.ReactNode> = {
    spring: <CherryBlossomIcon className="w-4 h-4" />,
    summer: <SunIcon className="w-4 h-4" />,
    fall: <FallingLeafIcon className="w-4 h-4" />,
    winter: <SnowflakeIcon className="w-4 h-4" />,
  };
  const activeSeasonIcon = seasonIcons[activeSeason] || seasonIcons.spring;

  // Today's harvest stats
  const todayHarvest = getTodayHarvest(state.persisted);

  // ─── Handlers ──────────────────────────────────────────

  const handleStart = useCallback(() => {
    dispatch({ type: 'START_FOCUS' });
    audioManager.playPlant();
    audioManager.playBgm();
  }, []);

  const handlePause = useCallback(() => {
    dispatch({ type: 'PAUSE' });
    audioManager.playClick();
    audioManager.pauseBgm();
  }, []);

  const handleResume = useCallback(() => {
    dispatch({ type: 'RESUME' });
    audioManager.playClick();
    audioManager.playBgm();
  }, []);

  const handleReset = useCallback(() => {
    dispatch({ type: 'RESET' });
    audioManager.playClick();
    audioManager.pauseBgm();
  }, []);

  const handleHarvest = useCallback(() => {
    const gold = calculateGoldEarned(marketPrice.price);
    dispatch({ type: 'HARVEST', goldEarned: gold });
    audioManager.playGoldCollect();
  }, [marketPrice.price]);

  const handleCloseHarvest = useCallback(() => {
    dispatch({ type: 'START_BREAK' });
  }, []);

  // Don't render until hydrated — use static background to avoid SSR mismatch
  if (!state.isHydrated) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: '#87CEEB' }}
      >
        <p className="font-pixel text-sm animate-pulse text-green-900">Loading farm...</p>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen lg:h-screen relative overflow-hidden transition-all duration-1000 flex flex-col"
      style={{ background: theme.bgGradient, color: theme.textColor }}
    >
      {/* Decorative clouds */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <motion.div
          className="absolute top-8 w-32 h-12 bg-white/20 rounded-full blur-sm"
          animate={{ x: ['-10%', '110vw'] }}
          transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
        />
        <motion.div
          className="absolute top-24 w-20 h-8 bg-white/15 rounded-full blur-sm"
          animate={{ x: ['110vw', '-10%'] }}
          transition={{ duration: 80, repeat: Infinity, ease: 'linear' }}
        />
        <motion.div
          className="absolute top-16 w-24 h-10 bg-white/10 rounded-full blur-sm"
          animate={{ x: ['-20%', '110vw'] }}
          transition={{ duration: 45, repeat: Infinity, ease: 'linear', delay: 15 }}
        />
      </div>

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-4 py-3 lg:px-8">
        <motion.h1
          className="font-pixel text-sm lg:text-lg tracking-wide"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <TurnipReadyIcon className="inline-block -mt-1 mr-1 drop-shadow-sm w-7 h-7" />
          Turnip Market
        </motion.h1>

        <motion.button
          onClick={() => dispatch({ type: 'TOGGLE_SETTINGS' })}
          className="font-pixel text-xs px-3 py-1.5 rounded-lg bg-white/15
            hover:bg-white/25 transition-colors border border-white/10"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <GearIcon className="w-5 h-5" />
        </motion.button>
      </header>

      {/* Main content — desktop: two-column, mobile: single column */}
      <main className="relative z-10 flex-1 flex flex-col lg:flex-row items-center lg:items-stretch
        gap-6 px-4 pb-6 pt-2 lg:px-8 lg:pt-0 lg:gap-8 max-w-7xl mx-auto w-full">

        {/* ── Left Panel: Timer + Farm + Toolbar ── */}
        <div className="flex-1 flex flex-col items-center justify-center gap-4 lg:gap-3 lg:py-2">
          {/* Timer display */}
          <TimerDisplay
            remainingSeconds={state.remainingSeconds}
            totalSeconds={state.totalSeconds}
            timerState={state.timerState}
            growthStage={state.growthStage}
          />

          {/* Farm view */}
          <FarmView
            stage={state.growthStage}
            isHarvestReady={state.timerState === 'HARVEST_READY'}
            onHarvest={handleHarvest}
            groundColor={theme.groundColor}
          />

          {/* Break visual */}
          {(state.timerState === 'BREAK' || state.timerState === 'BREAK_PAUSED') && (
            <motion.div
              className="text-center font-pixel text-xs opacity-70"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.7 }}
            >
              <TreeIcon className="w-10 h-10" />
              <p className="mt-1">Resting under the tree...</p>
            </motion.div>
          )}

          {/* Toolbar */}
          <ToolBar
            timerState={state.timerState}
            onStart={handleStart}
            onPause={handlePause}
            onResume={handleResume}
            onReset={handleReset}
          />
        </div>

        {/* ── Right Panel: Stats (desktop sidebar) ── */}
        <div className="w-full lg:w-80 xl:w-96 flex flex-col justify-center lg:py-4">
          <div
            className="rounded-2xl p-4 lg:p-5"
            style={{
              background: theme.panelBg,
              border: `1px solid ${theme.panelBorder}`,
              boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
            }}
          >
          <StatsPanel
              totalGold={state.persisted.totalGold}
              todayHarvests={todayHarvest.count}
              todayGold={todayHarvest.goldEarned}
              totalHarvests={state.persisted.totalHarvests}
              marketPrice={marketPrice}
              season={theme.label}
              seasonEmoji={activeSeasonIcon}
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 text-center py-3 font-pixel text-[8px] opacity-30 flex flex-col items-center gap-1">
        <span>Tikoma | Turnip Market &copy; 2026</span>
        <span>Grow your productivity, one turnip at a time.</span>
      </footer>

      {/* Modals */}
      <HarvestModal
        isOpen={state.showHarvestModal}
        goldEarned={state.lastGoldEarned}
        marketPrice={marketPrice.price}
        onClose={handleCloseHarvest}
      />

      <SettingsPanel
        isOpen={state.showSettings}
        onClose={() => dispatch({ type: 'TOGGLE_SETTINGS' })}
        focusMinutes={state.persisted.focusMinutes}
        shortBreakMinutes={state.persisted.shortBreakMinutes}
        longBreakMinutes={state.persisted.longBreakMinutes}
        soundEnabled={state.persisted.soundEnabled}
        bgmEnabled={state.persisted.bgmEnabled}
        seasonOverride={state.persisted.seasonOverride}
        onUpdateFocus={(v) => dispatch({ type: 'UPDATE_FOCUS_MINUTES', value: v })}
        onUpdateShortBreak={(v) => dispatch({ type: 'UPDATE_SHORT_BREAK', value: v })}
        onUpdateLongBreak={(v) => dispatch({ type: 'UPDATE_LONG_BREAK', value: v })}
        onToggleSound={() => dispatch({ type: 'TOGGLE_SOUND' })}
        onToggleBgm={() => dispatch({ type: 'TOGGLE_BGM' })}
        onSetSeason={(v) => dispatch({ type: 'SET_SEASON', value: v })}
      />
    </div>
  );
}

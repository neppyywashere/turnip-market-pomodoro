'use client';

import { useReducer, useEffect, useCallback, useRef, useState } from 'react';
import { motion, MotionConfig } from 'framer-motion';
import FarmView from '@/components/FarmView';
import TimerDisplay from '@/components/TimerDisplay';
import ToolBar from '@/components/ToolBar';
import { GearIcon, TreeIcon, CherryBlossomIcon, SunIcon, FallingLeafIcon, SnowflakeIcon, TurnipReadyIcon, ChartIcon, TrophyIcon, PaletteIcon, ShareIcon } from '@/components/PixelIcons';
import HarvestModal from '@/components/HarvestModal';
import StatsPanel from '@/components/StatsPanel';
import SettingsPanel from '@/components/SettingsPanel';
import StatsDashboard from '@/components/StatsDashboard';
import AchievementToast from '@/components/AchievementToast';
import AchievementsGallery from '@/components/AchievementsGallery';
import FarmCustomizationPanel from '@/components/FarmCustomizationPanel';
import ShareCardModal from '@/components/ShareCardModal';
import { checkNewAchievements } from '@/lib/achievements';
import { getGrowthStage, getElapsedPercent, formatTime } from '@/lib/timer';
import type { TimerState, GrowthStage } from '@/lib/timer';
import { loadState, saveState, recordHarvest, getTodayHarvest, exportState, importStateFromJson } from '@/lib/storage';
import type { PersistedState } from '@/lib/storage';
import { getDailyMarketPrice, calculateGoldEarned } from '@/lib/market';
import type { GoldBreakdown } from '@/lib/market';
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
  lastGoldBreakdown: GoldBreakdown | null;
  pausedDuringSession: boolean;
  persisted: PersistedState;
  pendingAchievements: string[];
  isHydrated: boolean;
  startTimestamp: number | null;
  remainingAtStart: number;
}

type Action =
  | { type: 'HYDRATE'; persisted: PersistedState }
  | { type: 'START_FOCUS'; nowMs: number }
  | { type: 'PAUSE' }
  | { type: 'RESUME'; nowMs: number }
  | { type: 'RESET' }
  | { type: 'SYNC_TIMER'; nowMs: number }
  | { type: 'FOCUS_COMPLETE' }
  | { type: 'HARVEST'; breakdown: GoldBreakdown; wasNoPause: boolean; harvestHour: number }
  | { type: 'DISMISS_ACHIEVEMENT' }
  | { type: 'START_BREAK'; nowMs: number }
  | { type: 'BREAK_COMPLETE' }
  | { type: 'TOGGLE_SETTINGS' }
  | { type: 'UPDATE_FOCUS_MINUTES'; value: number }
  | { type: 'UPDATE_SHORT_BREAK'; value: number }
  | { type: 'UPDATE_LONG_BREAK'; value: number }
  | { type: 'TOGGLE_SOUND' }
  | { type: 'TOGGLE_BGM' }
  | { type: 'SET_SEASON'; value: string | null }
  | { type: 'BUY_BACKGROUND'; id: string; cost: number }
  | { type: 'SET_BACKGROUND'; id: string }
  | { type: 'BUY_DECORATION'; id: string; cost: number }
  | { type: 'TOGGLE_DECORATION'; id: string }
  | { type: 'IMPORT'; persisted: PersistedState };

function getInitialState(): AppState {
  return {
    timerState: 'IDLE',
    remainingSeconds: 25 * 60,
    totalSeconds: 25 * 60,
    growthStage: 'empty',
    showHarvestModal: false,
    showSettings: false,
    lastGoldEarned: 0,
    lastGoldBreakdown: null,
    pausedDuringSession: false,
    persisted: loadState(),
    isHydrated: false,
    startTimestamp: null,
    remainingAtStart: 25 * 60,
    pendingAchievements: [],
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
        startTimestamp: action.nowMs,
        remainingAtStart: total,
        pausedDuringSession: false,
      };
    }
    case 'PAUSE':
      return {
        ...state,
        timerState: state.timerState === 'FOCUS' ? 'PAUSED'
          : state.timerState === 'BREAK' ? 'BREAK_PAUSED'
          : state.timerState,
        startTimestamp: null,
        pausedDuringSession: state.timerState === 'FOCUS' ? true : state.pausedDuringSession,
      };
    case 'RESUME':
      return {
        ...state,
        timerState: state.timerState === 'PAUSED' ? 'FOCUS'
          : state.timerState === 'BREAK_PAUSED' ? 'BREAK'
          : state.timerState,
        startTimestamp: action.nowMs,
        remainingAtStart: state.remainingSeconds,
      };
    case 'RESET':
      return {
        ...state,
        timerState: 'IDLE',
        remainingSeconds: state.persisted.focusMinutes * 60,
        totalSeconds: state.persisted.focusMinutes * 60,
        growthStage: 'empty',
        showHarvestModal: false,
        startTimestamp: null,
      };
    case 'SYNC_TIMER': {
      if (state.startTimestamp === null) return state;
      const elapsed = Math.floor((action.nowMs - state.startTimestamp) / 1000);
      const remaining = Math.max(0, state.remainingAtStart - elapsed);
      if (remaining === state.remainingSeconds) return state;
      const elapsedPercent = getElapsedPercent(remaining, state.totalSeconds);
      const newStage = state.timerState === 'FOCUS'
        ? getGrowthStage(elapsedPercent)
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
    case 'HARVEST': {
      const updatedPersisted = recordHarvest(state.persisted, action.breakdown.total, action.wasNoPause, action.harvestHour);
      const newPersisted = {
        ...updatedPersisted,
        completedSessions: state.persisted.completedSessions + 1,
      };
      const currentUnlocked = state.persisted.unlockedAchievements ?? [];
      const newlyUnlocked = checkNewAchievements(currentUnlocked, newPersisted);
      const finalPersisted = newlyUnlocked.length > 0
        ? { ...newPersisted, unlockedAchievements: [...currentUnlocked, ...newlyUnlocked] }
        : newPersisted;
      return {
        ...state,
        showHarvestModal: true,
        lastGoldEarned: action.breakdown.total,
        lastGoldBreakdown: action.breakdown,
        pausedDuringSession: false,
        persisted: finalPersisted,
        pendingAchievements: [...state.pendingAchievements, ...newlyUnlocked],
      };
    }
    case 'DISMISS_ACHIEVEMENT':
      return { ...state, pendingAchievements: state.pendingAchievements.slice(1) };
    case 'START_BREAK': {
      const isLongBreak = state.persisted.completedSessions % 4 === 0;
      const breakTotal = (isLongBreak ? state.persisted.longBreakMinutes : state.persisted.shortBreakMinutes) * 60;
      return {
        ...state,
        timerState: 'BREAK',
        remainingSeconds: breakTotal,
        totalSeconds: breakTotal,
        showHarvestModal: false,
        growthStage: 'empty',
        startTimestamp: action.nowMs,
        remainingAtStart: breakTotal,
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
    case 'BUY_BACKGROUND': {
      const owned = state.persisted.ownedBackgrounds ?? ['default'];
      return {
        ...state,
        persisted: {
          ...state.persisted,
          totalGold: state.persisted.totalGold - action.cost,
          ownedBackgrounds: [...owned, action.id],
          farmBackground: action.id,
        },
      };
    }
    case 'SET_BACKGROUND':
      return { ...state, persisted: { ...state.persisted, farmBackground: action.id } };
    case 'BUY_DECORATION': {
      const ownedDec = state.persisted.ownedDecorations ?? [];
      const activeDec = state.persisted.activeDecorations ?? [];
      return {
        ...state,
        persisted: {
          ...state.persisted,
          totalGold: state.persisted.totalGold - action.cost,
          ownedDecorations: [...ownedDec, action.id],
          activeDecorations: [...activeDec, action.id],
        },
      };
    }
    case 'TOGGLE_DECORATION': {
      const active = state.persisted.activeDecorations ?? [];
      const newActive = active.includes(action.id)
        ? active.filter((d) => d !== action.id)
        : [...active, action.id];
      return { ...state, persisted: { ...state.persisted, activeDecorations: newActive } };
    }
    case 'IMPORT': {
      const p = action.persisted;
      return {
        ...state,
        isHydrated: true,
        timerState: 'IDLE',
        remainingSeconds: p.focusMinutes * 60,
        totalSeconds: p.focusMinutes * 60,
        growthStage: 'empty',
        startTimestamp: null,
        showHarvestModal: false,
        persisted: p,
      };
    }
    default:
      return state;
  }
}

// ─── Notification Helper ──────────────────────────────────

function sendNotification(title: string, body: string) {
  if (typeof window === 'undefined') return;
  if (Notification.permission === 'granted') {
    new Notification(title, { body, icon: '/icon.svg' });
  }
}

// ─── Main Page Component ─────────────────────────────────

export default function Home() {
  const [state, dispatch] = useReducer(reducer, undefined, getInitialState);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [showStats, setShowStats] = useState(false);
  const [showAchievements, setShowAchievements] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [unseenAchievements, setUnseenAchievements] = useState(0);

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

  // Track unseen achievements — increment when new ones are added to the queue
  const prevPendingLen = useRef(0);
  useEffect(() => {
    const cur = state.pendingAchievements.length;
    if (cur > prevPendingLen.current) {
      setUnseenAchievements(n => n + (cur - prevPendingLen.current));
    }
    prevPendingLen.current = cur;
  }, [state.pendingAchievements]);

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

  // Timestamp-based timer — polls every 250ms for accuracy when tab is backgrounded
  useEffect(() => {
    if (state.timerState === 'FOCUS' || state.timerState === 'BREAK') {
      intervalRef.current = setInterval(() => {
        dispatch({ type: 'SYNC_TIMER', nowMs: Date.now() });
      }, 250);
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

  // Re-sync immediately when tab becomes visible again (catches drift from sleep/background)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        dispatch({ type: 'SYNC_TIMER', nowMs: Date.now() });
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  // Detect timer completion
  useEffect(() => {
    if (state.remainingSeconds <= 0 && state.timerState === 'FOCUS') {
      dispatch({ type: 'FOCUS_COMPLETE' });
      audioManager.playHarvestBell();
      sendNotification('🌱 Harvest Ready!', 'Your turnip is ready to harvest. Go collect your gold!');
    } else if (state.remainingSeconds <= 0 && state.timerState === 'BREAK') {
      dispatch({ type: 'BREAK_COMPLETE' });
      audioManager.playClick();
      sendNotification('⏰ Break Over!', 'Time to get back to work. Plant your next turnip!');
    }
  }, [state.remainingSeconds, state.timerState]);

  // Update document.title with countdown so user can see timer from other tabs
  useEffect(() => {
    const { timerState, remainingSeconds } = state;
    if (timerState === 'FOCUS' || timerState === 'PAUSED') {
      document.title = `${formatTime(remainingSeconds)} — Turnip Market`;
    } else if (timerState === 'BREAK' || timerState === 'BREAK_PAUSED') {
      document.title = `${formatTime(remainingSeconds)} Break — Turnip Market`;
    } else if (timerState === 'HARVEST_READY') {
      document.title = '⏰ Harvest Ready! — Turnip Market';
    } else {
      document.title = 'Turnip Market';
    }
  }, [state.timerState, state.remainingSeconds]);

  // Close any open modal on Escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (showShare) { setShowShare(false); return; }
      if (showStats) { setShowStats(false); return; }
      if (showAchievements) { setShowAchievements(false); return; }
      if (showCustomize) { setShowCustomize(false); return; }
      if (state.showSettings) dispatch({ type: 'TOGGLE_SETTINGS' });
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [showShare, showStats, showAchievements, showCustomize, state.showSettings]);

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
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
      Notification.requestPermission();
    }
    dispatch({ type: 'START_FOCUS', nowMs: Date.now() });
    audioManager.playPlant();
    audioManager.playBgm();
  }, []);

  const handlePause = useCallback(() => {
    dispatch({ type: 'PAUSE' });
    audioManager.playClick();
    audioManager.pauseBgm();
  }, []);

  const handleResume = useCallback(() => {
    dispatch({ type: 'RESUME', nowMs: Date.now() });
    audioManager.playClick();
    audioManager.playBgm();
  }, []);

  const handleReset = useCallback(() => {
    dispatch({ type: 'RESET' });
    audioManager.playClick();
    audioManager.pauseBgm();
  }, []);

  const handleHarvest = useCallback(() => {
    const wasNoPause = !state.pausedDuringSession;
    const harvestHour = new Date().getHours();
    const breakdown = calculateGoldEarned(marketPrice.price, {
      noPause: wasNoPause,
      streak: state.persisted.currentStreak,
      season: activeSeason,
    });
    dispatch({ type: 'HARVEST', breakdown, wasNoPause, harvestHour });
    audioManager.playGoldCollect();
  }, [marketPrice.price, state.pausedDuringSession, state.persisted.currentStreak, activeSeason]);

  const handleCloseHarvest = useCallback(() => {
    dispatch({ type: 'START_BREAK', nowMs: Date.now() });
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
    <MotionConfig reducedMotion="user">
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

        <div className="flex items-center gap-2">
          <motion.button
            onClick={() => { setShowAchievements(true); setUnseenAchievements(0); }}
            className="font-pixel text-xs px-3 py-1.5 rounded-lg bg-white/15
              hover:bg-white/25 transition-colors border border-white/10 relative"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <TrophyIcon className="w-5 h-5" />
            {unseenAchievements > 0 && (
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-amber-400 rounded-full font-pixel text-[5px] flex items-center justify-center text-stone-900">
                {unseenAchievements}
              </span>
            )}
          </motion.button>
          <motion.button
            onClick={() => setShowCustomize(true)}
            className="font-pixel text-xs px-3 py-1.5 rounded-lg bg-white/15
              hover:bg-white/25 transition-colors border border-white/10"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <PaletteIcon className="w-5 h-5" />
          </motion.button>
          <motion.button
            onClick={() => setShowShare(true)}
            aria-label="Share progress card"
            className="font-pixel text-xs px-3 py-1.5 rounded-lg bg-white/15
              hover:bg-white/25 transition-colors border border-white/10"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <ShareIcon className="w-5 h-5" />
          </motion.button>
          <motion.button
            onClick={() => setShowStats(true)}
            className="font-pixel text-xs px-3 py-1.5 rounded-lg bg-white/15
              hover:bg-white/25 transition-colors border border-white/10"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <ChartIcon className="w-5 h-5" />
          </motion.button>
          <motion.button
            onClick={() => dispatch({ type: 'TOGGLE_SETTINGS' })}
            className="font-pixel text-xs px-3 py-1.5 rounded-lg bg-white/15
              hover:bg-white/25 transition-colors border border-white/10"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <GearIcon className="w-5 h-5" />
          </motion.button>
        </div>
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
            completedSessions={state.persisted.completedSessions}
          />

          {/* Farm view */}
          <FarmView
            stage={state.growthStage}
            isHarvestReady={state.timerState === 'HARVEST_READY'}
            onHarvest={handleHarvest}
            groundColor={theme.groundColor}
            farmBackground={state.persisted.farmBackground ?? 'default'}
            activeDecorations={state.persisted.activeDecorations ?? []}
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
              currentStreak={state.persisted.currentStreak}
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 text-center py-3 font-pixel text-[8px] opacity-30 flex flex-col items-center gap-1">
        <span>Tikoma | Turnip Market &copy; 2026</span>
        <span>Grow your productivity, one turnip at a time.</span>
      </footer>

      {/* Achievement toast — shows one at a time */}
      <AchievementToast
        achievementId={state.pendingAchievements[0] ?? null}
        onDismiss={() => dispatch({ type: 'DISMISS_ACHIEVEMENT' })}
      />

      {/* Modals */}
      <AchievementsGallery
        isOpen={showAchievements}
        onClose={() => setShowAchievements(false)}
        unlockedIds={state.persisted.unlockedAchievements ?? []}
      />

      <FarmCustomizationPanel
        isOpen={showCustomize}
        onClose={() => setShowCustomize(false)}
        persisted={state.persisted}
        onBuyBackground={(id, cost) => dispatch({ type: 'BUY_BACKGROUND', id, cost })}
        onSetBackground={(id) => dispatch({ type: 'SET_BACKGROUND', id })}
        onBuyDecoration={(id, cost) => dispatch({ type: 'BUY_DECORATION', id, cost })}
        onToggleDecoration={(id) => dispatch({ type: 'TOGGLE_DECORATION', id })}
      />

      <StatsDashboard
        isOpen={showStats}
        onClose={() => setShowStats(false)}
        persisted={state.persisted}
      />

      <ShareCardModal
        isOpen={showShare}
        onClose={() => setShowShare(false)}
        persisted={state.persisted}
        season={activeSeason}
      />

      <HarvestModal
        isOpen={state.showHarvestModal}
        goldEarned={state.lastGoldEarned}
        marketPrice={marketPrice.price}
        breakdown={state.lastGoldBreakdown}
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
        onExport={exportState}
        onImport={(json) => {
          const imported = importStateFromJson(json);
          if (!imported) return false;
          dispatch({ type: 'IMPORT', persisted: imported });
          return true;
        }}
      />
    </div>
    </MotionConfig>
  );
}

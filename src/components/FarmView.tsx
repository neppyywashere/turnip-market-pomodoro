'use client';

import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import type { GrowthStage } from '@/lib/timer';
import { SparkleIcon, TurnipReadyIcon } from '@/components/PixelIcons';

interface FarmViewProps {
  stage: GrowthStage;
  isHarvestReady: boolean;
  onHarvest: () => void;
  groundColor: string;
}

/** Labels for each growth stage. */
const STAGE_LABELS: Record<GrowthStage, string> = {
  empty: '~ Empty Plot ~',
  seed: 'Seed Planted',
  sprout: 'Sprouting...',
  leaves: 'Growing Strong!',
  ready: 'Ready to Harvest!',
};

/* ── SVG Sprites for growth stages ── */

function SeedSprite() {
  return (
    <svg viewBox="0 0 80 80" className="w-28 h-28 md:w-36 md:h-36 lg:w-40 lg:h-40">
      {/* Soil mound */}
      <ellipse cx="40" cy="62" rx="30" ry="10" fill="#6B4226" />
      <ellipse cx="40" cy="60" rx="28" ry="8" fill="#8B5E3C" />
      {/* Seed */}
      <ellipse cx="40" cy="55" rx="5" ry="4" fill="#C49A6C" stroke="#8B5E3C" strokeWidth="1" />
      <ellipse cx="38" cy="54" rx="2" ry="1.5" fill="#D9B896" opacity="0.5" />
      {/* Soil cracks */}
      <line x1="25" y1="63" x2="30" y2="61" stroke="#5A3520" strokeWidth="0.8" opacity="0.4" />
      <line x1="50" y1="63" x2="55" y2="62" stroke="#5A3520" strokeWidth="0.8" opacity="0.4" />
    </svg>
  );
}

function SproutSprite() {
  return (
    <svg viewBox="0 0 80 80" className="w-28 h-28 md:w-36 md:h-36 lg:w-40 lg:h-40">
      {/* Soil */}
      <ellipse cx="40" cy="65" rx="30" ry="10" fill="#6B4226" />
      <ellipse cx="40" cy="63" rx="28" ry="8" fill="#8B5E3C" />
      {/* Stem */}
      <rect x="38" y="40" width="4" height="23" rx="2" fill="#4CAF50" />
      {/* Left leaf */}
      <ellipse cx="30" cy="42" rx="10" ry="5" fill="#66BB6A" transform="rotate(-20 30 42)" />
      <line x1="32" y1="42" x2="38" y2="44" stroke="#388E3C" strokeWidth="0.8" opacity="0.5" />
      {/* Right leaf */}
      <ellipse cx="50" cy="42" rx="10" ry="5" fill="#66BB6A" transform="rotate(20 50 42)" />
      <line x1="48" y1="42" x2="42" y2="44" stroke="#388E3C" strokeWidth="0.8" opacity="0.5" />
    </svg>
  );
}

function LeavesSprite() {
  return (
    <svg viewBox="0 0 80 90" className="w-32 h-32 md:w-40 md:h-40 lg:w-44 lg:h-44">
      {/* Soil */}
      <ellipse cx="40" cy="78" rx="32" ry="10" fill="#6B4226" />
      <ellipse cx="40" cy="76" rx="30" ry="8" fill="#8B5E3C" />
      {/* Turnip bulb peeking */}
      <ellipse cx="40" cy="70" rx="14" ry="10" fill="#F5F0E1" />
      <ellipse cx="40" cy="68" rx="12" ry="8" fill="#FAFAF0" />
      <ellipse cx="44" cy="74" rx="8" ry="5" fill="#D5C8D5" opacity="0.3" />
      {/* Main stem */}
      <rect x="38" y="42" width="4" height="18" rx="2" fill="#2E7D32" />
      {/* Large leaves */}
      <ellipse cx="25" cy="38" rx="14" ry="6" fill="#43A047" transform="rotate(-25 25 38)" />
      <ellipse cx="55" cy="38" rx="14" ry="6" fill="#43A047" transform="rotate(25 55 38)" />
      <ellipse cx="30" cy="30" rx="12" ry="5" fill="#66BB6A" transform="rotate(-35 30 30)" />
      <ellipse cx="50" cy="30" rx="12" ry="5" fill="#66BB6A" transform="rotate(35 50 30)" />
      <ellipse cx="40" cy="26" rx="10" ry="5" fill="#4CAF50" transform="rotate(5 40 26)" />
      {/* Leaf veins */}
      <line x1="30" y1="38" x2="38" y2="45" stroke="#2E7D32" strokeWidth="0.6" opacity="0.5" />
      <line x1="50" y1="38" x2="42" y2="45" stroke="#2E7D32" strokeWidth="0.6" opacity="0.5" />
    </svg>
  );
}

function TurnipSprite({ stage, isHarvestReady, onHarvest }: {
  stage: GrowthStage;
  isHarvestReady: boolean;
  onHarvest: () => void;
}) {
  if (stage === 'empty') {
    return (
      <svg viewBox="0 0 64 64" className="w-28 h-28 md:w-36 md:h-36 lg:w-40 lg:h-40">
        {/* Empty tilled soil */}
        <ellipse cx="32" cy="44" rx="24" ry="10" fill="#6B4226" />
        <ellipse cx="32" cy="42" rx="22" ry="8" fill="#8B5E3C" />
        <line x1="18" y1="42" x2="24" y2="40" stroke="#5A3520" strokeWidth="0.8" opacity="0.4" />
        <line x1="36" y1="43" x2="44" y2="41" stroke="#5A3520" strokeWidth="0.8" opacity="0.4" />
      </svg>
    );
  }

  // Growth stages: use SVG sprites
  if (stage === 'seed') return <AnimatedSprite key="seed" spriteKey="seed"><SeedSprite /></AnimatedSprite>;
  if (stage === 'sprout') return <AnimatedSprite key="sprout" spriteKey="sprout"><SproutSprite /></AnimatedSprite>;
  if (stage === 'leaves') return <AnimatedSprite key="leaves" spriteKey="leaves"><LeavesSprite /></AnimatedSprite>;

  // Ready stage: use the SVG sprite
  return (
    <motion.div
      className="relative cursor-pointer"
      onClick={onHarvest}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.95 }}
    >
      <AnimatedSprite key="ready" spriteKey="ready">
        <div className="relative w-36 h-36 md:w-44 md:h-44 lg:w-52 lg:h-52 flex items-center justify-center">
          <TurnipReadyIcon className="w-4/5 h-4/5 drop-shadow-xl" />
        </div>
      </AnimatedSprite>

      {/* Harvest glow effect */}
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(255,215,0,0.35) 0%, transparent 70%)',
        }}
        animate={{ scale: [1, 1.3, 1], opacity: [0.4, 1, 0.4] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Click to harvest label */}
      <motion.p
        className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-xs font-pixel whitespace-nowrap text-amber-300 drop-shadow-lg"
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      >
        ✨ Click to Harvest! ✨
      </motion.p>
    </motion.div>
  );
}

/** Wrapper for animated entrance/exit of growth sprites. */
function AnimatedSprite({ children, spriteKey }: { children: React.ReactNode; spriteKey: string }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={spriteKey}
        initial={{ scale: 0.7, opacity: 0, y: 15 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.7, opacity: 0, y: -15 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

export default function FarmView({ stage, isHarvestReady, onHarvest, groundColor }: FarmViewProps) {
  return (
    <div className="relative flex flex-col items-center justify-center py-4">
      {/* Ground/field area */}
      <div
        className="relative flex items-end justify-center w-64 h-48 md:w-80 md:h-56 lg:w-96 lg:h-64 rounded-2xl overflow-hidden"
        style={{
          background: `linear-gradient(180deg, transparent 0%, ${groundColor}33 60%, ${groundColor}66 100%)`,
        }}
      >
        {/* Decorative fence posts */}
        <div className="absolute top-2 left-4 w-2 h-12 bg-amber-800 rounded-sm opacity-40" />
        <div className="absolute top-2 right-4 w-2 h-12 bg-amber-800 rounded-sm opacity-40" />
        <div className="absolute top-6 left-3 right-3 h-1 bg-amber-700 rounded opacity-30" />
        <div className="absolute top-10 left-3 right-3 h-1 bg-amber-700 rounded opacity-20" />

        {/* Turnip sprite */}
        <div className="mb-2">
          <TurnipSprite
            stage={stage}
            isHarvestReady={isHarvestReady}
            onHarvest={onHarvest}
          />
        </div>
      </div>

      {/* Stage label */}
      <motion.div
        className="mt-2 text-xs font-pixel opacity-70"
        key={stage}
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.7 }}
      >
        {STAGE_LABELS[stage]}
      </motion.div>
    </div>
  );
}

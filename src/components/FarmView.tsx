'use client';

import { motion, AnimatePresence } from 'framer-motion';
import type { GrowthStage } from '@/lib/timer';
import { SparkleIcon, TurnipReadyIcon, PaletteIcon } from '@/components/PixelIcons';

interface FarmViewProps {
  stage: GrowthStage;
  isHarvestReady: boolean;
  onHarvest: () => void;
  groundColor: string;
  farmBackground?: string;
  activeDecorations?: string[];
  onOpenCustomize?: () => void;
}

/** Labels for each growth stage. */
const STAGE_LABELS: Record<GrowthStage, string> = {
  empty: '~ Empty Plot ~',
  seed: 'Seed Planted',
  sprout: 'Sprouting...',
  leaves: 'Growing Strong!',
  ready: 'Ready to Harvest!',
};

/* ── Background Layers ── */

function BeachBackground() {
  return (
    <>
      {/* Ocean strip */}
      <div
        className="absolute bottom-0 left-0 right-0 h-10 rounded-b-2xl"
        style={{ background: 'linear-gradient(0deg, #1E90FF44 0%, transparent 100%)' }}
      />
      {/* Waves */}
      <svg className="absolute bottom-7 left-0 w-full h-6" viewBox="0 0 260 16" preserveAspectRatio="none">
        <path d="M0 8 Q32 2 65 8 Q98 14 130 8 Q162 2 195 8 Q228 14 260 8"
          fill="none" stroke="#87CEEF" strokeWidth="1.5" opacity="0.6" />
        <path d="M0 11 Q32 5 65 11 Q98 17 130 11 Q162 5 195 11 Q228 17 260 11"
          fill="none" stroke="#87CEEF" strokeWidth="1" opacity="0.35" />
      </svg>
      {/* Seashell */}
      <svg className="absolute bottom-9 right-8 w-5 h-5" viewBox="0 0 16 16">
        <path d="M8 2C4 4 3 9 5 12C7 15 11 14 13 11C15 7 12 3 8 2Z" fill="#FFD9AA" stroke="#D4956B" strokeWidth="0.7" />
        <line x1="8" y1="3" x2="7" y2="13" stroke="#D4956B" strokeWidth="0.5" opacity="0.5" />
        <line x1="4.5" y1="8" x2="11.5" y2="9" stroke="#D4956B" strokeWidth="0.5" opacity="0.4" />
      </svg>
      {/* Palm frond top-left */}
      <svg className="absolute top-0 left-0 w-20 h-14" viewBox="0 0 60 42">
        <path d="M8 42 Q20 18 42 6" fill="none" stroke="#5D4037" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M42 6 C28 0 14 10 12 18" fill="#66BB6A" opacity="0.85" />
        <path d="M42 6 C50 2 58 12 52 20" fill="#4CAF50" opacity="0.75" />
        <path d="M42 6 C44 -2 56 4 54 14" fill="#81C784" opacity="0.6" />
      </svg>
      {/* Sky tint */}
      <div
        className="absolute inset-0 rounded-2xl pointer-events-none"
        style={{ background: 'linear-gradient(180deg, #87CEEB1A 0%, transparent 50%)' }}
      />
    </>
  );
}

function MountainBackground() {
  return (
    <>
      {/* Mountain silhouettes */}
      <svg className="absolute bottom-8 left-0 w-full h-24" viewBox="0 0 260 70" preserveAspectRatio="none">
        <polygon points="0,70 55,22 110,70" fill="#546E7A" opacity="0.28" />
        <polygon points="50,70 115,8 180,70" fill="#455A64" opacity="0.22" />
        <polygon points="130,70 200,18 260,70" fill="#546E7A" opacity="0.28" />
        <polygon points="190,70 235,28 260,70" fill="#37474F" opacity="0.18" />
        {/* Snow caps */}
        <polygon points="115,8 105,22 125,22" fill="#ECEFF1" opacity="0.75" />
        <polygon points="200,18 192,28 208,28" fill="#ECEFF1" opacity="0.6" />
        <polygon points="55,22 48,32 62,32" fill="#ECEFF1" opacity="0.5" />
      </svg>
      {/* Pine tree left */}
      <svg className="absolute bottom-7 left-3 w-8 h-16" viewBox="0 0 20 44" opacity="0.65">
        <rect x="8.5" y="32" width="3" height="12" fill="#5D4037" />
        <polygon points="10,2 1,16 5,16 3,26 7,26 5,36 15,36 13,26 17,26 15,16 19,16" fill="#2E7D32" />
        <polygon points="10,2 3,16 17,16" fill="#388E3C" />
      </svg>
      {/* Sky tint */}
      <div
        className="absolute inset-0 rounded-2xl pointer-events-none"
        style={{ background: 'linear-gradient(180deg, #90A4AE1A 0%, transparent 50%)' }}
      />
    </>
  );
}

function SpaceBackground() {
  const stars = Array.from({ length: 22 }, (_, i) => ({
    x: ((i * 41 + 17) % 240) + 10,
    y: ((i * 61 + 11) % 34) + 3,
    r: i % 4 === 0 ? 1.5 : 1,
    op: 0.4 + (i % 5) * 0.12,
  }));
  return (
    <>
      {/* Dark overlay */}
      <div
        className="absolute inset-0 rounded-2xl"
        style={{ background: 'linear-gradient(180deg, #0D0620CC 0%, #1A0A3088 50%, transparent 100%)' }}
      />
      {/* Stars */}
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 260 200" preserveAspectRatio="xMidYMid slice">
        {stars.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="white" opacity={s.op} />
        ))}
      </svg>
      {/* Planet top-right */}
      <svg className="absolute top-2 right-3 w-10 h-10" viewBox="0 0 32 32">
        <circle cx="16" cy="16" r="10" fill="#6A1B9A" />
        <circle cx="12" cy="12" r="3" fill="#7B1FA2" opacity="0.5" />
        <circle cx="19" cy="14" r="2" fill="#9C27B0" opacity="0.4" />
        <ellipse cx="16" cy="16" rx="15" ry="5" fill="none" stroke="#CE93D8" strokeWidth="1.5" opacity="0.55" />
        <circle cx="16" cy="16" r="10" fill="none" stroke="#E040FB" strokeWidth="0.5" opacity="0.4" />
      </svg>
      {/* Ground glow */}
      <div
        className="absolute bottom-0 left-0 right-0 h-14 rounded-b-2xl"
        style={{ background: 'linear-gradient(0deg, #4A237055 0%, transparent 100%)' }}
      />
    </>
  );
}

/* ── Decoration Layers ── */

function ScarecrowDecoration() {
  return (
    <svg className="absolute bottom-6 left-5 w-9 h-20" viewBox="0 0 24 52" style={{ zIndex: 2 }}>
      {/* Post */}
      <rect x="10.5" y="14" width="3" height="38" fill="#795548" />
      {/* Crossbar */}
      <rect x="3" y="18" width="18" height="2.5" rx="1" fill="#6D4C41" />
      {/* Shirt */}
      <rect x="7.5" y="20" width="9" height="11" rx="1" fill="#E65100" opacity="0.9" />
      {/* Straw hands */}
      <line x1="3" y1="19" x2="7.5" y2="23" stroke="#FFB74D" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="21" y1="19" x2="16.5" y2="23" stroke="#FFB74D" strokeWidth="1.5" strokeLinecap="round" />
      {/* Head */}
      <circle cx="12" cy="11" r="6" fill="#FFD54F" stroke="#F9A825" strokeWidth="0.5" />
      {/* Hat brim */}
      <rect x="6.5" y="5.5" width="11" height="1.5" rx="0.5" fill="#4E342E" />
      {/* Hat top */}
      <rect x="8.5" y="1" width="7" height="5" rx="0.5" fill="#5D4037" />
      {/* Face */}
      <circle cx="10" cy="11" r="1" fill="#4E342E" />
      <circle cx="14" cy="11" r="1" fill="#4E342E" />
      <path d="M10 14 Q12 16 14 14" fill="none" stroke="#4E342E" strokeWidth="0.8" />
      {/* Straw bottom */}
      <line x1="9.5" y1="31" x2="7.5" y2="38" stroke="#FFB74D" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="12" y1="31" x2="12" y2="39" stroke="#FFB74D" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="14.5" y1="31" x2="16.5" y2="38" stroke="#FFB74D" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

function PondDecoration() {
  return (
    <svg className="absolute bottom-5 right-2 w-16 h-12" viewBox="0 0 56 36" style={{ zIndex: 2 }}>
      {/* Pond shadow */}
      <ellipse cx="28" cy="26" rx="24" ry="10" fill="#0D47A1" opacity="0.2" />
      {/* Pond */}
      <ellipse cx="28" cy="24" rx="23" ry="10" fill="#1565C0" opacity="0.45" />
      <ellipse cx="28" cy="24" rx="21" ry="8.5" fill="#42A5F5" opacity="0.35" />
      {/* Shimmer */}
      <ellipse cx="22" cy="21" rx="6" ry="2.5" fill="none" stroke="#90CAF9" strokeWidth="0.7" opacity="0.7" />
      <ellipse cx="34" cy="26" rx="4" ry="2" fill="none" stroke="#90CAF9" strokeWidth="0.5" opacity="0.5" />
      {/* Lily pad */}
      <ellipse cx="18" cy="21" rx="5" ry="3.5" fill="#388E3C" opacity="0.75" />
      <path d="M18 17.5 L18 21" stroke="#1B5E20" strokeWidth="0.8" />
      {/* Flower on lily */}
      <circle cx="18" cy="17" r="2" fill="#FF80AB" />
      <circle cx="18" cy="17" r="1" fill="#FCE4EC" />
      {/* Small fish */}
      <path d="M35 23 Q39 21 43 23 Q39 25 35 23Z" fill="#FF8A65" opacity="0.6" />
    </svg>
  );
}

function FlowersDecoration() {
  // Left edge (x ≤ 68) and right edge (x ≥ 192) — gap in center for the turnip
  const flowers = [
    { x: 8,   c: '#FF80AB', y: 0 },
    { x: 22,  c: '#FFD54F', y: 2 },
    { x: 36,  c: '#F48FB1', y: 0 },
    { x: 52,  c: '#81C784', y: 1 },
    { x: 66,  c: '#FF80AB', y: 0 },
    { x: 194, c: '#FFCC02', y: 1 },
    { x: 208, c: '#F48FB1', y: 0 },
    { x: 222, c: '#A5D6A7', y: 2 },
    { x: 236, c: '#FF80AB', y: 0 },
    { x: 250, c: '#FFD54F', y: 1 },
  ];
  return (
    <svg
      className="absolute bottom-2 left-0 w-full h-10"
      viewBox="0 0 260 32"
      preserveAspectRatio="none"
      style={{ zIndex: 2 }}
    >
      {flowers.map((f, i) => (
        <g key={i}>
          <line x1={f.x} y1={32} x2={f.x} y2={18 - f.y} stroke="#4CAF50" strokeWidth="1.2" />
          {/* Petals */}
          <circle cx={f.x - 3} cy={14 - f.y} r="2.2" fill={f.c} opacity="0.8" />
          <circle cx={f.x + 3} cy={14 - f.y} r="2.2" fill={f.c} opacity="0.8" />
          <circle cx={f.x} cy={11 - f.y} r="2.2" fill={f.c} opacity="0.8" />
          <circle cx={f.x} cy={17 - f.y} r="2.2" fill={f.c} opacity="0.8" />
          {/* Center */}
          <circle cx={f.x} cy={14 - f.y} r="2.5" fill="#FFF9C4" />
          <circle cx={f.x} cy={14 - f.y} r="1.2" fill="#F9A825" />
        </g>
      ))}
    </svg>
  );
}

/* ── SVG Sprites for growth stages ── */

function SeedSprite() {
  return (
    <svg viewBox="0 0 80 80" className="w-28 h-28 md:w-36 md:h-36 lg:w-40 lg:h-40">
      <ellipse cx="40" cy="62" rx="30" ry="10" fill="#6B4226" />
      <ellipse cx="40" cy="60" rx="28" ry="8" fill="#8B5E3C" />
      <ellipse cx="40" cy="55" rx="5" ry="4" fill="#C49A6C" stroke="#8B5E3C" strokeWidth="1" />
      <ellipse cx="38" cy="54" rx="2" ry="1.5" fill="#D9B896" opacity="0.5" />
      <line x1="25" y1="63" x2="30" y2="61" stroke="#5A3520" strokeWidth="0.8" opacity="0.4" />
      <line x1="50" y1="63" x2="55" y2="62" stroke="#5A3520" strokeWidth="0.8" opacity="0.4" />
    </svg>
  );
}

function SproutSprite() {
  return (
    <svg viewBox="0 0 80 80" className="w-28 h-28 md:w-36 md:h-36 lg:w-40 lg:h-40">
      <ellipse cx="40" cy="65" rx="30" ry="10" fill="#6B4226" />
      <ellipse cx="40" cy="63" rx="28" ry="8" fill="#8B5E3C" />
      <rect x="38" y="40" width="4" height="23" rx="2" fill="#4CAF50" />
      <ellipse cx="30" cy="42" rx="10" ry="5" fill="#66BB6A" transform="rotate(-20 30 42)" />
      <line x1="32" y1="42" x2="38" y2="44" stroke="#388E3C" strokeWidth="0.8" opacity="0.5" />
      <ellipse cx="50" cy="42" rx="10" ry="5" fill="#66BB6A" transform="rotate(20 50 42)" />
      <line x1="48" y1="42" x2="42" y2="44" stroke="#388E3C" strokeWidth="0.8" opacity="0.5" />
    </svg>
  );
}

function LeavesSprite() {
  return (
    <svg viewBox="0 0 80 90" className="w-32 h-32 md:w-40 md:h-40 lg:w-44 lg:h-44">
      <ellipse cx="40" cy="78" rx="32" ry="10" fill="#6B4226" />
      <ellipse cx="40" cy="76" rx="30" ry="8" fill="#8B5E3C" />
      <ellipse cx="40" cy="70" rx="14" ry="10" fill="#F5F0E1" />
      <ellipse cx="40" cy="68" rx="12" ry="8" fill="#FAFAF0" />
      <ellipse cx="44" cy="74" rx="8" ry="5" fill="#D5C8D5" opacity="0.3" />
      <rect x="38" y="42" width="4" height="18" rx="2" fill="#2E7D32" />
      <ellipse cx="25" cy="38" rx="14" ry="6" fill="#43A047" transform="rotate(-25 25 38)" />
      <ellipse cx="55" cy="38" rx="14" ry="6" fill="#43A047" transform="rotate(25 55 38)" />
      <ellipse cx="30" cy="30" rx="12" ry="5" fill="#66BB6A" transform="rotate(-35 30 30)" />
      <ellipse cx="50" cy="30" rx="12" ry="5" fill="#66BB6A" transform="rotate(35 50 30)" />
      <ellipse cx="40" cy="26" rx="10" ry="5" fill="#4CAF50" transform="rotate(5 40 26)" />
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
        <ellipse cx="32" cy="44" rx="24" ry="10" fill="#6B4226" />
        <ellipse cx="32" cy="42" rx="22" ry="8" fill="#8B5E3C" />
        <line x1="18" y1="42" x2="24" y2="40" stroke="#5A3520" strokeWidth="0.8" opacity="0.4" />
        <line x1="36" y1="43" x2="44" y2="41" stroke="#5A3520" strokeWidth="0.8" opacity="0.4" />
      </svg>
    );
  }

  if (stage === 'seed') return <AnimatedSprite key="seed" spriteKey="seed"><SeedSprite /></AnimatedSprite>;
  if (stage === 'sprout') return <AnimatedSprite key="sprout" spriteKey="sprout"><SproutSprite /></AnimatedSprite>;
  if (stage === 'leaves') return <AnimatedSprite key="leaves" spriteKey="leaves"><LeavesSprite /></AnimatedSprite>;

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

      <motion.div
        className="absolute inset-0 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(255,215,0,0.35) 0%, transparent 70%)' }}
        animate={{ scale: [1, 1.3, 1], opacity: [0.4, 1, 0.4] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      />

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

/* ── Background gradient helper ── */
function getFarmGradient(bg: string, groundColor: string): string {
  switch (bg) {
    case 'beach':
      return 'linear-gradient(180deg, #E3F2FD22 0%, #FFF8E144 50%, #FFE08266 100%)';
    case 'mountain':
      return 'linear-gradient(180deg, #B0BEC522 0%, #90A4AE33 50%, #78909C55 100%)';
    case 'space':
      return 'linear-gradient(180deg, #0D062099 0%, #1A0A3066 50%, #2D1B4444 100%)';
    default:
      return `linear-gradient(180deg, transparent 0%, ${groundColor}33 60%, ${groundColor}66 100%)`;
  }
}

export default function FarmView({
  stage,
  isHarvestReady,
  onHarvest,
  groundColor,
  farmBackground = 'default',
  activeDecorations = [],
  onOpenCustomize,
}: FarmViewProps) {
  return (
    <div className="relative flex flex-col items-center justify-center py-2">
      {/* Ground/field area */}
      <div
        className="relative flex items-end justify-center w-64 h-48 md:w-80 md:h-56 lg:w-80 lg:h-52 rounded-2xl overflow-hidden"
        style={{ background: getFarmGradient(farmBackground, groundColor) }}
      >
        {/* Background layer */}
        {farmBackground === 'beach' && <BeachBackground />}
        {farmBackground === 'mountain' && <MountainBackground />}
        {farmBackground === 'space' && <SpaceBackground />}

        {/* Decorative fence posts */}
        <div className="absolute top-2 left-4 w-2 h-12 bg-amber-800 rounded-sm opacity-40" />
        <div className="absolute top-2 right-4 w-2 h-12 bg-amber-800 rounded-sm opacity-40" />
        <div className="absolute top-6 left-3 right-3 h-1 bg-amber-700 rounded opacity-30" />
        <div className="absolute top-10 left-3 right-3 h-1 bg-amber-700 rounded opacity-20" />

        {/* Decoration layers */}
        {activeDecorations.includes('scarecrow') && <ScarecrowDecoration />}
        {activeDecorations.includes('pond') && <PondDecoration />}
        {activeDecorations.includes('flowers') && <FlowersDecoration />}

        {/* Turnip sprite */}
        <div className="mb-2 relative z-10">
          <TurnipSprite
            stage={stage}
            isHarvestReady={isHarvestReady}
            onHarvest={onHarvest}
          />
        </div>

        {/* Customize button — corner */}
        {onOpenCustomize && (
          <motion.button
            className="absolute top-2 right-2 w-6 h-6 rounded-lg bg-black/30 border border-white/10 flex items-center justify-center hover:bg-black/50 transition-colors z-20"
            onClick={onOpenCustomize}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            title="Customize farm"
          >
            <PaletteIcon className="w-3.5 h-3.5 text-white/70" />
          </motion.button>
        )}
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

'use client';

/**
 * GBA-style pixel art icons inspired by Harvest Moon: Friends of Mineral Town.
 * Each icon is an inline SVG to avoid transparency/background issues.
 * Use className for sizing (default: w-5 h-5).
 */

import React from 'react';

interface IconProps {
  className?: string;
}

/** Gold coin bag — replaces 💰 */
export function GoldCoinIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      <circle cx="8" cy="9" r="6" fill="#FFD700" />
      <circle cx="8" cy="9" r="5" fill="#FFC107" />
      <circle cx="8" cy="9" r="4.2" fill="#FFD700" stroke="#B8860B" strokeWidth="0.5" />
      <text x="8" y="11.5" textAnchor="middle" fontSize="6" fontWeight="bold" fill="#B8860B" fontFamily="serif">G</text>
      <ellipse cx="6" cy="7" rx="1.5" ry="1" fill="#FFF9C4" opacity="0.5" />
    </svg>
  );
}

/** Fire / hot price — replaces 🔥 */
export function FireIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      <path d="M8 2C8 2 4 6 4 10c0 2.2 1.8 4 4 4s4-1.8 4-4C12 6 8 2 8 2z" fill="#FF6B35" />
      <path d="M8 5C8 5 6 8 6 10.5c0 1.1.9 2 2 2s2-.9 2-2C10 8 8 5 8 5z" fill="#FFD700" />
      <path d="M8 8C8 8 7 9.5 7 10.8c0 .55.45 1 1 1s1-.45 1-1C9 9.5 8 8 8 8z" fill="#FFFDE7" />
    </svg>
  );
}

/** Chart down — replaces 📉 */
export function ChartDownIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      <rect x="1" y="1" width="14" height="14" rx="2" fill="#E3F2FD" stroke="#90CAF9" strokeWidth="0.8" />
      <polyline points="3,4 6,6 9,5 13,11" fill="none" stroke="#42A5F5" strokeWidth="1.5" strokeLinecap="round" />
      <polygon points="13,11 11,9 13,8" fill="#42A5F5" />
    </svg>
  );
}

/** Chart / neutral price — replaces 📊 */
export function ChartIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      <rect x="2" y="8" width="3" height="6" rx="0.5" fill="#66BB6A" />
      <rect x="6.5" y="5" width="3" height="9" rx="0.5" fill="#FFA726" />
      <rect x="11" y="3" width="3" height="11" rx="0.5" fill="#42A5F5" />
    </svg>
  );
}

/** Chart up — replaces 📈 */
export function ChartUpIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      <rect x="1" y="1" width="14" height="14" rx="2" fill="#E8F5E9" stroke="#A5D6A7" strokeWidth="0.8" />
      <polyline points="3,11 6,8 9,9 13,4" fill="none" stroke="#43A047" strokeWidth="1.5" strokeLinecap="round" />
      <polygon points="13,4 11,6 13,7" fill="#43A047" />
    </svg>
  );
}

/** Shipping bin / crate — replaces 📦 */
export function ShippingBinIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      <rect x="2" y="5" width="12" height="9" rx="1" fill="#8D6E63" stroke="#5D4037" strokeWidth="0.8" />
      <rect x="2" y="5" width="12" height="3" rx="1" fill="#A1887F" />
      <rect x="6" y="4" width="4" height="2" rx="0.5" fill="#6D4C41" />
      <line x1="4" y1="10" x2="12" y2="10" stroke="#5D4037" strokeWidth="0.6" opacity="0.4" />
    </svg>
  );
}

/** Gear — replaces ⚙️ */
export function GearIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      <path d="M7 1h2l.5 2.1a5 5 0 011.2.7L12.8 3l1.4 1.4-1 2.1a5 5 0 01.5 1.2L16 8v2l-2.3.5a5 5 0 01-.7 1.2l.8 2-1.4 1.5-2-1a5 5 0 01-1.2.5L9 17H7l-.5-2.3a5 5 0 01-1.2-.5l-2 .8-1.5-1.4 1-2.1a5 5 0 01-.5-1.2L0 10V8l2.3-.3a5 5 0 01.5-1.2l-.8-2L3.4 3l2 1a5 5 0 011.2-.5L7 1z"
        fill="#78909C" stroke="#546E7A" strokeWidth="0.4" transform="scale(0.9) translate(0.8,0.8)" />
      <circle cx="8" cy="8" r="2.5" fill="#B0BEC5" stroke="#546E7A" strokeWidth="0.5" />
    </svg>
  );
}

/** Shovel — Plant/Resume button */
export function HoeIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      {/* Shovel blade */}
      <path d="M9 14 L9 19 Q9 21 12 21 Q15 21 15 19 L15 14 Z" fill="#B0BEC5" stroke="#546E7A" strokeWidth="0.8" />
      {/* Blade top edge */}
      <rect x="8.5" y="13" width="7" height="2" rx="0.5" fill="#90A4AE" stroke="#546E7A" strokeWidth="0.6" />
      {/* Blade shine */}
      <line x1="10.5" y1="15" x2="10.5" y2="19.5" stroke="#ECEFF1" strokeWidth="0.8" strokeLinecap="round" opacity="0.7" />
      {/* Handle shaft */}
      <rect x="11" y="3" width="2" height="11" rx="1" fill="#8D6E63" stroke="#5D4037" strokeWidth="0.5" />
      {/* Grip top */}
      <ellipse cx="12" cy="3.5" rx="2.5" ry="1.2" fill="#6D4C41" stroke="#4E342E" strokeWidth="0.6" />
      {/* Handle wood grain */}
      <line x1="11.4" y1="5" x2="11.4" y2="12" stroke="#A1887F" strokeWidth="0.4" opacity="0.5" />
      {/* Small soil lump at base */}
      <ellipse cx="12" cy="20.5" rx="3.5" ry="1" fill="#8B5E3C" opacity="0.35" />
    </svg>
  );
}

/** Hourglass — Pause button */
export function WateringCanIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      {/* Top frame bar */}
      <rect x="5" y="3" width="14" height="2" rx="1" fill="#64B5F6" stroke="#1E88E5" strokeWidth="0.5" />
      {/* Bottom frame bar */}
      <rect x="5" y="19" width="14" height="2" rx="1" fill="#64B5F6" stroke="#1E88E5" strokeWidth="0.5" />
      {/* Top glass */}
      <path d="M6 5 L12 12 L18 5 Z" fill="#90CAF9" stroke="#1E88E5" strokeWidth="0.6" />
      {/* Bottom glass */}
      <path d="M6 19 L12 12 L18 19 Z" fill="#E3F2FD" stroke="#1E88E5" strokeWidth="0.6" />
      {/* Sand top (falling) */}
      <path d="M8 5.5 L12 10 L16 5.5 Z" fill="#FFA726" opacity="0.6" />
      {/* Sand pile at bottom */}
      <ellipse cx="12" cy="18.5" rx="4" ry="1.5" fill="#FFB74D" opacity="0.8" />
      {/* Center neck */}
      <rect x="11" y="11.5" width="2" height="1" rx="0.5" fill="#64B5F6" />
      {/* Shine on glass */}
      <line x1="8" y1="6" x2="10" y2="9" stroke="#FFFFFF" strokeWidth="0.6" opacity="0.5" strokeLinecap="round" />
    </svg>
  );
}

/** X mark — Reset button */
export function SickleIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <line x1="5" y1="5" x2="19" y2="19" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
      <line x1="19" y1="5" x2="5" y2="19" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/** Tree — replaces 🌳 */
export function TreeIcon({ className = 'w-8 h-8' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      {/* Trunk */}
      <rect x="10" y="16" width="4" height="6" rx="1" fill="#6D4C41" />
      {/* Foliage layers */}
      <ellipse cx="12" cy="12" rx="8" ry="6" fill="#2E7D32" />
      <ellipse cx="12" cy="10" rx="7" ry="5" fill="#388E3C" />
      <ellipse cx="12" cy="8" rx="5" ry="4" fill="#43A047" />
      {/* Highlight */}
      <ellipse cx="10" cy="7" rx="2" ry="1.5" fill="#66BB6A" opacity="0.5" />
    </svg>
  );
}

/** Seedling — replaces 🌱 */
export function SeedlingIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      <rect x="7" y="8" width="2" height="5" rx="1" fill="#4CAF50" />
      <ellipse cx="5.5" cy="8" rx="3" ry="2" fill="#66BB6A" transform="rotate(-20 5.5 8)" />
      <ellipse cx="10.5" cy="8" rx="3" ry="2" fill="#66BB6A" transform="rotate(20 10.5 8)" />
      <ellipse cx="8" cy="13.5" rx="4" ry="1.5" fill="#795548" />
    </svg>
  );
}

/** Leaf — replaces 🌿 🍃 */
export function LeafIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      <path d="M3 13C3 13 2 5 8 2C14 5 13 13 13 13" fill="#4CAF50" stroke="#2E7D32" strokeWidth="0.6" />
      <line x1="8" y1="3" x2="8" y2="13" stroke="#2E7D32" strokeWidth="0.8" />
      <line x1="8" y1="6" x2="5" y2="8" stroke="#2E7D32" strokeWidth="0.5" />
      <line x1="8" y1="8" x2="11" y2="10" stroke="#2E7D32" strokeWidth="0.5" />
    </svg>
  );
}

/** Sparkle star — replaces ✨ */
export function SparkleIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      <polygon points="8,1 9.5,6 15,6.5 10.5,10 12,15 8,12 4,15 5.5,10 1,6.5 6.5,6" fill="#FFD54F" stroke="#FFA000" strokeWidth="0.4" />
      <polygon points="8,3.5 9,6.5 12.5,7 9.8,9.5 10.5,13 8,11 5.5,13 6.2,9.5 3.5,7 7,6.5" fill="#FFECB3" />
    </svg>
  );
}

/** Celebration / party — replaces 🎉 */
export function CelebrationIcon({ className = 'w-8 h-8' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      {/* Party popper cone */}
      <polygon points="4,20 10,8 14,12" fill="#FFB300" stroke="#F57F17" strokeWidth="0.6" />
      <polygon points="4,20 10,8 8,12" fill="#FFD54F" />
      {/* Confetti bits */}
      <rect x="14" y="4" width="2.5" height="2.5" rx="0.5" fill="#E91E63" transform="rotate(15 15 5)" />
      <rect x="17" y="7" width="2" height="2" rx="0.5" fill="#2196F3" transform="rotate(-10 18 8)" />
      <rect x="12" y="3" width="2" height="2" rx="0.5" fill="#4CAF50" transform="rotate(25 13 4)" />
      <circle cx="19" cy="5" r="1.2" fill="#FF9800" />
      <circle cx="16" cy="11" r="1" fill="#9C27B0" />
      <rect x="18" y="10" width="1.5" height="1.5" rx="0.3" fill="#FFEB3B" transform="rotate(30 19 11)" />
    </svg>
  );
}

/** Wheat stalk — replaces 🌾 */
export function WheatIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      <line x1="8" y1="15" x2="8" y2="4" stroke="#8D6E63" strokeWidth="1" strokeLinecap="round" />
      <ellipse cx="6" cy="5" rx="2" ry="1.2" fill="#FFB74D" transform="rotate(-30 6 5)" />
      <ellipse cx="10" cy="5" rx="2" ry="1.2" fill="#FFB74D" transform="rotate(30 10 5)" />
      <ellipse cx="6.5" cy="7.5" rx="1.8" ry="1" fill="#FFA726" transform="rotate(-20 6.5 7.5)" />
      <ellipse cx="9.5" cy="7.5" rx="1.8" ry="1" fill="#FFA726" transform="rotate(20 9.5 7.5)" />
      <ellipse cx="8" cy="3" rx="1.5" ry="1" fill="#FFCC80" />
    </svg>
  );
}

/** Sound speaker — replaces 🔊 */
export function SpeakerIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      <polygon points="2,6 5,6 9,3 9,13 5,10 2,10" fill="#78909C" stroke="#546E7A" strokeWidth="0.5" />
      <path d="M11 5.5C12.5 7 12.5 9 11 10.5" fill="none" stroke="#90A4AE" strokeWidth="1" strokeLinecap="round" />
      <path d="M12.5 4C14.5 6.5 14.5 9.5 12.5 12" fill="none" stroke="#B0BEC5" strokeWidth="0.8" strokeLinecap="round" />
    </svg>
  );
}

/* ── Season icons ── */

/** Cherry blossom — replaces 🌸 (spring) */
export function CherryBlossomIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      <ellipse cx="8" cy="5" rx="2.5" ry="3" fill="#F48FB1" />
      <ellipse cx="5" cy="8" rx="2.5" ry="3" fill="#F48FB1" transform="rotate(72 8 8)" />
      <ellipse cx="11" cy="8" rx="2.5" ry="3" fill="#F48FB1" transform="rotate(-72 8 8)" />
      <ellipse cx="6" cy="11" rx="2.5" ry="3" fill="#F48FB1" transform="rotate(144 8 8)" />
      <ellipse cx="10" cy="11" rx="2.5" ry="3" fill="#F48FB1" transform="rotate(-144 8 8)" />
      <circle cx="8" cy="8" r="2" fill="#FCE4EC" />
      <circle cx="8" cy="8" r="1" fill="#FFEB3B" />
    </svg>
  );
}

/** Sun — replaces ☀️ (summer) */
export function SunIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      <circle cx="8" cy="8" r="4" fill="#FFD54F" stroke="#FFA000" strokeWidth="0.5" />
      <circle cx="8" cy="8" r="3" fill="#FFECB3" />
      {/* Rays */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
        <line
          key={angle}
          x1="8" y1="8" x2={8 + 6 * Math.cos((angle * Math.PI) / 180)} y2={8 + 6 * Math.sin((angle * Math.PI) / 180)}
          stroke="#FFB300" strokeWidth="1" strokeLinecap="round"
        />
      ))}
    </svg>
  );
}

/** Falling leaf — replaces 🍂 (fall) */
export function FallingLeafIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      <path d="M8 2C4 4 3 8 5 12C7 14 10 13 12 10C14 7 12 3 8 2Z" fill="#FF8A65" stroke="#E64A19" strokeWidth="0.5" />
      <line x1="8" y1="3" x2="7" y2="12" stroke="#E64A19" strokeWidth="0.6" />
      <line x1="7.5" y1="6" x2="5" y2="7" stroke="#E64A19" strokeWidth="0.4" />
      <line x1="7.5" y1="8" x2="10" y2="9" stroke="#E64A19" strokeWidth="0.4" />
    </svg>
  );
}

/** Snowflake — replaces ❄️ (winter) */
export function SnowflakeIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      {/* Six-fold symmetry */}
      <line x1="8" y1="1" x2="8" y2="15" stroke="#90CAF9" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="2" y1="4.5" x2="14" y2="11.5" stroke="#90CAF9" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="2" y1="11.5" x2="14" y2="4.5" stroke="#90CAF9" strokeWidth="1.2" strokeLinecap="round" />
      {/* Branch ends */}
      <circle cx="8" cy="8" r="1.5" fill="#E3F2FD" stroke="#90CAF9" strokeWidth="0.5" />
      <line x1="8" y1="2.5" x2="6.5" y2="4" stroke="#90CAF9" strokeWidth="0.8" />
      <line x1="8" y1="2.5" x2="9.5" y2="4" stroke="#90CAF9" strokeWidth="0.8" />
    </svg>
  );
}

/** All-time records — replaces 📊 in stats */
export function HistoryIcon({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      <rect x="2" y="8" width="3" height="6" rx="0.5" fill="#A5D6A7" stroke="#66BB6A" strokeWidth="0.4" />
      <rect x="6.5" y="5" width="3" height="9" rx="0.5" fill="#81C784" stroke="#4CAF50" strokeWidth="0.4" />
      <rect x="11" y="2" width="3" height="12" rx="0.5" fill="#66BB6A" stroke="#388E3C" strokeWidth="0.4" />
    </svg>
  );
}

/** Palette — farm customization button */
export function PaletteIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      <path d="M8 1.5C4.4 1.5 1.5 4.4 1.5 8c0 1.9.8 3.6 2.1 4.8.3.3.7.2.8-.2.3-1.2 1.2-2 2.3-2 2.1 0 3 2.7 5.2 1.9 1.7-.6 2.9-2.2 2.9-4.2 0-3.7-2.9-6.8-6.8-6.8z" fill="#FFF8E1" stroke="#BCAAA4" strokeWidth="0.6" />
      <circle cx="5.5" cy="8.5" r="1.2" fill="#2196F3" />
      <circle cx="5" cy="6" r="1.2" fill="#F44336" />
      <circle cx="7" cy="4.5" r="1.2" fill="#FFEB3B" />
      <circle cx="9.5" cy="4.5" r="1.2" fill="#4CAF50" />
      <circle cx="11" cy="6.5" r="1.2" fill="#E91E63" />
      <circle cx="10" cy="11" r="1.8" fill="#EFEBE9" stroke="#BCAAA4" strokeWidth="0.5" />
    </svg>
  );
}

/** Trophy — achievements button */
export function TrophyIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      <path d="M4 2h8v5c0 2.2-1.8 4-4 4s-4-1.8-4-4V2z" fill="#FFD700" stroke="#B8860B" strokeWidth="0.6" />
      <path d="M4 3.5H2.5C2 3.5 1.5 5 2.5 5.5L4 5.2" fill="none" stroke="#FFD700" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M12 3.5h1.5c.5 0 1 1.5 0 2L12 5.2" fill="none" stroke="#FFD700" strokeWidth="1.2" strokeLinecap="round" />
      <rect x="6.5" y="11" width="3" height="1.5" rx="0.3" fill="#B8860B" />
      <rect x="5" y="12.5" width="6" height="1.5" rx="0.5" fill="#B8860B" />
      <polygon points="8,3.5 8.6,5.2 10.3,5.2 9,6.2 9.5,7.8 8,6.8 6.5,7.8 7,6.2 5.7,5.2 7.4,5.2" fill="#FFF9C4" opacity="0.85" />
    </svg>
  );
}

/** Share / upload arrow */
export function ShareIcon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true">
      <circle cx="13" cy="3" r="2" fill="#60A5FA" stroke="#2563EB" strokeWidth="0.6" />
      <circle cx="13" cy="13" r="2" fill="#60A5FA" stroke="#2563EB" strokeWidth="0.6" />
      <circle cx="3" cy="8" r="2" fill="#60A5FA" stroke="#2563EB" strokeWidth="0.6" />
      <line x1="5" y1="8" x2="11" y2="3.8" stroke="#2563EB" strokeWidth="1" strokeLinecap="round" />
      <line x1="5" y1="8" x2="11" y2="12.2" stroke="#2563EB" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}

/** Harvested Turnip — replaces the PNG image */
export function TurnipReadyIcon({ className = 'w-12 h-12' }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" className={className} aria-hidden="true" style={{ imageRendering: 'pixelated' }}>
      {/* Leaves */}
      <path d="M8 2 C5 -1, 1 1, 3 6 C3 8, 7 9, 8 7 C9 9, 13 8, 13 6 C15 1, 11 -1, 8 2 Z" fill="#4CAF50" stroke="#1B5E20" strokeWidth="1" strokeLinejoin="round" />
      {/* Turnip Body */}
      <circle cx="8" cy="10" r="4.5" fill="#FFFFFF" stroke="#4A148C" strokeWidth="1" />
      {/* Purple bottom shade */}
      <path d="M4.5 13 A 4.5 4.5 0 0 0 11.5 13 A 4.5 4.5 0 0 1 4.5 13 Z" fill="#E1BEE7" />
      <path d="M5.5 14 A 4.5 4.5 0 0 0 10.5 14 A 4.5 4.5 0 0 1 5.5 14 Z" fill="#CE93D8" />
      {/* Root */}
      <path d="M8 14.5 L8 16 L7.5 16 Z" fill="#CE93D8" stroke="#4A148C" strokeWidth="0.5" strokeLinejoin="round" />
      {/* Highlight */}
      <circle cx="10" cy="8.5" r="1" fill="#FFFFFF" />
    </svg>
  );
}

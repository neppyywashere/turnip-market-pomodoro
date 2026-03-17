'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { PersistedState } from '@/lib/storage';
import { getTodayHarvest } from '@/lib/storage';
import { ACHIEVEMENTS } from '@/lib/achievements';

// ─── Canvas: Instagram Story 9:16 ───────────────────────
const W = 540;
const H = 960;
const DPR = 2;

// ─── Season palettes ────────────────────────────────────
const PALETTES: Record<string, { grad: [string, string, string]; accent: string }> = {
  spring: { grad: ['#BE185D', '#7C3AED', '#DDD6FE'], accent: '#BE185D' },
  summer: { grad: ['#92400E', '#D97706', '#FDE68A'], accent: '#D97706' },
  fall:   { grad: ['#7C2D12', '#C2410C', '#FED7AA'], accent: '#C2410C' },
  winter: { grad: ['#1E3A8A', '#1D4ED8', '#BFDBFE'], accent: '#1D4ED8' },
};
const DEFAULT_PAL = PALETTES.fall;
function getPalette(s: string) { return PALETTES[s.toLowerCase()] ?? DEFAULT_PAL; }

// ─── Helpers ─────────────────────────────────────────────
function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number, r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Draws a pixel-art turnip that faithfully traces the PixelIcons SVG:
 *   viewBox 16×16, body circle at cx=8 cy=10 r=4.5
 *   leaf path: M8 2 C5 -1 1 1 3 6 C3 8 7 9 8 7 C9 9 13 8 13 6 C15 1 11 -1 8 2 Z
 */
function drawTurnip(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  // Scale so that the body radius (4.5 SVG units) == r pixels
  const s = r / 4.5;
  // Offset so the body centre (8, 10) maps to (cx, cy)
  const ox = cx - 8 * s;
  const oy = cy - 10 * s;

  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(s, s);

  // Drop shadow
  ctx.save();
  ctx.globalAlpha = 0.14;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.ellipse(8, 16.2, 4.2, 1.1, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Leaves — exact bezier from SVG
  ctx.beginPath();
  ctx.moveTo(8, 2);
  ctx.bezierCurveTo(5, -1,  1, 1,  3, 6);
  ctx.bezierCurveTo(3,  8,  7, 9,  8, 7);
  ctx.bezierCurveTo(9,  9, 13, 8, 13, 6);
  ctx.bezierCurveTo(15, 1, 11, -1, 8, 2);
  ctx.closePath();
  ctx.fillStyle = '#4CAF50';
  ctx.fill();
  ctx.strokeStyle = '#1B5E20';
  ctx.lineWidth = 0.7;
  ctx.stroke();

  // Body — white base
  ctx.beginPath();
  ctx.arc(8, 10, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#4A148C';
  ctx.lineWidth = 0.9;
  ctx.stroke();

  // Purple bottom gradient overlay
  const purp = ctx.createRadialGradient(8, 12.8, 0.2, 8, 10.5, 4.5);
  purp.addColorStop(0,   'rgba(206,147,216,0.95)');
  purp.addColorStop(0.45,'rgba(225,190,231,0.65)');
  purp.addColorStop(1,   'rgba(225,190,231,0)');
  ctx.beginPath();
  ctx.arc(8, 10, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = purp;
  ctx.fill();

  // Root
  ctx.beginPath();
  ctx.moveTo(7.6, 14.4);
  ctx.lineTo(8.4, 14.4);
  ctx.lineTo(8,   16.2);
  ctx.closePath();
  ctx.fillStyle = '#CE93D8';
  ctx.strokeStyle = '#4A148C';
  ctx.lineWidth = 0.4;
  ctx.fill();
  ctx.stroke();

  // Highlight
  ctx.beginPath();
  ctx.arc(10, 8.5, 1, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();

  ctx.restore();
}

// ─── Main card draw ───────────────────────────────────────
function drawCard(canvas: HTMLCanvasElement, persisted: PersistedState, season: string) {
  const ctx = canvas.getContext('2d')!;
  canvas.width  = W * DPR;
  canvas.height = H * DPR;
  ctx.scale(DPR, DPR);

  const pal = getPalette(season);
  const PX = "'Press Start 2P', monospace";
  const today = getTodayHarvest(persisted);
  const unlockedCount = persisted.unlockedAchievements?.length ?? 0;
  const dateStr = new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  });
  const seasonLabel = season.charAt(0).toUpperCase() + season.slice(1).toLowerCase();
  const SEASON_EMOJI: Record<string, string> = {
    spring: '🌸', summer: '☀️', fall: '🍂', winter: '❄️',
  };
  const seasonEmoji = SEASON_EMOJI[season.toLowerCase()] ?? '🌿';

  // ══════════════════════════════════════════════
  // 1. BACKGROUND
  // ══════════════════════════════════════════════
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0,    pal.grad[0]);
  bg.addColorStop(0.44, pal.grad[1]);
  bg.addColorStop(1,    pal.grad[2]);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Corner blobs
  const blob1 = ctx.createRadialGradient(0, 0, 0, 0, 0, 320);
  blob1.addColorStop(0, 'rgba(255,255,255,0.18)');
  blob1.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = blob1;
  ctx.fillRect(0, 0, 320, 320);

  const blob2 = ctx.createRadialGradient(W, H, 0, W, H, 340);
  blob2.addColorStop(0, 'rgba(255,255,255,0.14)');
  blob2.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = blob2;
  ctx.fillRect(W - 340, H - 340, 340, 340);

  // Dot grid
  ctx.save();
  ctx.globalAlpha = 0.06;
  ctx.fillStyle = '#fff';
  for (let row = 24; row < H; row += 36) {
    for (let col = 24; col < W; col += 36) {
      ctx.beginPath();
      ctx.arc(col, row, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // ══════════════════════════════════════════════
  // 2. HEADER
  // ══════════════════════════════════════════════
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.3)';
  ctx.shadowBlur = 8;
  ctx.font = `10px ${PX}`;
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.fillText('🌿 TURNIP MARKET', W / 2, 60);
  ctx.shadowBlur = 0;

  // Season pill — top-right
  ctx.font = `7px ${PX}`;
  const pillText = `${seasonEmoji} ${seasonLabel}`;
  const pillW = ctx.measureText(pillText).width + 20;
  const pillH = 28;
  const pillX = W - 20 - pillW;
  const pillY = 22;
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  roundRect(ctx, pillX, pillY, pillW, pillH, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1;
  roundRect(ctx, pillX, pillY, pillW, pillH, 14);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.fillText(pillText, pillX + pillW / 2, pillY + 18);

  // ══════════════════════════════════════════════
  // 3. HERO — turnip + title
  // ══════════════════════════════════════════════
  const heroCY = 258;
  const turnipR = 68;

  // Glow halo
  const glow = ctx.createRadialGradient(W / 2, heroCY, 0, W / 2, heroCY, turnipR + 68);
  glow.addColorStop(0,   'rgba(255,255,255,0.26)');
  glow.addColorStop(0.5, 'rgba(255,255,255,0.08)');
  glow.addColorStop(1,   'rgba(255,255,255,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(W / 2, heroCY, turnipR + 68, 0, Math.PI * 2);
  ctx.fill();

  // Dashed ring
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([5, 9]);
  ctx.beginPath();
  ctx.arc(W / 2, heroCY, turnipR + 38, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  drawTurnip(ctx, W / 2, heroCY, turnipR);

  // "FARM REPORT"
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 12;
  ctx.font = `bold 18px ${PX}`;
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.fillText('FARM REPORT', W / 2, 394);
  ctx.shadowBlur = 0;

  // Date line
  ctx.font = `7px ${PX}`;
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.fillText(dateStr, W / 2, 418);

  // ══════════════════════════════════════════════
  // 4. WHITE FROSTED CARD
  // ══════════════════════════════════════════════
  const cX = 22, cY = 444, cW = W - 44, cH = 348, cR = 24;

  // Card shadow
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.25)';
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = 'rgba(255,255,255,0.94)';
  roundRect(ctx, cX, cY, cW, cH, cR);
  ctx.fill();
  ctx.restore();

  // Accent stripe — clipped to card shape
  ctx.save();
  roundRect(ctx, cX, cY, cW, cH, cR);
  ctx.clip();
  ctx.fillStyle = pal.accent;
  ctx.fillRect(cX, cY, cW, 7);
  ctx.restore();

  // ── 2×2 stat grid ────────────────────────────
  const gPad = 18, gGap = 12;
  const sW = (cW - gPad * 2 - gGap) / 2;
  const sH = (cH - gPad * 2 - 10 - gGap) / 2;   // 10 = stripe height
  const sX0 = cX + gPad;
  const sY0 = cY + gPad + 10;

  const stats = [
    { emoji: '💰', value: `${persisted.totalGold.toLocaleString()}G`, label: 'TOTAL GOLD',    sub: `Today +${today.goldEarned}G` },
    { emoji: '🌾', value: `${persisted.totalHarvests}`,              label: 'HARVESTS',       sub: `Today: ${today.count}` },
    { emoji: '🔥', value: `${persisted.currentStreak}`,              label: 'DAY STREAK',     sub: `Best: ${persisted.bestStreak}` },
    { emoji: '🏆', value: `${unlockedCount}/${ACHIEVEMENTS.length}`, label: 'ACHIEVEMENTS',   sub: `${Math.round((unlockedCount / ACHIEVEMENTS.length) * 100)}% done` },
  ];

  stats.forEach((st, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const sx = sX0 + col * (sW + gGap);
    const sy = sY0 + row * (sH + gGap);

    // Card bg
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.05)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = 'rgba(0,0,0,0.04)';
    roundRect(ctx, sx, sy, sW, sH, 14);
    ctx.fill();
    ctx.restore();

    // Colored left accent bar — clipped to stat card
    ctx.save();
    roundRect(ctx, sx, sy, sW, sH, 14);
    ctx.clip();
    ctx.fillStyle = pal.accent;
    ctx.fillRect(sx, sy, 4, sH);
    ctx.restore();

    // Emoji
    ctx.font = '32px serif';
    ctx.textAlign = 'left';
    ctx.fillText(st.emoji, sx + 14, sy + 52);

    // Value
    ctx.font = `bold 14px ${PX}`;
    ctx.fillStyle = '#1C1917';
    ctx.fillText(st.value, sx + 14, sy + 84);

    // Label
    ctx.font = `6px ${PX}`;
    ctx.fillStyle = 'rgba(28,25,23,0.45)';
    ctx.fillText(st.label, sx + 14, sy + 102);

    // Sub (bottom-right)
    ctx.font = `6px ${PX}`;
    ctx.textAlign = 'right';
    ctx.fillStyle = pal.accent;
    ctx.fillText(st.sub, sx + sW - 12, sy + sH - 12);
    ctx.textAlign = 'left';
  });

  // ══════════════════════════════════════════════
  // 5. ACHIEVEMENTS PROGRESS BAR
  // ══════════════════════════════════════════════
  const barSectionY = cY + cH + 26;
  ctx.font = `7px ${PX}`;
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.textAlign = 'left';
  ctx.fillText(`🏆  ${unlockedCount} / ${ACHIEVEMENTS.length} achievements`, 26, barSectionY);

  const barX = 26, barY = barSectionY + 12, barW = W - 52, barH = 14;

  // Track
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  roundRect(ctx, barX, barY, barW, barH, 7);
  ctx.fill();

  // Fill
  const pct = unlockedCount / ACHIEVEMENTS.length;
  if (pct > 0) {
    const fillGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
    fillGrad.addColorStop(0, '#FFFFFF');
    fillGrad.addColorStop(1, 'rgba(255,255,255,0.65)');
    ctx.fillStyle = fillGrad;
    roundRect(ctx, barX, barY, barW * pct, barH, 7);
    ctx.fill();
  }

  // ══════════════════════════════════════════════
  // 6. FOOTER
  // ══════════════════════════════════════════════
  // Dots
  const dotsY = H - 108;
  [-28, -14, 0, 14, 28].forEach((off, idx) => {
    ctx.beginPath();
    ctx.arc(W / 2 + off, dotsY, idx === 2 ? 4.5 : 2.5, 0, Math.PI * 2);
    ctx.fillStyle = idx === 2 ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.4)';
    ctx.fill();
  });

  // Tagline
  ctx.font = `6.5px ${PX}`;
  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  ctx.textAlign = 'center';
  ctx.fillText('"Grow your productivity, one turnip at a time."', W / 2, dotsY + 28);

  // URL
  ctx.shadowColor = 'rgba(0,0,0,0.3)';
  ctx.shadowBlur = 8;
  ctx.font = `bold 9px ${PX}`;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('turnipmarket.vercel.app', W / 2, dotsY + 54);
  ctx.shadowBlur = 0;

  // Underline
  const urlW = ctx.measureText('turnipmarket.vercel.app').width;
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(W / 2 - urlW / 2, dotsY + 59);
  ctx.lineTo(W / 2 + urlW / 2, dotsY + 59);
  ctx.stroke();
}

// ─── Modal ───────────────────────────────────────────────
interface Props {
  isOpen: boolean;
  onClose: () => void;
  persisted: PersistedState;
  season: string;
}

type CopyState = 'idle' | 'copied';

export default function ShareCardModal({ isOpen, onClose, persisted, season }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [copyState, setCopyState] = useState<CopyState>('idle');

  useEffect(() => {
    if (!isOpen || !canvasRef.current) return;
    document.fonts.ready.then(() => {
      if (canvasRef.current) drawCard(canvasRef.current, persisted, season);
    });
  }, [isOpen, persisted, season]);

  useEffect(() => {
    if (!isOpen) return;
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, [isOpen, onClose]);

  function handleDownload() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement('a');
    a.download = `turnip-market-${new Date().toISOString().split('T')[0]}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
  }

  async function handleShare() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      const file = new File([blob], 'turnip-market-progress.png', { type: 'image/png' });
      if (typeof navigator.share === 'function' && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({
            title: 'My Turnip Market Progress',
            text: `🌾 ${persisted.totalHarvests} harvests · 💰 ${persisted.totalGold.toLocaleString()}G · 🔥 ${persisted.currentStreak} day streak`,
            files: [file],
          });
          return;
        } catch { /* cancelled */ }
      }
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        setCopyState('copied');
        setTimeout(() => setCopyState('idle'), 2500);
      } catch {
        handleDownload();
      }
    }, 'image/png');
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Share progress card"
            className="relative z-10 w-full max-w-xs bg-gradient-to-b from-stone-800 to-stone-900
              rounded-2xl border border-white/10 shadow-2xl overflow-hidden"
            initial={{ y: 60, opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 280 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
              <h3 className="font-pixel text-[11px] text-white">📤 Share Progress</h3>
              <button
                onClick={onClose}
                aria-label="Close share dialog"
                className="text-white/50 hover:text-white/80 transition-colors p-1"
              >
                <svg viewBox="0 0 12 12" className="w-3 h-3" aria-hidden="true">
                  <line x1="2" y1="2" x2="10" y2="10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  <line x1="10" y1="2" x2="2" y2="10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            {/* Preview — centred, story aspect ratio */}
            <div className="flex justify-center px-5 pt-4 pb-1">
              <div className="rounded-xl overflow-hidden shadow-2xl ring-1 ring-white/10" style={{ width: 200 }}>
                <canvas
                  ref={canvasRef}
                  style={{ width: 200, height: 'auto', display: 'block' }}
                  aria-label="Story card preview"
                />
              </div>
            </div>
            <p className="font-pixel text-[6px] text-white/30 text-center pb-3">
              9:16 · Instagram Story
            </p>

            {/* Copy feedback */}
            <AnimatePresence>
              {copyState === 'copied' && (
                <motion.p
                  className="mx-5 mb-2 font-pixel text-[8px] text-center py-1.5 rounded-lg text-emerald-400 bg-emerald-500/10"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  ✓ Image copied to clipboard!
                </motion.p>
              )}
            </AnimatePresence>

            {/* Buttons */}
            <div className="px-5 pb-5 flex gap-3">
              <motion.button
                onClick={handleDownload}
                className="flex-1 py-3 rounded-xl font-pixel text-[8px] bg-amber-500 text-stone-900
                  hover:bg-amber-400 transition-colors border border-amber-600"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
              >
                💾 Download
              </motion.button>
              <motion.button
                onClick={handleShare}
                className="flex-1 py-3 rounded-xl font-pixel text-[8px] bg-white/15 text-white
                  hover:bg-white/25 transition-colors border border-white/10"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
              >
                🚀 Share / Copy
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

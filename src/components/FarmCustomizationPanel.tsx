'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FARM_BACKGROUNDS, FARM_DECORATIONS } from '@/lib/customization';
import type { PersistedState } from '@/lib/storage';
import { PaletteIcon, GoldCoinIcon } from '@/components/PixelIcons';

interface FarmCustomizationPanelProps {
  isOpen: boolean;
  onClose: () => void;
  persisted: PersistedState;
  onBuyBackground: (id: string, cost: number) => void;
  onSetBackground: (id: string) => void;
  onBuyDecoration: (id: string, cost: number) => void;
  onToggleDecoration: (id: string) => void;
}

export default function FarmCustomizationPanel({
  isOpen,
  onClose,
  persisted,
  onBuyBackground,
  onSetBackground,
  onBuyDecoration,
  onToggleDecoration,
}: FarmCustomizationPanelProps) {
  const [tab, setTab] = useState<'backgrounds' | 'decorations'>('backgrounds');

  const ownedBackgrounds = persisted.ownedBackgrounds ?? ['default'];
  const ownedDecorations = persisted.ownedDecorations ?? [];
  const activeDecorations = persisted.activeDecorations ?? [];
  const activeBackground = persisted.farmBackground ?? 'default';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />

          <motion.div
            className="relative z-10 w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl"
            style={{
              background: 'linear-gradient(160deg, #1c1917 0%, #141210 100%)',
              border: '1px solid #3d3530',
              boxShadow: '0 0 0 1px #2a2220, 0 24px 64px rgba(0,0,0,0.7)',
            }}
            initial={{ scale: 0.92, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 10 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 pt-5 pb-4">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-pink-500/20 border border-pink-500/30 flex items-center justify-center">
                  <PaletteIcon className="w-3.5 h-3.5 text-pink-400" />
                </div>
                <div>
                  <h2 className="font-pixel text-[10px] text-stone-200 tracking-wide leading-none">Farm Shop</h2>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-500/15 border border-amber-500/25">
                  <GoldCoinIcon className="w-3 h-3" />
                  <span className="font-pixel text-[8px] text-amber-400">{persisted.totalGold.toLocaleString()}G</span>
                </div>
                <button
                  onClick={onClose}
                  className="w-7 h-7 rounded-xl bg-stone-800/80 border border-stone-700/60 flex items-center justify-center text-stone-400 hover:text-stone-200 hover:bg-stone-700/80 transition-colors font-pixel text-[10px]"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Divider */}
            <div className="mx-5 h-px bg-gradient-to-r from-transparent via-stone-700/80 to-transparent" />

            {/* Tabs */}
            <div className="flex mx-5 mt-4 rounded-xl overflow-hidden border border-stone-700/80 bg-stone-900/60">
              {(['backgrounds', 'decorations'] as const).map((t) => (
                <button
                  key={t}
                  className={`flex-1 font-pixel text-[7px] py-2 capitalize transition-colors ${
                    tab === t ? 'bg-amber-500 text-stone-900' : 'text-stone-500 hover:text-stone-300'
                  }`}
                  onClick={() => setTab(t)}
                >
                  {t === 'backgrounds' ? '🖼 Backgrounds' : '✨ Decorations'}
                </button>
              ))}
            </div>

            {/* Content */}
            <div className="p-5 pt-4">
              <AnimatePresence mode="wait">
                {tab === 'backgrounds' ? (
                  <motion.div
                    key="backgrounds"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    transition={{ duration: 0.15 }}
                    className="grid grid-cols-2 gap-2.5"
                  >
                    {FARM_BACKGROUNDS.map((bg) => {
                      const owned = ownedBackgrounds.includes(bg.id);
                      const active = activeBackground === bg.id;
                      const canAfford = persisted.totalGold >= bg.cost;

                      return (
                        <div
                          key={bg.id}
                          className={`flex flex-col items-center gap-2 p-3 rounded-2xl border transition-all ${
                            active
                              ? 'border-amber-500/60 bg-amber-500/10'
                              : owned
                              ? 'border-stone-600/60 bg-stone-800/40'
                              : 'border-stone-800/60 bg-stone-900/40'
                          }`}
                        >
                          <span className={`text-3xl leading-none ${!owned ? 'grayscale opacity-50' : ''}`}>
                            {bg.emoji}
                          </span>
                          <div className="text-center">
                            <p className={`font-pixel text-[7px] leading-tight ${active ? 'text-amber-300' : owned ? 'text-stone-300' : 'text-stone-600'}`}>
                              {bg.name}
                            </p>
                            <p className="font-pixel text-[5.5px] text-stone-600 leading-tight mt-0.5">
                              {bg.description}
                            </p>
                          </div>

                          {active ? (
                            <span className="font-pixel text-[6px] text-amber-400 bg-amber-500/20 border border-amber-500/30 px-2 py-0.5 rounded-lg">
                              ✓ Equipped
                            </span>
                          ) : owned ? (
                            <motion.button
                              className="font-pixel text-[6px] text-stone-300 bg-stone-700/60 border border-stone-600/60 px-2 py-0.5 rounded-lg hover:bg-stone-600/60 transition-colors"
                              whileTap={{ scale: 0.95 }}
                              onClick={() => onSetBackground(bg.id)}
                            >
                              Equip
                            </motion.button>
                          ) : (
                            <motion.button
                              className={`font-pixel text-[6px] px-2 py-0.5 rounded-lg border transition-colors ${
                                canAfford
                                  ? 'text-amber-300 bg-amber-500/20 border-amber-500/30 hover:bg-amber-500/30'
                                  : 'text-stone-600 bg-stone-800/40 border-stone-700/40 cursor-not-allowed'
                              }`}
                              whileTap={canAfford ? { scale: 0.95 } : {}}
                              onClick={() => canAfford && onBuyBackground(bg.id, bg.cost)}
                            >
                              {bg.cost}G
                            </motion.button>
                          )}
                        </div>
                      );
                    })}
                  </motion.div>
                ) : (
                  <motion.div
                    key="decorations"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.15 }}
                    className="space-y-2.5"
                  >
                    {FARM_DECORATIONS.map((dec) => {
                      const owned = ownedDecorations.includes(dec.id);
                      const active = activeDecorations.includes(dec.id);
                      const canAfford = persisted.totalGold >= dec.cost;

                      return (
                        <div
                          key={dec.id}
                          className={`flex items-center gap-3 p-3 rounded-2xl border transition-all ${
                            active
                              ? 'border-emerald-500/40 bg-emerald-500/10'
                              : owned
                              ? 'border-stone-600/60 bg-stone-800/40'
                              : 'border-stone-800/60 bg-stone-900/40'
                          }`}
                        >
                          <span className={`text-2xl leading-none flex-shrink-0 ${!owned ? 'grayscale opacity-40' : ''}`}>
                            {dec.emoji}
                          </span>
                          <div className="flex-1 min-w-0">
                            <p className={`font-pixel text-[8px] leading-none ${owned ? 'text-stone-200' : 'text-stone-600'}`}>
                              {dec.name}
                            </p>
                            <p className="font-pixel text-[5.5px] text-stone-600 leading-tight mt-0.5">
                              {dec.description}
                            </p>
                          </div>

                          {owned ? (
                            <motion.button
                              className={`font-pixel text-[6px] px-2.5 py-1 rounded-xl border transition-colors flex-shrink-0 ${
                                active
                                  ? 'text-emerald-300 bg-emerald-500/20 border-emerald-500/30 hover:bg-emerald-500/10'
                                  : 'text-stone-400 bg-stone-700/60 border-stone-600/60 hover:bg-stone-600/60'
                              }`}
                              whileTap={{ scale: 0.95 }}
                              onClick={() => onToggleDecoration(dec.id)}
                            >
                              {active ? 'ON' : 'OFF'}
                            </motion.button>
                          ) : (
                            <motion.button
                              className={`font-pixel text-[6px] px-2.5 py-1 rounded-xl border transition-colors flex-shrink-0 ${
                                canAfford
                                  ? 'text-amber-300 bg-amber-500/20 border-amber-500/30 hover:bg-amber-500/30'
                                  : 'text-stone-600 bg-stone-800/40 border-stone-700/40 cursor-not-allowed'
                              }`}
                              whileTap={canAfford ? { scale: 0.95 } : {}}
                              onClick={() => canAfford && onBuyDecoration(dec.id, dec.cost)}
                            >
                              {dec.cost}G
                            </motion.button>
                          )}
                        </div>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

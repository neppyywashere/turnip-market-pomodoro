'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { ACHIEVEMENTS, TIER_COLORS } from '@/lib/achievements';
import { TrophyIcon } from '@/components/PixelIcons';

interface AchievementsGalleryProps {
  isOpen: boolean;
  onClose: () => void;
  unlockedIds: string[];
}

export default function AchievementsGallery({ isOpen, onClose, unlockedIds }: AchievementsGalleryProps) {
  const unlockedCount = ACHIEVEMENTS.filter((a) => unlockedIds.includes(a.id)).length;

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
                <div className="w-7 h-7 rounded-xl bg-yellow-500/20 border border-yellow-500/30 flex items-center justify-center">
                  <TrophyIcon className="w-3.5 h-3.5 text-yellow-400" />
                </div>
                <div>
                  <h2 className="font-pixel text-[10px] text-stone-200 tracking-wide leading-none">Achievements</h2>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-pixel text-[7px] text-stone-500">
                  {unlockedCount}/{ACHIEVEMENTS.length}
                </span>
                <button
                  onClick={onClose}
                  className="w-7 h-7 rounded-xl bg-stone-800/80 border border-stone-700/60 flex items-center justify-center text-stone-400 hover:text-stone-200 hover:bg-stone-700/80 transition-colors font-pixel text-[10px]"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Progress bar */}
            <div className="mx-5 mb-4 h-1.5 bg-stone-800 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-amber-600 to-yellow-400 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${(unlockedCount / ACHIEVEMENTS.length) * 100}%` }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
              />
            </div>

            <div className="mx-5 h-px bg-gradient-to-r from-transparent via-stone-700/80 to-transparent mb-4" />

            {/* Achievement grid */}
            <div className="px-5 pb-5 grid grid-cols-3 gap-2 max-h-[60vh] overflow-y-auto">
              {ACHIEVEMENTS.map((achievement, i) => {
                const unlocked = unlockedIds.includes(achievement.id);
                const colors = TIER_COLORS[achievement.tier];

                return (
                  <motion.div
                    key={achievement.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03, duration: 0.2 }}
                    className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl border transition-colors ${
                      unlocked
                        ? `${colors.bg} ${colors.border}`
                        : 'bg-stone-900/40 border-stone-800/60'
                    }`}
                  >
                    <span className={`text-xl leading-none ${unlocked ? '' : 'grayscale opacity-30'}`}>
                      {unlocked ? achievement.icon : '🔒'}
                    </span>
                    <p className={`font-pixel text-[6px] text-center leading-tight ${
                      unlocked ? colors.text : 'text-stone-700'
                    }`}>
                      {unlocked ? achievement.title : '???'}
                    </p>
                    {unlocked && (
                      <span className={`font-pixel text-[5px] px-1 py-0.5 rounded ${colors.badge} capitalize`}>
                        {achievement.tier}
                      </span>
                    )}
                  </motion.div>
                );
              })}
            </div>

            {/* Hint for locked */}
            {unlockedCount < ACHIEVEMENTS.length && (
              <div className="px-5 pb-4 pt-1">
                <p className="font-pixel text-[6px] text-stone-700 text-center">
                  Tap a locked achievement to see hint
                </p>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

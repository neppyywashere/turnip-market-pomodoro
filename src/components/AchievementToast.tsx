'use client';

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { getAchievement, TIER_COLORS } from '@/lib/achievements';

interface AchievementToastProps {
  achievementId: string | null;
  onDismiss: () => void;
}

export default function AchievementToast({ achievementId, onDismiss }: AchievementToastProps) {
  const achievement = achievementId ? getAchievement(achievementId) : null;

  useEffect(() => {
    if (!achievementId) return;
    const t = setTimeout(onDismiss, 3500);
    return () => clearTimeout(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [achievementId]);

  const colors = achievement ? TIER_COLORS[achievement.tier] : null;

  return (
    <AnimatePresence>
      {achievement && colors && (
        <motion.div
          key={achievementId}
          className="fixed top-4 left-1/2 z-[60] pointer-events-none"
          style={{ x: '-50%' }}
          initial={{ y: -60, opacity: 0, scale: 0.9 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: -40, opacity: 0, scale: 0.95 }}
          transition={{ type: 'spring', damping: 22, stiffness: 320 }}
        >
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-2xl ${colors.bg} ${colors.border}`}
            style={{ backdropFilter: 'blur(12px)', minWidth: 220 }}
          >
            <span className="text-2xl leading-none">{achievement.icon}</span>
            <div className="min-w-0">
              <p className="font-pixel text-[7px] text-stone-400 uppercase tracking-widest leading-none mb-1">
                Achievement Unlocked!
              </p>
              <p className={`font-pixel text-[9px] font-bold leading-tight ${colors.text}`}>
                {achievement.title}
              </p>
            </div>
            <span className={`font-pixel text-[6px] uppercase px-1.5 py-0.5 rounded-md flex-shrink-0 ${colors.badge}`}>
              {achievement.tier}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

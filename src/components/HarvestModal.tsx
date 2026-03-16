'use client';

import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { CelebrationIcon, GoldCoinIcon, SparkleIcon, LeafIcon, TurnipReadyIcon } from '@/components/PixelIcons';

interface HarvestModalProps {
  isOpen: boolean;
  goldEarned: number;
  marketPrice: number;
  onClose: () => void;
}

export default function HarvestModal({ isOpen, goldEarned, marketPrice, onClose }: HarvestModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          {/* Modal card */}
          <motion.div
            className="relative z-10 w-full max-w-sm rounded-2xl overflow-hidden"
            initial={{ scale: 0.5, y: 60, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.8, y: 40, opacity: 0 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
          >
            {/* Header */}
            <div className="bg-gradient-to-b from-amber-500 to-amber-600 px-6 pt-6 pb-4 text-center">
              <motion.div
                className="flex justify-center mb-2"
                animate={{ rotate: [0, -10, 10, -5, 5, 0], scale: [1, 1.2, 1] }}
                transition={{ duration: 0.8 }}
              >
                <CelebrationIcon className="w-12 h-12" />
              </motion.div>
              <h2 className="font-pixel text-lg text-white drop-shadow-md">
                Harvest Complete!
              </h2>
            </div>

            {/* Body */}
            <div className="bg-amber-50 px-6 py-5 space-y-4">
              {/* Turnip illustration */}
              <div className="flex items-center justify-center">
                <motion.div
                  className="relative w-24 h-24 flex items-center justify-center"
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <TurnipReadyIcon className="w-full h-full drop-shadow-md" />
                </motion.div>
              </div>

              {/* Gold earned */}
              <div className="text-center space-y-1">
                <p className="font-pixel text-xs text-amber-800/60">Today&apos;s Market Price</p>
                <p className="font-pixel text-sm text-amber-700">{marketPrice}G per turnip</p>
              </div>

              <div className="bg-gradient-to-r from-amber-200 to-yellow-200 rounded-xl px-4 py-3 text-center">
                <p className="font-pixel text-xs text-amber-700 mb-1">Gold Earned</p>
                <motion.p
                  className="font-pixel text-2xl text-amber-900 flex items-center justify-center gap-2"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.3, type: 'spring' }}
                >
                  +{goldEarned}G <GoldCoinIcon className="w-6 h-6" />
                </motion.p>
              </div>

              {/* Sparkle decorations */}
              <div className="relative h-6 flex items-center justify-center gap-4">
                {[...Array(5)].map((_, i) => (
                  <motion.span
                    key={i}
                    className="inline-block"
                    animate={{
                      y: [0, -8, 0],
                      opacity: [0.3, 1, 0.3],
                    }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      delay: i * 0.2,
                    }}
                  >
                    <SparkleIcon className="w-4 h-4" />
                  </motion.span>
                ))}
              </div>

              {/* Close button */}
              <motion.button
                onClick={onClose}
                className="w-full py-3 rounded-xl font-pixel text-sm text-white flex items-center justify-center gap-2
                  bg-gradient-to-b from-emerald-500 to-emerald-600
                  hover:from-emerald-400 hover:to-emerald-500
                  shadow-lg shadow-emerald-900/20
                  border-2 border-emerald-400/30"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Start Break <LeafIcon className="w-4 h-4" />
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

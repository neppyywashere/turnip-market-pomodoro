'use client';

import { motion } from 'framer-motion';
import type { MarketPrice } from '@/lib/market';
import { getWeekForecast } from '@/lib/market';
import { GoldCoinIcon, ChartIcon, ChartDownIcon, FireIcon, HistoryIcon, ShippingBinIcon, TurnipReadyIcon, SparkleIcon } from '@/components/PixelIcons';

interface StatsPanelProps {
  totalGold: number;
  todayHarvests: number;
  todayGold: number;
  totalHarvests: number;
  marketPrice: MarketPrice;
  season: string;
  seasonEmoji: React.ReactNode;
  currentStreak: number;
}

function StatCard({
  label,
  value,
  unit,
  icon,
  highlight,
}: {
  label: string;
  value: string | number;
  unit?: string;
  icon: React.ReactNode;
  highlight?: boolean;
}) {
  return (
    <div
      className={`
        flex items-center gap-2.5 px-3 py-2.5 rounded-xl
        ${highlight
          ? 'bg-gradient-to-r from-amber-200/60 to-yellow-200/60 border border-amber-300/40'
          : 'bg-white/30 border border-white/20'
        }
      `}
    >
      <span className="flex-shrink-0">{icon}</span>
      <div className="min-w-0">
        <p className="font-pixel text-[8px] md:text-[9px] opacity-60 uppercase tracking-wide">{label}</p>
        <p className="font-pixel text-xs md:text-sm font-bold leading-tight">{value}</p>
        {unit && <p className="font-pixel text-[8px] opacity-50 leading-tight">{unit}</p>}
      </div>
    </div>
  );
}

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MIN_PRICE = 50;
const MAX_PRICE = 200;
const BAR_MIN_H = 8;
const BAR_MAX_H = 40;

function WeeklyForecast() {
  const forecast = getWeekForecast();
  const todayDow = new Date().getDay();

  return (
    <div className="space-y-1.5">
      <p className="font-pixel text-[8px] md:text-[9px] opacity-60 uppercase tracking-wide px-1 flex items-center gap-1">
        <ChartIcon className="w-3 h-3" /> 7-Day Forecast
      </p>
      <div className="flex items-end justify-between gap-1 px-1">
        {forecast.map((day, i) => {
          const heightPx = BAR_MIN_H + ((day.price - MIN_PRICE) / (MAX_PRICE - MIN_PRICE)) * (BAR_MAX_H - BAR_MIN_H);
          const barColor =
            day.trend === 'high' ? 'bg-amber-400' :
            day.trend === 'low'  ? 'bg-blue-400'  :
            'bg-white/60';
          const label = i === 0 ? 'Today' : DAY_LABELS[(todayDow + i) % 7];

          return (
            <div key={i} className="flex flex-col items-center gap-0.5 flex-1">
              <span className="font-pixel text-[7px] opacity-60 leading-none">{day.price}</span>
              <motion.div
                className={`w-full rounded-sm ${barColor} ${i === 0 ? 'ring-1 ring-white/60' : ''}`}
                style={{ height: heightPx }}
                initial={{ scaleY: 0, originY: 1 }}
                animate={{ scaleY: 1 }}
                transition={{ delay: i * 0.05, duration: 0.3, ease: 'easeOut' }}
              />
              <span className={`font-pixel text-[7px] leading-none ${i === 0 ? 'opacity-90' : 'opacity-40'}`}>
                {label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function StatsPanel({
  totalGold,
  todayHarvests,
  todayGold,
  totalHarvests,
  marketPrice,
  season,
  seasonEmoji,
  currentStreak,
}: StatsPanelProps) {
  return (
    <motion.div
      className="w-full max-w-sm mx-auto space-y-2"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-1">
        <h3 className="font-pixel text-[10px] md:text-xs opacity-70 flex items-center gap-1">
          <ShippingBinIcon className="w-4 h-4 inline-block" /> Shipping Bin
        </h3>
        <span className="font-pixel text-[10px] opacity-50 flex items-center gap-1">
          {seasonEmoji} {season}
        </span>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-2">
        <StatCard icon={<GoldCoinIcon className="w-5 h-5" />} label="Total Gold" value={`${totalGold.toLocaleString()}G`} highlight />
        <StatCard
          icon={
            marketPrice.trend === 'high' ? <FireIcon className="w-5 h-5" /> :
            marketPrice.trend === 'low' ? <ChartDownIcon className="w-5 h-5" /> :
            <ChartIcon className="w-5 h-5" />
          }
          label="Market"
          value={`${marketPrice.price}G`}
        />
        <StatCard icon={<TurnipReadyIcon className="w-5 h-5" />} label="Today" value={todayHarvests} unit="turnips" />
        <StatCard icon={<HistoryIcon className="w-5 h-5" />} label="All Time" value={totalHarvests} unit="harvests" />
        <StatCard
          icon={currentStreak >= 3 ? <FireIcon className="w-5 h-5" /> : <SparkleIcon className="w-5 h-5" />}
          label="Streak"
          value={currentStreak}
          unit={currentStreak === 1 ? 'day' : 'days'}
          highlight={currentStreak >= 3}
        />
      </div>

      {/* Market trend banner */}
      <motion.div
        className={`
          text-center py-2 rounded-lg font-pixel text-[9px] md:text-[10px]
          ${marketPrice.trend === 'high'
            ? 'bg-gradient-to-r from-rose-200/50 to-orange-200/50 text-rose-800'
            : marketPrice.trend === 'low'
            ? 'bg-gradient-to-r from-blue-200/50 to-indigo-200/50 text-blue-800'
            : 'bg-white/20 opacity-60'
          }
        `}
        animate={marketPrice.trend === 'high' ? { scale: [1, 1.01, 1] } : {}}
        transition={{ duration: 2, repeat: Infinity }}
      >
        {marketPrice.label}
      </motion.div>

      {/* Today's earnings */}
      {todayGold > 0 && (
        <div className="text-center font-pixel text-[9px] opacity-50">
          Today&apos;s earnings: {todayGold.toLocaleString()}G
        </div>
      )}

      {/* Weekly forecast */}
      <div className="pt-1 border-t border-white/10">
        <WeeklyForecast />
      </div>
    </motion.div>
  );
}

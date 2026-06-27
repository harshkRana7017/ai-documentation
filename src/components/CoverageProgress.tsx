import React from 'react';
import { motion } from 'motion/react';

interface CoverageProgressProps {
  value: number;
  showText?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function CoverageProgress({ value, showText = true, size = 'md' }: CoverageProgressProps) {
  const percentage = Math.min(100, Math.max(0, value));

  // Determine color theme based on score value
  let barColorClass = 'bg-emerald-500';
  let textColorClass = 'text-emerald-500';
  let trackColorClass = 'bg-emerald-500/10';

  if (percentage < 50) {
    barColorClass = 'bg-rose-500';
    textColorClass = 'text-rose-500';
    trackColorClass = 'bg-rose-500/10';
  } else if (percentage < 80) {
    barColorClass = 'bg-amber-500';
    textColorClass = 'text-amber-500';
    trackColorClass = 'bg-amber-500/10';
  }

  const heightClasses = {
    sm: 'h-1.5',
    md: 'h-2',
    lg: 'h-3',
  };

  return (
    <div className="w-full space-y-1.5">
      {showText && (
        <div className="flex justify-between items-center text-xs">
          <span className="font-medium text-zinc-400">Documentation Coverage</span>
          <span className={`font-mono font-semibold ${textColorClass}`}>{percentage}%</span>
        </div>
      )}
      <div className={`w-full rounded-full overflow-hidden ${trackColorClass} ${heightClasses[size]}`}>
        <motion.div
          className={`h-full rounded-full ${barColorClass}`}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}
export default CoverageProgress;

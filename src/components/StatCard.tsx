import React from 'react';
import * as Icons from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  iconName: keyof typeof Icons;
  description?: string;
  trend?: {
    value: string;
    type: 'positive' | 'negative' | 'neutral';
  };
}

export function StatCard({ title, value, iconName, description, trend }: StatCardProps) {
  const IconComponent = Icons[iconName] as React.ComponentType<{ className?: string }>;

  return (
    <div className="p-6 bg-zinc-900 border border-zinc-800 rounded-xl shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-zinc-500 tracking-wider uppercase">{title}</span>
        <div className="p-2 bg-zinc-800/80 text-zinc-300 rounded-lg border border-zinc-700/50">
          {IconComponent && <IconComponent className="w-4 h-4" />}
        </div>
      </div>
      
      <div className="space-y-1">
        <h3 className="text-3xl font-bold text-zinc-100 tracking-tight font-sans">
          {value}
        </h3>
        {trend && (
          <div className="flex items-center gap-1 text-[11px] font-medium">
            <span className={`${
              trend.type === 'positive' 
                ? 'text-emerald-500' 
                : trend.type === 'negative' 
                  ? 'text-rose-500' 
                  : 'text-zinc-500'
            }`}>
              {trend.value}
            </span>
            <span className="text-zinc-500">vs last month</span>
          </div>
        )}
        {!trend && description && (
          <p className="text-xs text-zinc-500 leading-relaxed font-medium">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}
export default StatCard;

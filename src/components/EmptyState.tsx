import React from 'react';
import { Database, Search, GitBranch, Terminal } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  variant?: 'search' | 'data' | 'terminal' | 'git';
}

export function EmptyState({ title, description, actionLabel, onAction, variant = 'data' }: EmptyStateProps) {
  const getIcon = () => {
    switch (variant) {
      case 'search':
        return <Search className="w-8 h-8 text-zinc-600" />;
      case 'git':
        return <GitBranch className="w-8 h-8 text-zinc-600" />;
      case 'terminal':
        return <Terminal className="w-8 h-8 text-zinc-600" />;
      case 'data':
      default:
        return <Database className="w-8 h-8 text-zinc-600" />;
    }
  };

  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 border border-zinc-800 border-dashed rounded-xl bg-zinc-900/40 text-center max-w-md mx-auto">
      <div className="p-4 bg-zinc-950 rounded-2xl border border-zinc-800/80 mb-4 shadow-inner">
        {getIcon()}
      </div>
      <h3 className="text-sm font-semibold text-zinc-200 mb-1.5">{title}</h3>
      <p className="text-xs text-zinc-500 leading-relaxed max-w-sm mb-6">{description}</p>
      
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 hover:text-white text-xs font-semibold rounded-lg border border-zinc-700/50 transition-colors cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
export default EmptyState;

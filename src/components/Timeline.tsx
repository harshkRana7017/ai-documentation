import React from 'react';
import { GitCommit, Calendar, ChevronRight, CheckCircle2, AlertCircle, FileText, ArrowDown } from 'lucide-react';
import { DocumentationHistory } from '../types';

interface TimelineProps {
  historyItems: DocumentationHistory[];
  onItemClick?: (id: string) => void;
}

export function Timeline({ historyItems, onItemClick }: TimelineProps) {
  const formatDate = (isoStr: string) => {
    if (!isoStr) return 'Unknown Date';
    const date = new Date(isoStr);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="relative border-l border-zinc-800 pl-4 sm:pl-6 ml-4 space-y-8 font-sans">
      {historyItems.map((item) => {
        return (
          <div key={item.id} className="relative group">
            {/* Timeline point dot */}
            <span className={`absolute -left-[25px] sm:-left-[33px] top-1.5 flex items-center justify-center w-5 h-5 rounded-full border shadow-sm transition-all duration-300 ${
              !item.is_stale
                ? 'bg-emerald-950 text-emerald-400 border-emerald-800 group-hover:bg-emerald-500 group-hover:text-black group-hover:border-emerald-400'
                : 'bg-zinc-900 text-zinc-500 border-zinc-800 group-hover:bg-zinc-800 group-hover:text-zinc-300'
            }`}>
              <GitCommit className="w-3 h-3" />
            </span>

            {/* Event Block Card */}
            <div className={`p-5 bg-zinc-900/60 border rounded-xl transition-all duration-200 hover:bg-zinc-900 ${
              item.status === 'current' || !item.is_stale 
                ? 'border-zinc-800/80 hover:border-zinc-700/80' 
                : 'border-zinc-850/60 hover:border-zinc-800/80'
            }`}>
              {/* Event Header metadata */}
              <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-semibold text-indigo-400">
                      {item.source_reference || 'Manual Generation'}
                    </span>
                    <span className="text-zinc-600 text-xs font-semibold hidden sm:inline">•</span>
                    <span className="text-[11px] text-zinc-500 font-medium flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {formatDate(item.created_at)}
                    </span>
                  </div>
                  <h4 className="font-semibold text-sm text-zinc-100 group-hover:text-white transition-colors">
                    {item.name}
                  </h4>
                </div>

                {/* Status label */}
                <div className="flex-shrink-0 flex gap-2">
                  {item.generation_mode === 'fallback' && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/10 text-amber-500 border border-amber-500/20">
                      Fallback
                    </span>
                  )}
                  {item.report_type === 'connection_bootstrap' && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                      Starter
                    </span>
                  )}
                  {item.status === 'current' || (!item.is_stale && item.status !== 'stale') ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      <CheckCircle2 className="w-3 h-3" />
                      Current
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-zinc-800 text-zinc-500 border border-zinc-700/30">
                      <AlertCircle className="w-3 h-3" />
                      Stale
                    </span>
                  )}
                </div>
              </div>

              {/* Summary */}
              <p className="text-xs text-zinc-400 leading-relaxed mt-2.5 mb-4 line-clamp-2">
                {item.summary || 'No summary available.'}
              </p>

              {/* Toggle Button */}
              {onItemClick && (
                <button
                  onClick={() => onItemClick(item.id)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer"
                >
                  <span>View Documentation</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
export default Timeline;

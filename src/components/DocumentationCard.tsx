import React from 'react';
import { FileCode2, Sparkles, Pencil, Eye, Calendar, BookOpen } from 'lucide-react';
import { DocumentationFile } from '../types';
import DocumentationStatusBadge from './DocumentationStatusBadge';

interface DocumentationCardProps {
  key?: string;
  file: DocumentationFile;
  onView: (file: DocumentationFile) => void;
  onGenerate: (fileId: string) => void;
  isGenerating: boolean;
}

export function DocumentationCard({ file, onView, onGenerate, isGenerating }: DocumentationCardProps) {
  const { id, name, status, updated, coverage } = file;

  const formatDate = (isoStr: string) => {
    if (isoStr === '1970-01-01T00:00:00Z') return 'Never';
    const date = new Date(isoStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  // Unique visual accent based on markdown category
  const getFileIconColor = () => {
    if (status === 'missing') return 'text-zinc-600 bg-zinc-950 border-zinc-900';
    if (status === 'needs_update') return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
    return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
  };

  return (
    <div className="group flex flex-col justify-between p-5 bg-zinc-900 border border-zinc-800 rounded-xl hover:border-zinc-700 transition-all duration-300 shadow-sm hover:shadow-md">
      <div>
        {/* File Header Details */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl border ${getFileIconColor()}`}>
              <FileCode2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-sm text-zinc-100 group-hover:text-white transition-colors truncate max-w-[120px] sm:max-w-none">
                {name}
              </h4>
              <span className="text-[10px] text-zinc-500 font-semibold tracking-wide uppercase">Markdown Spec</span>
            </div>
          </div>

          <DocumentationStatusBadge status={status} />
        </div>

        {/* Sync Status / Info */}
        <div className="space-y-3 mb-5 text-[11px] font-semibold text-zinc-400">
          <div className="flex items-center justify-between">
            <span className="text-zinc-500">File Coverage</span>
            <span className={`font-mono font-bold ${
              coverage >= 80 ? 'text-emerald-500' : coverage >= 50 ? 'text-amber-500' : 'text-rose-500'
            }`}>
              {coverage}%
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-zinc-500">Last Synced</span>
            <span className="text-zinc-400 flex items-center gap-1 font-medium">
              <Calendar className="w-3 h-3 text-zinc-600" />
              {formatDate(updated)}
            </span>
          </div>
        </div>
      </div>

      {/* Card Actions */}
      <div className="flex items-center gap-2 pt-4 border-t border-zinc-800/60">
        <button
          onClick={() => onView(file)}
          disabled={status === 'missing'}
          className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 disabled:opacity-40 disabled:hover:bg-zinc-800 disabled:text-zinc-500 text-xs font-bold rounded-lg transition-colors cursor-pointer"
        >
          <Pencil className="w-3.5 h-3.5" />
          <span>Edit</span>
        </button>

        <button
          onClick={() => onGenerate(id)}
          disabled={isGenerating}
          className={`px-3 py-2 text-xs font-bold rounded-lg transition-all duration-200 cursor-pointer inline-flex items-center justify-center gap-1 ${
            status === 'healthy'
              ? 'bg-zinc-950 text-zinc-400 hover:text-white hover:bg-zinc-800/60 border border-zinc-800'
              : 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white border border-transparent shadow-sm shadow-indigo-900/10'
          }`}
        >
          <Sparkles className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
          <span>{isGenerating ? 'Syncing...' : status === 'missing' ? 'Create' : 'Sync'}</span>
        </button>
      </div>
    </div>
  );
}
export default DocumentationCard;

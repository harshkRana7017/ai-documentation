import React from 'react';
import { Star, GitFork, Calendar, Globe, Lock, ArrowRight, BookOpen } from 'lucide-react';
import { Repository } from '../types';
import DocumentationStatusBadge from './DocumentationStatusBadge';
import CoverageProgress from './CoverageProgress';

interface RepositoryCardProps {
  key?: string;
  repository: Repository;
  onOpen: (repoId: string) => void;
}

// Map language to distinct brand-matching dot colors
const LANGUAGE_COLORS: Record<string, string> = {
  Rust: 'bg-orange-500',
  TypeScript: 'bg-blue-500',
  JavaScript: 'bg-yellow-500',
  Python: 'bg-indigo-500',
  Go: 'bg-cyan-500',
};

export function RepositoryCard({ repository, onOpen }: RepositoryCardProps) {
  const {
    id,
    name,
    description,
    language,
    stars,
    visibility,
    documentationCoverage,
    documentationStatus,
    lastCommit,
    lastDocumentationUpdate,
  } = repository;

  const formatDate = (isoStr: string) => {
    if (isoStr === '1970-01-01T00:00:00Z') return 'Never';
    const date = new Date(isoStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const langColor = LANGUAGE_COLORS[language] || 'bg-zinc-400';

  return (
    <div className="group relative flex flex-col justify-between p-6 bg-zinc-900 border border-zinc-800 rounded-xl hover:border-zinc-700 transition-all duration-300 shadow-sm hover:shadow-md">
      <div>
        {/* Header: Title and Badges */}
        <div className="flex items-start justify-between gap-4 mb-3">
          <h3 className="font-semibold text-lg text-zinc-100 tracking-tight group-hover:text-white transition-colors truncate">
            {name}
          </h3>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium tracking-wide border uppercase ${
              visibility === 'public' 
                ? 'bg-zinc-800 text-zinc-300 border-zinc-700/60' 
                : 'bg-amber-500/10 text-amber-500 border-amber-500/20'
            }`}>
              {visibility === 'public' ? (
                <Globe className="w-2.5 h-2.5" />
              ) : (
                <Lock className="w-2.5 h-2.5" />
              )}
              {visibility}
            </span>
          </div>
        </div>

        {/* Description */}
        <p className="text-zinc-400 text-xs leading-relaxed mb-6 line-clamp-2 min-h-[2.5rem]">
          {description}
        </p>

        {/* Status badging and Progress */}
        <div className="space-y-4 mb-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500">Doc Status</span>
            <DocumentationStatusBadge status={documentationStatus} />
          </div>
          <CoverageProgress value={documentationCoverage} size="sm" />
        </div>
      </div>

      {/* Footer statistics */}
      <div className="pt-4 border-t border-zinc-800/80">
        <div className="grid grid-cols-2 gap-y-3 gap-x-2 text-[11px] text-zinc-500 font-medium mb-4">
          <div className="flex items-center gap-1.5 truncate">
            <span className={`w-2 h-2 rounded-full ${langColor}`} />
            <span className="truncate">{language}</span>
          </div>
          <div className="flex items-center gap-1.5 justify-end">
            <Star className="w-3.5 h-3.5 text-zinc-400" />
            <span>{stars.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-1.5 truncate">
            <Calendar className="w-3.5 h-3.5 text-zinc-500" />
            <span className="truncate">Commit: {formatDate(lastCommit)}</span>
          </div>
          <div className="flex items-center gap-1.5 justify-end truncate">
            <BookOpen className="w-3.5 h-3.5 text-zinc-500" />
            <span className="truncate">Docs: {formatDate(lastDocumentationUpdate)}</span>
          </div>
        </div>

        <button
          onClick={() => onOpen(id)}
          className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 hover:text-white text-xs font-semibold rounded-lg transition-all duration-200 cursor-pointer"
        >
          <span>Open Repository</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>
    </div>
  );
}
export default RepositoryCard;

import React from 'react';
import { Filter, SlidersHorizontal } from 'lucide-react';
import { DocumentationStatus } from '../types';

interface FiltersProps {
  selectedLanguage: string;
  onLanguageChange: (lang: string) => void;
  selectedStatus: string;
  onStatusChange: (status: string) => void;
  languages: string[];
  statuses: { value: string; label: string }[];
}

export function Filters({
  selectedLanguage,
  onLanguageChange,
  selectedStatus,
  onStatusChange,
  languages,
  statuses,
}: FiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-4 py-3 px-4 bg-zinc-900/60 border border-zinc-800 rounded-xl">
      {/* Icon */}
      <div className="flex items-center gap-2 text-xs font-semibold text-zinc-400 uppercase tracking-wider pr-2 border-r border-zinc-800 hidden sm:flex">
        <SlidersHorizontal className="w-3.5 h-3.5 text-zinc-500" />
        <span>Filters</span>
      </div>

      {/* Language filter */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-medium text-zinc-500">Language:</span>
        <button
          onClick={() => onLanguageChange('All')}
          className={`px-3 py-1 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
            selectedLanguage === 'All'
              ? 'bg-zinc-100 text-zinc-950 border-zinc-100'
              : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-zinc-200'
          }`}
        >
          All
        </button>
        {languages.map((lang) => (
          <button
            key={lang}
            onClick={() => onLanguageChange(lang)}
            className={`px-3 py-1 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
              selectedLanguage === lang
                ? 'bg-zinc-100 text-zinc-950 border-zinc-100'
                : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-zinc-200'
            }`}
          >
            {lang}
          </button>
        ))}
      </div>

      {/* Divider */}
      <div className="h-4 w-px bg-zinc-800 hidden md:block" />

      {/* Status filter */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-medium text-zinc-500">Status:</span>
        <button
          onClick={() => onStatusChange('All')}
          className={`px-3 py-1 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
            selectedStatus === 'All'
              ? 'bg-zinc-100 text-zinc-950 border-zinc-100'
              : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-zinc-200'
          }`}
        >
          All
        </button>
        {statuses.map((stat) => (
          <button
            key={stat.value}
            onClick={() => onStatusChange(stat.value)}
            className={`px-3 py-1 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
              selectedStatus === stat.value
                ? 'bg-zinc-100 text-zinc-950 border-zinc-100'
                : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-zinc-200'
            }`}
          >
            {stat.label}
          </button>
        ))}
      </div>
    </div>
  );
}
export default Filters;

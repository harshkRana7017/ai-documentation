import React from 'react';
import { Menu, Github, Bell, Sparkles, ExternalLink } from 'lucide-react';
import { GithubUser } from '../types';

interface HeaderProps {
  title: string;
  subtitle?: string;
  user: GithubUser | null;
  onMobileMenuToggle: () => void;
}

export function Header({ title, subtitle, user, onMobileMenuToggle }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between px-6 py-4 bg-zinc-950/80 backdrop-blur-md border-b border-zinc-900/80 font-sans">
      <div className="flex items-center gap-4">
        {/* Mobile menu trigger */}
        <button
          onClick={onMobileMenuToggle}
          className="md:hidden p-2 hover:bg-zinc-900 rounded-lg text-zinc-400 hover:text-zinc-200 cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Title details */}
        <div>
          <h2 className="text-sm font-bold text-zinc-100 tracking-tight leading-tight md:text-base">
            {title}
          </h2>
          {subtitle && (
            <p className="text-[11px] text-zinc-500 font-medium mt-0.5 hidden sm:block">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Connection status badge */}
        {user ? (
          <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 rounded-full text-[10px] font-semibold uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="hidden sm:inline">GitHub Connected</span>
            <span className="sm:hidden">Sync On</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 px-3 py-1 bg-zinc-800/80 border border-zinc-700/50 text-zinc-400 rounded-full text-[10px] font-semibold uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-zinc-500" />
            <span>Disconnected</span>
          </div>
        )}

        {/* Link back to GitHub profile */}
        {user && (
          <a
            href={user.htmlUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 p-2 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 border border-transparent hover:border-zinc-800/80 rounded-lg transition-all text-xs font-semibold cursor-pointer"
          >
            <Github className="w-4 h-4" />
            <span className="hidden lg:inline text-[11px]">View Profile</span>
            <ExternalLink className="w-3 h-3 text-zinc-500 hidden lg:inline" />
          </a>
        )}
      </div>
    </header>
  );
}
export default Header;

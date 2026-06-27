import React from 'react';
import { FolderGit2, History, Settings, LogOut, Sparkles, Menu, X, Github, User } from 'lucide-react';
import { GithubUser } from '../types';

export type SidebarTab = 'repositories' | 'history' | 'settings';

interface SidebarProps {
  activeTab: SidebarTab;
  onTabChange: (tab: SidebarTab) => void;
  user: GithubUser | null;
  onDisconnect: () => void;
  isMobileOpen: boolean;
  setIsMobileOpen: (open: boolean) => void;
}

export function Sidebar({
  activeTab,
  onTabChange,
  user,
  onDisconnect,
  isMobileOpen,
  setIsMobileOpen,
}: SidebarProps) {
  const menuItems = [
    { id: 'repositories' as SidebarTab, label: 'Repositories', icon: FolderGit2 },
    { id: 'history' as SidebarTab, label: 'Documentation History', icon: History },
    { id: 'settings' as SidebarTab, label: 'Settings', icon: Settings },
  ];

  const handleTabClick = (tabId: SidebarTab) => {
    onTabChange(tabId);
    setIsMobileOpen(false); // Close mobile menu if open
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-zinc-950 text-zinc-300 border-r border-zinc-900 font-sans">
      {/* Header / Brand */}
      <div className="p-6 border-b border-zinc-900 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center shadow-sm">
            <Sparkles className="w-4 h-4 text-zinc-950 animate-pulse" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-white tracking-tight leading-none">
              DocMaintainer
            </h1>
            <span className="text-[10px] text-zinc-500 font-medium mt-0.5 block">AI Workspace</span>
          </div>
        </div>
        
        {/* Mobile Close Button */}
        <button
          onClick={() => setIsMobileOpen(false)}
          className="md:hidden p-1.5 hover:bg-zinc-900 rounded-lg text-zinc-400 hover:text-zinc-200 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation list */}
      <div className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        <span className="px-3 text-[10px] font-semibold text-zinc-600 uppercase tracking-wider block mb-2">
          Management
        </span>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleTabClick(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all duration-150 cursor-pointer ${
                isActive
                  ? 'bg-zinc-900 text-white border-l-2 border-indigo-500 pl-2.5 shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50 pl-3 border-l-2 border-transparent'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-zinc-500'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* User profile card bottom footer */}
      {user && (
        <div className="p-4 border-t border-zinc-900 bg-zinc-950/80 space-y-2">
          <div className="flex items-center gap-3 p-2 bg-zinc-900/40 rounded-xl border border-zinc-900 hover:border-zinc-800 transition-all duration-200">
            {/* Avatar — clicking opens GitHub profile */}
            <a
              href={user.htmlUrl || `https://github.com/${user.login}`}
              target="_blank"
              rel="noopener noreferrer"
              title="View GitHub profile"
              className="shrink-0"
            >
              <img
                src={user.avatarUrl}
                alt={user.name || user.login}
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-full object-cover border border-zinc-800 hover:border-indigo-500 transition-colors"
              />
            </a>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-zinc-100 truncate">{user.name || user.login}</p>
              <p className="text-[10px] text-zinc-500 truncate">@{user.login}</p>
            </div>

            {/* Disconnect action */}
            <button
              onClick={onDisconnect}
              title="Disconnect GitHub"
              className="p-1.5 text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

          {/* View Profile link */}
          <a
            href={user.htmlUrl || `https://github.com/${user.login}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1.5 w-full py-1.5 rounded-lg text-[10px] font-semibold text-zinc-500 hover:text-indigo-400 hover:bg-zinc-900 border border-transparent hover:border-zinc-800 transition-all duration-200"
          >
            <Github className="w-3 h-3" />
            View GitHub Profile
          </a>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar (Permanent) */}
      <aside className="hidden md:flex flex-col w-64 h-screen fixed top-0 left-0 z-40">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay Drawer */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          {/* Backdrop mask */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileOpen(false)}
          />
          {/* Drawer container */}
          <div className="relative flex flex-col w-64 max-w-xs h-full bg-zinc-950 animate-slide-in-left">
            <SidebarContent />
          </div>
        </div>
      )}
    </>
  );
}
export default Sidebar;

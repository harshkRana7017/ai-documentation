import React, { useState } from 'react';
import { GithubUser } from '../../types';
import Sidebar, { SidebarTab } from '../Sidebar';
import Header from '../Header';
import StatCard from '../StatCard';
import RepositoryGrid from '../RepositoryGrid';
import Timeline from '../Timeline';
import EmptyState from '../EmptyState';
import { useRepositories } from '../../hooks/useRepositories';
import { useDocumentationHistory } from '../../hooks/useDocumentation';
import { 
  Sparkles, 
  Settings, 
  Github, 
  ShieldCheck, 
  Sliders, 
  Database, 
  HelpCircle,
  FileCode,
  Key
} from 'lucide-react';

interface DashboardPageProps {
  user: GithubUser;
  onDisconnect: () => void;
  onOpenRepo: (id: string) => void;
}

export function DashboardPage({ user, onDisconnect, onOpenRepo }: DashboardPageProps) {
  const [activeTab, setActiveTab] = useState<SidebarTab>('repositories');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Load hooks for repositories list and general timeline logs
  const { repositories, isLoading: isReposLoading } = useRepositories();
  const { history: globalHistory, isLoading: isHistoryLoading } = useDocumentationHistory();

  // Settings page form fields (local simulated state)
  const [modelType, setModelType] = useState('gemini-2.5-pro');
  const [enablePrs, setEnablePrs] = useState(true);
  const [fileScopes, setFileScopes] = useState('README.md, API.md, ARCHITECTURE.md');

  // Compute stat card metrics
  const totalReposCount = repositories.length;
  const healthyReposCount = repositories.filter((r) => r.documentationStatus === 'healthy').length;
  const needsUpdateCount = repositories.filter((r) => r.documentationStatus === 'needs_update').length;
  
  const averageCoverage = Math.round(
    repositories.reduce((acc, curr) => acc + curr.documentationCoverage, 0) / (totalReposCount || 1)
  );

  const getPageTitle = () => {
    switch (activeTab) {
      case 'history':
        return 'Documentation Sync History';
      case 'settings':
        return 'Maintainer Configuration';
      case 'repositories':
      default:
        return `Welcome, ${user.name}`;
    }
  };

  const getPageSubtitle = () => {
    switch (activeTab) {
      case 'history':
        return 'Track real-time code modifications and subsequent AI document refactors across your cloud platform.';
      case 'settings':
        return 'Manage artificial intelligence algorithms, auto-commit credentials, and webhook scopes.';
      case 'repositories':
      default:
        return 'Select a connected repository to audit status, run deep analysis, or write markdown references.';
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex font-sans">
      {/* Navigation Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        user={user}
        onDisconnect={onDisconnect}
        isMobileOpen={isMobileSidebarOpen}
        setIsMobileOpen={setIsMobileSidebarOpen}
      />

      {/* Main Container Wrapper */}
      <div className="flex-1 flex flex-col md:pl-64 min-w-0">
        <Header
          title={getPageTitle()}
          subtitle={getPageSubtitle()}
          user={user}
          onMobileMenuToggle={() => setIsMobileSidebarOpen(true)}
        />

        {/* Scrollable Workspace */}
        <main className="flex-1 p-6 space-y-8 overflow-y-auto max-w-7xl w-full mx-auto pb-16">
          
          {/* TAB 1: Repositories List & Metrics */}
          {activeTab === 'repositories' && (
            <div className="space-y-8 animate-fade-in">
              {/* Stat Card Metrics Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                  title="Total Repositories"
                  value={totalReposCount}
                  iconName="FolderGit2"
                  description="Currently monitored sources"
                />
                <StatCard
                  title="Average Coverage"
                  value={`${averageCoverage}%`}
                  iconName="Activity"
                  trend={{ value: '+4.2%', type: 'positive' }}
                />
                <StatCard
                  title="Healthy Docs"
                  value={healthyReposCount}
                  iconName="ShieldCheck"
                  description={`${healthyReposCount} out of ${totalReposCount} verified fully synced`}
                />
                <StatCard
                  title="Needs Sync"
                  value={needsUpdateCount}
                  iconName="AlertTriangle"
                  description="Code pushed ahead of documents"
                />
              </div>

              {/* Repositories Search and List */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-zinc-300 uppercase tracking-wider">
                    Monitored Repositories ({totalReposCount})
                  </h3>
                </div>
                
                <RepositoryGrid
                  repositories={repositories}
                  isLoading={isReposLoading}
                  onOpenRepo={onOpenRepo}
                />
              </div>
            </div>
          )}

          {/* TAB 2: Global Timeline logs */}
          {activeTab === 'history' && (
            <div className="space-y-6 animate-fade-in max-w-3xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-zinc-300 uppercase tracking-wider">
                  Global Sync Streams ({globalHistory.length})
                </h3>
              </div>
              
              {isHistoryLoading ? (
                <div className="space-y-6">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="h-28 bg-zinc-900 animate-pulse rounded-xl" />
                  ))}
                </div>
              ) : globalHistory.length > 0 ? (
                <Timeline historyItems={globalHistory} />
              ) : (
                <EmptyState
                  title="No synchronization logs recorded"
                  description="Push commits or create branches in GitHub to trigger the automated AI documentation writer engine."
                  variant="git"
                />
              )}
            </div>
          )}

          {/* TAB 3: System Settings */}
          {activeTab === 'settings' && (
            <div className="space-y-8 animate-fade-in max-w-2xl">
              {/* Form Section: AI Engine */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-6">
                <div className="flex items-center gap-3 pb-4 border-b border-zinc-800">
                  <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
                    <Sparkles className="w-4 h-4 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-zinc-100">LLM Generation Model</h3>
                    <p className="text-[10px] text-zinc-500 font-semibold tracking-wide uppercase">Core AI Configurations</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400">Select Provider Model</label>
                    <select
                      value={modelType}
                      onChange={(e) => setModelType(e.target.value)}
                      className="w-full px-3 py-2.5 bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg outline-none focus:border-zinc-700"
                    >
                      <option value="gemini-2.5-pro">Gemini 2.5 Pro (Recommended - Highly analytic)</option>
                      <option value="gemini-2.5-flash">Gemini 2.5 Flash (Frictionless - Fast responses)</option>
                      <option value="claude-3-5-sonnet">Claude 3.5 Sonnet (Premium coding context)</option>
                    </select>
                    <p className="text-[10px] text-zinc-500 font-medium">
                      Pro models feature a 2M token context window, perfect for reading complete directory schemas.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-400">Target Documentation Specs</label>
                    <input
                      type="text"
                      value={fileScopes}
                      onChange={(e) => setFileScopes(e.target.value)}
                      className="w-full px-3 py-2.5 bg-zinc-950 border border-zinc-800 text-xs text-zinc-200 rounded-lg outline-none focus:border-zinc-700"
                    />
                    <p className="text-[10px] text-zinc-500 font-medium">
                      Comma separated filenames that the AI algorithm will actively watch and draft.
                    </p>
                  </div>
                </div>
              </div>

              {/* Form Section: Automation Rules */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 space-y-6">
                <div className="flex items-center gap-3 pb-4 border-b border-zinc-800">
                  <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
                    <Sliders className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-zinc-100">Workflow Permissions</h3>
                    <p className="text-[10px] text-zinc-500 font-semibold tracking-wide uppercase">Commit and Pull Request Actions</p>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5 max-w-md">
                    <label className="text-xs font-bold text-zinc-300">Automate Pull Requests</label>
                    <p className="text-[10px] text-zinc-500 leading-normal">
                      Instead of writing directly to the main branch, draft documentation and submit a clean GitHub PR for peer verification.
                    </p>
                  </div>
                  <button
                    onClick={() => setEnablePrs(!enablePrs)}
                    className={`w-11 h-6 rounded-full p-1 transition-colors duration-200 cursor-pointer ${
                      enablePrs ? 'bg-indigo-600' : 'bg-zinc-800'
                    }`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full transition-transform duration-200 ${
                      enablePrs ? 'translate-x-5' : 'translate-x-0'
                    }`} />
                  </button>
                </div>
              </div>

              {/* Save simulation info */}
              <div className="p-4 bg-zinc-950 border border-zinc-900 rounded-xl text-center text-xs text-zinc-500 font-medium uppercase tracking-wider">
                Settings are automatically stored in your browser session
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}
export default DashboardPage;

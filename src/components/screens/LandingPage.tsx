import React from 'react';
import { Sparkles, ArrowRight, Github, Code, RefreshCw, GitBranch, Activity, ShieldCheck, Heart } from 'lucide-react';
import { LANDING_FEATURES, HOW_IT_WORKS_STEPS } from '../../constants';
import * as Icons from 'lucide-react';

interface LandingPageProps {
  onConnectClick: () => void;
  isAuthenticated: boolean;
  onGoToDashboard: () => void;
}

export function LandingPage({ onConnectClick, isAuthenticated, onGoToDashboard }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-indigo-500 selection:text-white overflow-x-hidden">
      {/* Decorative ambient top glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[400px] bg-gradient-to-b from-indigo-500/10 via-violet-500/5 to-transparent blur-[120px] pointer-events-none" />

      {/* Header navigation bar */}
      <header className="relative max-w-7xl mx-auto px-6 py-6 flex items-center justify-between border-b border-zinc-900">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center shadow-sm">
            <Sparkles className="w-4 h-4 text-zinc-950 animate-pulse" />
          </div>
          <span className="font-semibold text-sm text-white tracking-tight uppercase">DocMaintainer</span>
        </div>
        
        <div>
          {isAuthenticated ? (
            <button
              onClick={onGoToDashboard}
              className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 hover:text-white border border-zinc-800 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
            >
              Go to Dashboard
            </button>
          ) : (
            <button
              onClick={onConnectClick}
              className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-950 rounded-lg text-xs font-bold cursor-pointer transition-all duration-200 shadow-sm flex items-center gap-1.5"
            >
              <Github className="w-3.5 h-3.5" />
              <span>Connect GitHub</span>
            </button>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative max-w-5xl mx-auto px-6 pt-20 pb-16 text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-full text-[10px] font-bold uppercase tracking-wider animate-fade-in mb-3">
          <Sparkles className="w-3 h-3 animate-spin-slow" />
          <span>Next-Generation Documentation Automation</span>
        </div>
        
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-white tracking-tight leading-[1.1] max-w-4xl mx-auto">
          Keep your documentation <br />
          <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-indigo-400 bg-clip-text text-transparent">
            automatically synchronized
          </span> <br />
          with your codebase.
        </h1>

        <p className="text-sm sm:text-base md:text-lg text-zinc-400 max-w-2xl mx-auto font-medium leading-relaxed">
          AI Documentation Maintainer monitors your GitHub repositories, analyzes code commits, and instantly crafts and modifies documentation to reflect actual product implementation.
        </p>

        <div className="pt-6 flex flex-col sm:flex-row justify-center gap-4">
          <button
            onClick={isAuthenticated ? onGoToDashboard : onConnectClick}
            className="px-6 py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-sm font-bold rounded-xl transition-all duration-300 shadow-lg shadow-indigo-950/20 flex items-center justify-center gap-2 cursor-pointer"
          >
            {isAuthenticated ? (
              <>
                <span>Access Repository Workspace</span>
                <ArrowRight className="w-4 h-4" />
              </>
            ) : (
              <>
                <Github className="w-4 h-4" />
                <span>Connect your GitHub</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
          <a
            href="#features"
            className="px-6 py-3.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-800 rounded-xl text-sm font-semibold transition-colors flex items-center justify-center"
          >
            Explore Features
          </a>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="relative max-w-7xl mx-auto px-6 py-20 border-t border-zinc-900">
        <div className="text-center space-y-3 mb-16">
          <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest block">Capabilities</span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Comprehensive code comprehension engine
          </h2>
          <p className="text-sm text-zinc-400 max-w-xl mx-auto leading-relaxed">
            From architecture schema mapping to live API payloads, our deep engine analyzes code structures to keep everything healthy.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {LANDING_FEATURES.map((feat) => {
            const Icon = (Icons as any)[feat.iconName] || Code;
            return (
              <div
                key={feat.title}
                className="p-6 bg-zinc-900/60 border border-zinc-800 rounded-xl hover:border-zinc-700 hover:bg-zinc-900 transition-all duration-300 group shadow-sm"
              >
                <div className="p-3 bg-zinc-950 border border-zinc-850/80 rounded-xl w-12 h-12 flex items-center justify-center text-indigo-400 mb-6 group-hover:scale-110 transition-transform">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-zinc-100 group-hover:text-white transition-colors mb-2 tracking-tight">
                  {feat.title}
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed font-medium">
                  {feat.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How it Works Section */}
      <section className="relative max-w-7xl mx-auto px-6 py-20 border-t border-zinc-900 bg-zinc-950/20">
        <div className="text-center space-y-3 mb-16">
          <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest block font-mono">Workflow</span>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            How it works in 4 simple steps
          </h2>
          <p className="text-sm text-zinc-400 max-w-lg mx-auto">
            Zero-friction automation. Hook it up to your codebase once, and let the background worker manage synchronization.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {HOW_IT_WORKS_STEPS.map((step) => (
            <div key={step.step} className="p-6 bg-zinc-900/30 border border-zinc-900 rounded-xl space-y-4">
              <span className="font-mono text-xs font-bold text-indigo-500 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded">
                {step.step}
              </span>
              <h3 className="font-semibold text-zinc-100 tracking-tight text-sm">
                {step.title}
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed font-medium">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Call to Action Section */}
      <section className="relative max-w-6xl mx-auto px-6 py-16 mb-20">
        <div className="p-10 sm:p-12 bg-gradient-to-b from-zinc-900 to-zinc-950 border border-zinc-800 rounded-2xl text-center space-y-6 relative overflow-hidden shadow-xl">
          {/* Accent light block */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2/3 h-[1px] bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent" />
          
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight max-w-xl mx-auto">
            Ready to completely automate your project documentation?
          </h2>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-md mx-auto font-medium">
            Join developers who maintain absolute sync across READMEs, API endpoints, and guides with zero manual refactoring.
          </p>
          <div className="pt-4">
            <button
              onClick={isAuthenticated ? onGoToDashboard : onConnectClick}
              className="px-6 py-3 bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-bold rounded-xl transition-all shadow-md inline-flex items-center gap-2 cursor-pointer"
            >
              <Github className="w-4 h-4" />
              <span>Connect with GitHub Account</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-6 py-8 border-t border-zinc-900 text-center flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500 font-medium">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          <span>© 2026 AI Documentation Maintainer. All rights reserved.</span>
        </div>
        <div className="flex items-center gap-1">
          <span>Crafted for high-performance software engineering teams with</span>
          <Heart className="w-3.5 h-3.5 text-indigo-500 fill-indigo-500" />
        </div>
      </footer>
    </div>
  );
}
export default LandingPage;

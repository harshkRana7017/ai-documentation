import React from 'react';
import { Github, ShieldCheck, ArrowLeft, Loader2, Sparkles, KeyRound } from 'lucide-react';

interface ConnectGithubPageProps {
  onBack: () => void;
  onConnect: () => Promise<void>;
  isConnecting: boolean;
}

export function ConnectGithubPage({ onBack, onConnect, isConnecting }: ConnectGithubPageProps) {
  const handleConnectClick = async () => {
    try {
      await onConnect();
    } catch (err) {
      console.error('Failed to trigger simulated authentication:', err);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col justify-between selection:bg-indigo-500 selection:text-white font-sans relative overflow-hidden">
      {/* Visual background grids */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f1f23_1px,transparent_1px),linear-gradient(to_bottom,#1f1f23_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-30 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none" />

      {/* Nav Header */}
      <header className="relative max-w-7xl w-full mx-auto px-6 py-6 flex items-center justify-start z-10">
        <button
          onClick={onBack}
          disabled={isConnecting}
          className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-400 hover:text-white cursor-pointer disabled:opacity-40"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>
      </header>

      {/* Main Authentication Card */}
      <main className="relative flex-1 flex items-center justify-center p-6 z-10">
        <div className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl p-8 space-y-6 shadow-2xl relative">
          {/* Subtle top accent lamp */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-4/5 h-[1px] bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent" />

          {/* GitHub and App Dual Logo */}
          <div className="flex items-center justify-center gap-4">
            <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-2xl shadow-inner text-zinc-300">
              <Github className="w-8 h-8" />
            </div>
            <div className="h-4 w-px bg-zinc-800" />
            <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl text-indigo-400">
              <Sparkles className="w-8 h-8 animate-pulse" />
            </div>
          </div>

          {/* Content Description */}
          <div className="text-center space-y-2">
            <h2 className="text-xl font-bold text-white tracking-tight">
              Connect your GitHub Account
            </h2>
            <p className="text-xs text-zinc-400 leading-relaxed max-w-xs mx-auto font-medium">
              Link your GitHub account to automatically monitor your repositories, compile code changes, and maintain pristine project documentation.
            </p>
          </div>

          {/* Connect Action Button */}
          <div className="space-y-4 pt-2">
            <button
              onClick={handleConnectClick}
              disabled={isConnecting}
              className="w-full py-3 px-4 bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-bold rounded-xl transition-all shadow-md flex items-center justify-center gap-2.5 disabled:opacity-50 cursor-pointer"
            >
              {isConnecting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Simulating OAuth Redirect...</span>
                </>
              ) : (
                <>
                  <Github className="w-4 h-4 text-zinc-900 fill-zinc-900" />
                  <span>Connect with GitHub Account</span>
                </>
              )}
            </button>

            {/* Security Guarantee indicators */}
            <div className="p-4 bg-zinc-950 rounded-xl border border-zinc-850/60 text-[11px] text-zinc-500 space-y-2.5 font-semibold">
              <div className="flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
                <p className="leading-normal">
                  <strong className="text-zinc-300">Read-Only Source Permission</strong>: We only require repository contents access to inspect directory patterns. We will never commit without a PR review.
                </p>
              </div>
              <div className="flex items-start gap-2">
                <KeyRound className="w-4 h-4 text-indigo-400 flex-shrink-0 mt-0.5" />
                <p className="leading-normal">
                  <strong className="text-zinc-300">Secure Token Vaulting</strong>: OAuth credentials are encrypted and stored in isolated workspace vaults.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative max-w-7xl w-full mx-auto px-6 py-6 text-center text-[10px] text-zinc-600 font-semibold z-10 uppercase tracking-wider">
        Authorized by Synthetix Security Framework
      </footer>
    </div>
  );
}
export default ConnectGithubPage;

import React, { useState, useEffect, useRef } from 'react';

type Phase = 'exchanging' | 'success' | 'error';

interface OAuthCallbackPageProps {
  /** Called when the success countdown ends — navigate to dashboard */
  onGoToDashboard: () => void;
  /** Called when the user clicks "Try Again" on error */
  onRetry: () => void;
  /** The ?code= value extracted from the URL */
  code: string;
  /** Callback that fetches user data / exchanges code; resolves with username */
  onExchange: (code: string) => Promise<string>;
  /**
   * When true (backend sent ?status=success), skip the loading spinner and
   * jump straight to the success screen while fetching real user data in background.
   */
  startSuccessImmediately?: boolean;
}

const REDIRECT_DELAY_MS = 3500;

export default function OAuthCallbackPage({
  onGoToDashboard,
  onRetry,
  code,
  onExchange,
  startSuccessImmediately = false,
}: OAuthCallbackPageProps) {
  // If backend already authed, jump straight to success; otherwise start with loading
  const [phase, setPhase] = useState<Phase>(startSuccessImmediately ? 'success' : 'exchanging');
  const [errorMsg, setErrorMsg] = useState('');
  const [username, setUsername] = useState('GitHub User');
  const [countdown, setCountdown] = useState(3);
  const hasRun = useRef(false);

  // ── Fetch user data / exchange code once on mount ───────────────────────
  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;

    onExchange(code)
      .then((login) => {
        setUsername(login);
        // Only transition to success if we were in exchanging phase
        // (if startSuccessImmediately=true we're already in success)
        setPhase('success');
      })
      .catch((err) => {
        const msg =
          err?.response?.data?.message ??
          err?.message ??
          'GitHub authentication failed. Please try again.';
        setErrorMsg(msg);
        // Only show error if we haven't already shown success
        setPhase((prev) => (prev === 'success' ? 'success' : 'error'));
      });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Countdown + auto-redirect after success ───────────────────────────────
  useEffect(() => {
    if (phase !== 'success') return;
    const interval = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          clearInterval(interval);
          onGoToDashboard();
          return 0;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [phase, onGoToDashboard]);

  // ── Shared background ─────────────────────────────────────────────────────
  const bg = (
    <>
      {/* Deep dark gradient base */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0a0a0f] via-[#0f0f1a] to-[#0a0a0f]" />

      {/* Animated orbs */}
      <div
        className="absolute top-[-10%] left-[-10%] w-[600px] h-[600px] rounded-full opacity-20 blur-[120px]"
        style={{ background: 'radial-gradient(circle, #6366f1 0%, transparent 70%)', animation: 'orb-drift 8s ease-in-out infinite alternate' }}
      />
      <div
        className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full opacity-15 blur-[100px]"
        style={{ background: 'radial-gradient(circle, #8b5cf6 0%, transparent 70%)', animation: 'orb-drift 10s ease-in-out infinite alternate-reverse' }}
      />

      {/* Grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />
    </>
  );

  // ── PHASE: exchanging ─────────────────────────────────────────────────────
  if (phase === 'exchanging') {
    return (
      <div className="relative min-h-screen flex items-center justify-center font-sans overflow-hidden">
        <style>{`
          @keyframes orb-drift { from { transform: translate(0,0) scale(1); } to { transform: translate(40px, 30px) scale(1.1); } }
          @keyframes pulse-ring { 0%,100% { transform: scale(1); opacity: 0.6; } 50% { transform: scale(1.15); opacity: 0.2; } }
          @keyframes success-pop { 0% { transform: scale(0.5); opacity: 0; } 60% { transform: scale(1.15); opacity: 1; } 100% { transform: scale(1); } }
          @keyframes fade-up { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
          @keyframes countdown-ring { from { stroke-dashoffset: 251; } to { stroke-dashoffset: 0; } }
          @keyframes check-draw { from { stroke-dashoffset: 60; } to { stroke-dashoffset: 0; } }
          @keyframes x-draw { from { stroke-dashoffset: 40; } to { stroke-dashoffset: 0; } }
          @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
        `}</style>
        {bg}

        <div className="relative z-10 text-center px-6">
          {/* Spinner with pulse rings */}
          <div className="relative mx-auto w-24 h-24 mb-8">
            <div className="absolute inset-0 rounded-full border-2 border-indigo-500/20" style={{ animation: 'pulse-ring 2s ease-in-out infinite' }} />
            <div className="absolute inset-2 rounded-full border-2 border-indigo-500/10" style={{ animation: 'pulse-ring 2s ease-in-out infinite 0.3s' }} />
            <div className="absolute inset-0 rounded-full border-4 border-indigo-500/20" />
            <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-indigo-400 border-r-indigo-500" style={{ animation: 'spin 1s linear infinite' }} />
            {/* GitHub icon centre */}
            <div className="absolute inset-0 flex items-center justify-center">
              <svg className="w-8 h-8 text-indigo-300" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.605-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 21.795 24 17.295 24 12c0-6.63-5.37-12-12-12" />
              </svg>
            </div>
          </div>

          <h1 className="text-2xl font-bold text-white mb-2">Connecting to GitHub</h1>
          <p className="text-zinc-400 text-sm max-w-xs mx-auto leading-relaxed">
            Verifying your credentials and syncing your repositories…
          </p>

          {/* Animated steps */}
          <div className="mt-8 space-y-2 max-w-[220px] mx-auto text-left">
            {['Authenticating with GitHub', 'Fetching your profile', 'Loading repositories'].map((step, i) => (
              <div key={step} className="flex items-center gap-3" style={{ animation: `fade-up 0.5s ease both ${i * 0.2}s` }}>
                <div className="w-1.5 h-1.5 rounded-full bg-indigo-400" style={{ animation: 'pulse-ring 1.5s ease-in-out infinite', animationDelay: `${i * 0.3}s` }} />
                <span className="text-xs text-zinc-500">{step}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ── PHASE: success ────────────────────────────────────────────────────────
  if (phase === 'success') {
    const circumference = 2 * Math.PI * 40; // r=40

    return (
      <div className="relative min-h-screen flex items-center justify-center font-sans overflow-hidden">
        <style>{`
          @keyframes orb-drift { from { transform: translate(0,0) scale(1); } to { transform: translate(40px, 30px) scale(1.1); } }
          @keyframes pulse-ring { 0%,100% { transform: scale(1); opacity: 0.6; } 50% { transform: scale(1.15); opacity: 0.2; } }
          @keyframes success-pop { 0% { transform: scale(0.5); opacity: 0; } 60% { transform: scale(1.15); opacity: 1; } 100% { transform: scale(1); } }
          @keyframes fade-up { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
          @keyframes check-draw { from { stroke-dashoffset: 60; } to { stroke-dashoffset: 0; } }
          @keyframes countdown-shrink { from { stroke-dashoffset: 0; } to { stroke-dashoffset: ${circumference}px; } }
        `}</style>
        {bg}

        {/* Green ambient glow */}
        <div
          className="absolute inset-0 opacity-10 blur-[140px] pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at 50% 50%, #22c55e 0%, transparent 60%)' }}
        />

        <div className="relative z-10 text-center px-6" style={{ animation: 'fade-up 0.6s ease both' }}>
          {/* Success icon with countdown ring */}
          <div className="relative mx-auto w-28 h-28 mb-8" style={{ animation: 'success-pop 0.5s cubic-bezier(0.34,1.56,0.64,1) both' }}>
            {/* Countdown SVG ring */}
            <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(34,197,94,0.15)" strokeWidth="4" />
              <circle
                cx="50" cy="50" r="40"
                fill="none"
                stroke="#22c55e"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={`${circumference}`}
                strokeDashoffset="0"
                style={{
                  animation: `countdown-shrink ${REDIRECT_DELAY_MS}ms linear forwards`,
                }}
              />
            </svg>

            {/* Green circle + checkmark */}
            <div className="absolute inset-3 rounded-full bg-emerald-500/10 border-2 border-emerald-500/40 flex items-center justify-center backdrop-blur-sm">
              <svg className="w-10 h-10 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                  strokeDasharray="60"
                  style={{ animation: 'check-draw 0.4s ease 0.3s both' }}
                />
              </svg>
            </div>
          </div>

          <h1
            className="text-3xl font-bold text-white mb-2"
            style={{ animation: 'fade-up 0.5s ease 0.2s both' }}
          >
            Connected!
          </h1>

          <p
            className="text-zinc-400 text-sm mb-1"
            style={{ animation: 'fade-up 0.5s ease 0.35s both' }}
          >
            Signed in as{' '}
            <span className="text-emerald-400 font-semibold">@{username}</span>
          </p>

          <p
            className="text-zinc-600 text-xs mb-8"
            style={{ animation: 'fade-up 0.5s ease 0.45s both' }}
          >
            Your GitHub account is now linked.
          </p>

          {/* Redirect notice */}
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-zinc-400 text-xs mb-6"
            style={{ animation: 'fade-up 0.5s ease 0.55s both' }}
          >
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Redirecting automatically in {countdown}s…
          </div>

          {/* Primary Dashboard Button */}
          <div style={{ animation: 'fade-up 0.5s ease 0.65s both' }}>
            <button
              id="go-to-dashboard-btn"
              onClick={onGoToDashboard}
              className="group relative inline-flex items-center gap-3 px-8 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 hover:from-indigo-500 hover:via-violet-500 hover:to-indigo-500 text-white font-semibold text-sm transition-all duration-300 shadow-2xl shadow-indigo-900/60 hover:shadow-indigo-700/60 hover:scale-105 active:scale-100"
              style={{ backgroundSize: '200% 100%' }}
            >
              {/* Shimmer overlay */}
              <span className="absolute inset-0 rounded-2xl overflow-hidden">
                <span className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 bg-gradient-to-r from-transparent via-white/10 to-transparent" />
              </span>

              {/* Grid / dashboard icon */}
              <svg className="w-4 h-4 relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h6M4 12h6M4 18h6M14 6h6M14 12h6M14 18h6" />
              </svg>
              <span className="relative z-10">Open Dashboard</span>
              <svg className="w-4 h-4 relative z-10 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── PHASE: error ──────────────────────────────────────────────────────────
  return (
    <div className="relative min-h-screen flex items-center justify-center font-sans overflow-hidden">
      <style>{`
        @keyframes orb-drift { from { transform: translate(0,0) scale(1); } to { transform: translate(40px, 30px) scale(1.1); } }
        @keyframes fade-up { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes success-pop { 0% { transform: scale(0.5); opacity: 0; } 60% { transform: scale(1.15); opacity: 1; } 100% { transform: scale(1); } }
      `}</style>
      {bg}

      {/* Red ambient glow */}
      <div
        className="absolute inset-0 opacity-10 blur-[140px] pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at 50% 50%, #ef4444 0%, transparent 60%)' }}
      />

      <div className="relative z-10 text-center px-6 max-w-sm" style={{ animation: 'fade-up 0.5s ease both' }}>
        {/* Error icon */}
        <div
          className="relative mx-auto w-24 h-24 mb-8"
          style={{ animation: 'success-pop 0.5s cubic-bezier(0.34,1.56,0.64,1) both' }}
        >
          <div className="absolute inset-0 rounded-full bg-red-500/10 border-2 border-red-500/30 flex items-center justify-center">
            <svg className="w-10 h-10 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          {/* Outer pulsing ring */}
          <div className="absolute inset-[-6px] rounded-full border border-red-500/20 animate-ping" />
        </div>

        <h1 className="text-2xl font-bold text-white mb-3" style={{ animation: 'fade-up 0.5s ease 0.2s both' }}>
          Connection Failed
        </h1>

        <div
          className="rounded-xl bg-red-500/5 border border-red-500/20 px-5 py-3 mb-8 text-left"
          style={{ animation: 'fade-up 0.5s ease 0.3s both' }}
        >
          <p className="text-red-400 text-xs font-mono leading-relaxed break-words">{errorMsg}</p>
        </div>

        <div className="flex flex-col gap-3" style={{ animation: 'fade-up 0.5s ease 0.4s both' }}>
          <button
            onClick={onRetry}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-sm font-semibold transition-all duration-200 shadow-lg shadow-indigo-900/40"
          >
            Try Connecting Again
          </button>
          <button
            onClick={onRetry}
            className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 text-sm font-medium transition-colors"
          >
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}

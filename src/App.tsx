import React, { useState, useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useGithub } from './hooks/useGithub';
import LandingPage from './components/screens/LandingPage';
import ConnectGithubPage from './components/screens/ConnectGithubPage';
import DashboardPage from './components/screens/DashboardPage';
import RepositoryDetailsPage from './components/screens/RepositoryDetailsPage';
import OAuthCallbackPage from './components/screens/OAuthCallbackPage';
import GithubService from './services/github.service';

// Create a stable instance of the TanStack Query Client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

// ─── Parse OAuth params from URL once on load ─────────────────────────────────
function parseOAuthParams() {
  const params = new URLSearchParams(window.location.search);
  return {
    code: params.get('code') ?? '',
    status: params.get('status') ?? '',       // "success" | "error" | ""
    userId: params.get('user_id') ?? '',
    githubId: params.get('github_id') ?? '',
    email: params.get('email') ?? '',
    provider: params.get('provider') ?? '',
  };
}

// ─── Main App Flow ────────────────────────────────────────────────────────────
function MainAppFlow() {
  const { user, isAuthenticated, isConnecting, connect, disconnect } = useGithub();

  type View = 'oauth-callback' | 'landing' | 'connect' | 'dashboard' | 'repo-details';

  // Capture URL params once at mount (they'll be cleaned from the URL later)
  const [oauthParams] = useState(parseOAuthParams);

  const [currentView, setCurrentView] = useState<View>(() => {
    // Detect both ?code= (code exchange) and ?status=success (backend already authed)
    if (oauthParams.code || oauthParams.status === 'success') return 'oauth-callback';
    // Restore existing session
    if (localStorage.getItem('github_connected') === 'true') return 'dashboard';
    return 'landing';
  });

  const [selectedRepoId, setSelectedRepoId] = useState<string | null>(null);

  // Synchronize state with authentication status on change
  useEffect(() => {
    if (currentView === 'oauth-callback') return;
    const isAuthedLS = localStorage.getItem('github_connected') === 'true';
    if (isAuthedLS && currentView === 'landing') setCurrentView('dashboard');
    else if (!isAuthedLS && currentView === 'dashboard') setCurrentView('landing');
  }, [isAuthenticated]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Handlers ────────────────────────────────────────────────────────────────

  const handleTriggerConnect = async () => {
    try {
      await connect();
      setCurrentView('dashboard');
    } catch (err) {
      console.error('Failed to connect GitHub account:', err);
    }
  };

  const handleDisconnect = async () => {
    try {
      await disconnect();
      setCurrentView('landing');
    } catch (err) {
      console.error('Failed to disconnect GitHub account:', err);
    }
  };

  const handleOpenRepo = (repoId: string) => {
    setSelectedRepoId(repoId);
    setCurrentView('repo-details');
  };

  /**
   * Called by OAuthCallbackPage to perform auth and get the username.
   *
   * Two modes:
   * 1. ?status=success  → backend already authed (has session/cookie).
   *    Just fetch /github/user to get real user data.
   * 2. ?code=XXX        → exchange code with backend, then fetch user.
   */
  const handleExchange = async (_code: string): Promise<string> => {
    let fetchedUser = null;

    if (oauthParams.status === 'success') {
      // Backend already completed OAuth — session cookie is set.
      // Persist the identity params from the URL so /github/me can look up the user.
      console.log('[OAuth] status=success detected, persisting identity params...');
      if (oauthParams.userId)   localStorage.setItem('oauth_user_id',   oauthParams.userId);
      if (oauthParams.githubId) localStorage.setItem('oauth_github_id', oauthParams.githubId);
      if (oauthParams.email)    localStorage.setItem('oauth_email',     oauthParams.email);
      localStorage.setItem('github_connected', 'true');

      fetchedUser = await GithubService.getCurrentUser();
    } else if (oauthParams.code) {
      // Exchange the code for a token via the backend
      console.log('[OAuth] code= detected, exchanging with backend...');
      fetchedUser = await GithubService.handleOAuthCallback(oauthParams.code);
      localStorage.setItem('github_connected', 'true');
    }

    // Prime the query cache with real data so the dashboard shows it instantly
    if (fetchedUser) {
      queryClient.setQueryData(['github', 'user'], fetchedUser);
      queryClient.setQueryData(['github', 'auth-check'], true);
      queryClient.invalidateQueries({ queryKey: ['repositories'] });
    }

    // Clean all OAuth params from address bar
    window.history.replaceState({}, document.title, window.location.pathname);

    return fetchedUser?.login ?? 'GitHub User';
  };

  const handleOAuthSuccess = () => {
    // Always go to dashboard — this is only called after confirmed success
    setCurrentView('dashboard');
  };

  // ── View router ─────────────────────────────────────────────────────────────
  switch (currentView) {
    case 'oauth-callback':
      return (
        <OAuthCallbackPage
          code={oauthParams.code}
          // When backend already authed (?status=success), skip straight to success screen
          startSuccessImmediately={oauthParams.status === 'success'}
          onExchange={handleExchange}
          onGoToDashboard={handleOAuthSuccess}
          onRetry={() => {
            window.history.replaceState({}, document.title, '/');
            setCurrentView('landing');
          }}
        />
      );

    case 'connect':
      return (
        <ConnectGithubPage
          onBack={() => setCurrentView('landing')}
          onConnect={handleTriggerConnect}
          isConnecting={isConnecting}
        />
      );

    case 'dashboard':
      if (!user) {
        return (
          <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center font-sans">
            <div className="text-center space-y-4">
              <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs text-zinc-500 font-semibold uppercase tracking-wider">Syncing workspace session...</p>
            </div>
          </div>
        );
      }
      return (
        <DashboardPage
          user={user}
          onDisconnect={handleDisconnect}
          onOpenRepo={handleOpenRepo}
        />
      );

    case 'repo-details':
      if (!selectedRepoId) {
        setCurrentView('dashboard');
        return null;
      }
      return (
        <RepositoryDetailsPage
          repositoryId={selectedRepoId}
          onBack={() => {
            setSelectedRepoId(null);
            setCurrentView('dashboard');
          }}
        />
      );

    case 'landing':
    default:
      return (
        <LandingPage
          onConnectClick={() => setCurrentView('connect')}
          isAuthenticated={!!user}
          onGoToDashboard={() => setCurrentView('dashboard')}
        />
      );
  }
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <MainAppFlow />
    </QueryClientProvider>
  );
}

import { GithubUser, Repository, Commit, DocumentationHistory, RepositoryCommitsResponse } from '../types';
import { mockGithubUser, mockRepositories, mockRepositoryCommits } from '../mock/github';
import { mockDocumentationHistory } from '../mock/documentation';
import { apiClient, safeApiCall, getBaseApiUrl } from './api';

const delay = (ms: number = 300) => new Promise((resolve) => setTimeout(resolve, ms));

// ─── Token helpers ────────────────────────────────────────────────────────────
const TOKEN_KEY = 'github_access_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

function storeToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem('github_connected', 'true');
  apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
}

function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem('github_connected');
  // Clear stored OAuth identity params
  localStorage.removeItem('oauth_user_id');
  localStorage.removeItem('oauth_github_id');
  localStorage.removeItem('oauth_email');
  delete apiClient.defaults.headers.common['Authorization'];
}

// Restore token from storage on module init (page reload)
(function restoreTokenOnLoad() {
  const token = getStoredToken();
  if (token) {
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }
})();

// ─── Response mappers ─────────────────────────────────────────────────────────

/**
 * Maps any backend user shape → GithubUser.
 * Handles GitHub raw API (snake_case) and backend-normalised formats.
 */
function mapUser(raw: any): GithubUser {
  console.log('[API] Raw user response:', raw);
  return {
    id: String(raw.id ?? raw.github_id ?? raw.user_id ?? raw.login ?? 'unknown'),
    login: raw.login ?? raw.username ?? raw.handle ?? '',
    avatarUrl: raw.avatar_url ?? raw.avatarUrl ?? raw.avatar ?? raw.profile_picture ?? '',
    name: raw.name ?? raw.full_name ?? raw.display_name ?? raw.login ?? raw.username ?? '',
    bio: raw.bio ?? raw.description ?? '',
    htmlUrl: raw.html_url ?? raw.htmlUrl ?? raw.profile_url ?? raw.github_url
      ?? `https://github.com/${raw.login ?? raw.username ?? ''}`,
    company: raw.company ?? undefined,
    location: raw.location ?? undefined,
    repositoriesCount: raw.public_repos ?? raw.repositories_count ?? raw.repositoriesCount ?? raw.repos_count ?? 0,
  };
}

/**
 * Maps any backend repo shape → Repository.
 * Handles GitHub raw API, normalised, and documentation-aware formats.
 */
function mapRepository(raw: any): Repository {
  const coverage: number =
    raw.documentationCoverage ??
    raw.documentation_coverage ??
    raw.doc_coverage ??
    Math.floor(Math.random() * 40 + 40);

  let docStatus: Repository['documentationStatus'] = 'needs_update';
  if (coverage >= 80) docStatus = 'healthy';
  else if (coverage < 30) docStatus = 'missing_docs';

  return {
    id: String(raw.id ?? raw.repo_id ?? raw.repository_id ?? Math.random()),
    name: raw.name ?? raw.repo_name ?? raw.full_name ?? 'unnamed',
    description: raw.description ?? raw.about ?? '',
    language: raw.language ?? raw.primary_language ?? 'Unknown',
    stars: raw.stargazers_count ?? raw.stars ?? raw.star_count ?? 0,
    visibility: raw.private === true || raw.visibility === 'private' ? 'private' : 'public',
    documentationCoverage: coverage,
    documentationStatus: raw.documentationStatus ?? raw.documentation_status ?? raw.doc_status ?? docStatus,
    lastCommit: raw.pushed_at ?? raw.last_commit ?? raw.lastCommit ?? raw.updated_at ?? new Date().toISOString(),
    lastDocumentationUpdate:
      raw.lastDocumentationUpdate ?? raw.last_documentation_update ?? raw.doc_updated_at
      ?? raw.updated_at ?? new Date().toISOString(),
    githubUrl: raw.html_url ?? raw.github_url ?? raw.githubUrl ?? raw.url
      ?? `https://github.com/${raw.full_name ?? raw.name ?? ''}`,
  };
}

function mapCommit(raw: any): Commit {
  // Handle GitHub API format: { sha, commit: { message, author: { name, date } } }
  if (raw.commit) {
    return {
      sha: (raw.sha ?? '').substring(0, 7),
      message: raw.commit.message ?? '',
      author: raw.commit.author?.name ?? raw.author?.login ?? 'Unknown',
      date: raw.commit.author?.date ?? new Date().toISOString(),
    };
  }
  return {
    sha: (raw.sha ?? '').substring(0, 7),
    message: raw.message ?? '',
    author: raw.author ?? 'Unknown',
    date: raw.date ?? raw.committed_at ?? new Date().toISOString(),
  };
}

// ─── /github/me query param builder ──────────────────────────────────────────
/**
 * Returns the best available query param for /github/me.
 * Priority: user_id → github_id → email
 * The backend accepts any one of these to identify the user.
 */
export function getMeParams(): Record<string, string> {
  const userId   = localStorage.getItem('oauth_user_id');
  const githubId = localStorage.getItem('oauth_github_id');
  const email    = localStorage.getItem('oauth_email');

  if (userId)   return { user_id: userId };
  if (githubId) return { github_id: githubId };
  if (email)    return { email };
  return {};
}

// ─── Service class ────────────────────────────────────────────────────────────

export class GithubService {
  /**
   * Fetches /me which returns { user, repositories } (or just user data).
   * Used after backend redirects with ?status=success so session is already set.
   */
  static async getMe(): Promise<{ user: GithubUser; repositories: Repository[] }> {
    const response = await apiClient.get<any>('/github/me');
    const data = response.data;

    console.log('[API] /me response:', data);

    // Handle { user, repositories } shape
    const rawUser = data.user ?? data.github_user ?? data.profile ?? data;
    const rawRepos: any[] =
      data.repositories ?? data.repos ?? data.github_repositories ??
      (Array.isArray(data) ? data : []);

    return {
      user: mapUser(rawUser),
      repositories: rawRepos.map(mapRepository),
    };
  }

  /**
   * Called when the app detects a ?code= param in the URL.
   */
  static async handleOAuthCallback(code: string): Promise<GithubUser> {
    try {
      console.log('[OAuth] Exchanging code for token via backend...');
      const response = await apiClient.post<any>('/auth/github/callback', { code });
      const data = response.data;

      const token: string | undefined =
        data.access_token ?? data.token ?? data.accessToken;

      if (token) {
        storeToken(token);
      } else {
        localStorage.setItem('github_connected', 'true');
      }

      const rawUser = data.user ?? data.github_user ?? null;
      if (rawUser) return mapUser(rawUser);

      return await GithubService.getCurrentUser() ?? mapUser({ login: 'unknown', id: 'unknown' });
    } catch (err) {
      console.error('[OAuth] Code exchange failed:', err);
      throw err;
    }
  }

  /**
   * Performs real OAuth login flow by redirecting to backend.
   */
  static async connect(): Promise<GithubUser> {
    const oauthUrl = `${getBaseApiUrl()}/github/redirect`;
    console.log('[OAuth] Redirecting to:', oauthUrl);
    window.location.href = oauthUrl;
    return new Promise<GithubUser>(() => { });
  }

  static async disconnect(): Promise<void> {
    return safeApiCall(
      async () => {
        await apiClient.post('/auth/logout');
        clearToken();
      },
      async () => {
        await delay(500);
        clearToken();
      },
      'disconnect GitHub account'
    );
  }

  static async isAuthenticated(): Promise<boolean> {
    return safeApiCall(
      async () => {
        const response = await apiClient.get<any>('/auth/status');
        return response.data.authenticated ?? response.data.is_authenticated ?? false;
      },
      async () => {
        await delay(150);
        return localStorage.getItem('github_connected') === 'true';
      },
      'check auth status'
    );
  }

  /**
   * Gets current connected GitHub user from /me endpoint.
   */
  static async getCurrentUser(): Promise<GithubUser | null> {
    return safeApiCall(
      async () => {
        const params = getMeParams();
        console.log('[API] Calling /github/me with params:', params);
        const response = await apiClient.get<any>('/github/me', { params });
        const data = response.data;
        console.log('[API] /github/me (user) response:', data);

        if (!data) return null;

        // Handle { user, ... } or flat user object
        const rawUser = data.user ?? data.github_user ?? data.profile ?? data;
        return mapUser(rawUser);
      },
      async () => {
        await delay(300);
        const authed = localStorage.getItem('github_connected') === 'true';
        if (!authed) return null;
        return mockGithubUser;
      },
      'get current user via /github/me'
    );
  }

  /**
   * Fetches all repositories for the signed-in user.
   */
  static async getRepositories(): Promise<Repository[]> {
    return safeApiCall(
      async () => {
        const params = getMeParams();
        console.log('[API] Calling /repositories with params:', params);
        const response = await apiClient.get<any>('/repositories', { params });
        const data = response.data;
        console.log('[API] /repositories response:', data);

        const rawRepos: any[] = data.repos ?? data.repositories ?? (Array.isArray(data) ? data : []);
        return rawRepos.map(mapRepository);
      },
      async () => {
        await delay(800);
        return mockRepositories;
      },
      'get all repositories via /repositories'
    );
  }

  static async getRepository(id: string): Promise<Repository> {
    return safeApiCall(
      async () => {
        const params = getMeParams();
        const response = await apiClient.get<any>(`/repositories/${id}`, { params });
        const data = response.data;
        const rawRepo = data.repo ?? data;
        return mapRepository(rawRepo);
      },
      async () => {
        await delay(400);
        const repo = mockRepositories.find((r) => r.id === id);
        if (!repo) throw new Error(`Repository with ID ${id} not found.`);
        return repo;
      },
      `get repository details for ${id}`
    );
  }

  static async getRepositoryCommits(id: string, limit: number = 20, refresh: boolean = false): Promise<RepositoryCommitsResponse> {
    return safeApiCall(
      async () => {
        const params: any = { ...getMeParams(), limit };
        if (refresh) params.refresh = 1;

        const response = await apiClient.get<RepositoryCommitsResponse>(`/repositories/${id}/commits`, { params });
        return response.data;
      },
      async () => {
        await delay(500);
        return {
          repo: {},
          commit_count: mockRepositoryCommits[id]?.length || 0,
          commits: (mockRepositoryCommits[id] || []) as any[]
        };
      },
      `get cached commits for repository ${id}`
    );
  }

  static async getRepositoryHistory(id: string): Promise<DocumentationHistory[]> {
    return safeApiCall(
      async () => {
        const response = await apiClient.get<DocumentationHistory[]>(`/repositories/${id}/history`);
        return response.data;
      },
      async () => {
        await delay(600);
        const repo = mockRepositories.find((r) => r.id === id);
        if (!repo) return [];

        const repoKeywords: Record<string, string[]> = {
          repo_01: ['quantum', 'index', 'concurrency', 'health'],
          repo_02: ['auth', 'jsonwebtoken', 'middleware', 'banning', 'vulnerability'],
          repo_03: ['scrolling', 'dark mode', 'render', 'row', 'canvas'],
          repo_04: ['anthropic', 'claude', 'orchestrator', 'providers', 'aurora'],
          repo_05: ['metrics', 'prometheus', 'scraper', 'daemon', 'go'],
          repo_06: ['slash command', 'slate', 'editor', 'cursor', 'list parsing', 'markdown'],
        };

        const keywords = repoKeywords[id] || [];
        return mockDocumentationHistory.filter((hist) => {
          const msgLower = (hist.name || '').toLowerCase();
          const reasonLower = (hist.summary || '').toLowerCase();
          return keywords.some((kw) => msgLower.includes(kw) || reasonLower.includes(kw));
        });
      },
      `get documentation history for repository ${id}`
    );
  }
}

export default GithubService;

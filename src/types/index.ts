export interface GithubUser {
  id: string;
  login: string;
  avatarUrl: string;
  name: string;
  bio: string;
  htmlUrl: string;
  company?: string;
  location?: string;
  repositoriesCount: number;
}

export type DocumentationStatus = 'healthy' | 'needs_update' | 'missing_docs';

export interface Repository {
  id: string;
  name: string;
  description: string;
  language: string;
  stars: number;
  visibility: 'public' | 'private';
  documentationCoverage: number;
  documentationStatus: DocumentationStatus;
  lastCommit: string;
  lastDocumentationUpdate: string;
  githubUrl?: string;
}

export interface Commit {
  sha: string;
  message: string;
  author: string;
  date: string;
}

export interface CachedCommit {
  id: string | number;
  sha: string;
  short_sha: string;
  message: string;
  author_name: string;
  author_email: string;
  committed_at: string;
  html_url: string;
  file_count: number;
  additions: number;
  deletions: number;
  changes: number;
  impacted_doc_types: string[];
  documentation_notes?: string;
}

export interface RepositoryCommitsResponse {
  repo: any;
  commit_count: number;
  commits: CachedCommit[];
}

export interface DocumentationFile {
  id: string;
  name: string;
  status: 'healthy' | 'needs_update' | 'missing';
  updated: string;
  coverage: number;
  content?: string;
}

export interface DocumentationHistory {
  id: string;
  name: string;
  doc_type: string;
  path: string;
  status: string;
  is_stale: boolean;
  git_ref: string;
  source_type: string;
  source_reference: string;
  last_synced_at: string;
  created_at: string;
  updated_at: string;
  summary: string;
  report_type: string;
  generation_mode: string;
}

export interface ReportTotals {
  additions: number;
  deletions: number;
  changed_files: number;
}

export interface GeneratedReport {
  summary: string;
  branch: string;
  commit_count: number;
  impacted_doc_types: string[];
  totals: ReportTotals;
  commits: any[];
  generation_mode: string;
  ai_model: string;
  generation_error?: string;
  content: string;
}

export interface DocumentationReportResponse {
  message: string;
  repo: any; // Using any for now to avoid circular typing issues
  documentation: DocumentationHistory;
  report: GeneratedReport;
}

export interface DocumentationCoverage {
  score: number;
  totalFiles: number;
  coveredFiles: number;
  categories: { name: string; score: number }[];
}

export interface DocumentationScore {
  overall: number;
  readmeScore: number;
  apiDocsScore: number;
  architectureScore: number;
  contributingScore: number;
  environmentScore: number;
}

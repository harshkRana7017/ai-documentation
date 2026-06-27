import { DocumentationFile, DocumentationHistory, DocumentationCoverage, DocumentationScore } from '../types';

export const mockDocumentationFiles: Record<string, DocumentationFile[]> = {
  repo_01: [
    { id: 'file_01_1', name: 'README.md', status: 'healthy', updated: '2026-06-26T14:45:00Z', coverage: 100, content: '# Quantum Query Engine\n\nAn ultra-fast, distributed data caching and query processing engine optimized for multi-cloud deployments.\n\n## Quick Start\n```bash\ncargo install quantum-query-engine\n```' },
    { id: 'file_01_2', name: 'API.md', status: 'healthy', updated: '2026-06-25T11:45:00Z', coverage: 95, content: '# API Specification\n\nThis guide details the network protocols, index lookups, and query caching endpoints.' },
    { id: 'file_01_3', name: 'ARCHITECTURE.md', status: 'healthy', updated: '2026-06-24T17:00:00Z', coverage: 92, content: '# System Architecture\n\nVisual outlines of the memory-mapped storage pipelines, query compilers, and consensus loops.' },
    { id: 'file_01_4', name: 'CONTRIBUTING.md', status: 'healthy', updated: '2026-06-20T09:30:00Z', coverage: 100 },
    { id: 'file_01_5', name: 'CHANGELOG.md', status: 'healthy', updated: '2026-06-26T14:45:00Z', coverage: 90 },
  ],
  repo_02: [
    { id: 'file_02_1', name: 'README.md', status: 'healthy', updated: '2026-06-23T11:20:00Z', coverage: 90 },
    { id: 'file_02_2', name: 'API.md', status: 'needs_update', updated: '2026-06-21T16:00:00Z', coverage: 50, content: '# Nexus Authentication Gateway API\n\n*WARNING*: API changes from commit a5d4e3f "Implement auth rate limiting and IP banning middleware" are not yet fully compiled here.' },
    { id: 'file_02_3', name: 'ARCHITECTURE.md', status: 'healthy', updated: '2026-06-21T16:15:00Z', coverage: 85 },
    { id: 'file_02_4', name: 'CONTRIBUTING.md', status: 'needs_update', updated: '2026-06-18T10:00:00Z', coverage: 40 },
    { id: 'file_02_5', name: 'CHANGELOG.md', status: 'missing', updated: '1970-01-01T00:00:00Z', coverage: 0 },
  ],
  repo_03: [
    { id: 'file_03_1', name: 'README.md', status: 'healthy', updated: '2026-06-26T18:22:00Z', coverage: 95 },
    { id: 'file_03_2', name: 'API.md', status: 'healthy', updated: '2026-06-24T14:10:00Z', coverage: 90 },
    { id: 'file_03_3', name: 'ARCHITECTURE.md', status: 'healthy', updated: '2026-06-24T14:15:00Z', coverage: 80 },
    { id: 'file_03_4', name: 'CONTRIBUTING.md', status: 'healthy', updated: '2026-06-15T09:00:00Z', coverage: 90 },
    { id: 'file_03_5', name: 'CHANGELOG.md', status: 'needs_update', updated: '2026-06-24T14:20:00Z', coverage: 75 },
  ],
  repo_04: [
    { id: 'file_04_1', name: 'README.md', status: 'needs_update', updated: '2026-06-12T10:00:00Z', coverage: 30 },
    { id: 'file_04_2', name: 'API.md', status: 'missing', updated: '1970-01-01T00:00:00Z', coverage: 0 },
    { id: 'file_04_3', name: 'ARCHITECTURE.md', status: 'missing', updated: '1970-01-01T00:00:00Z', coverage: 0 },
    { id: 'file_04_4', name: 'CONTRIBUTING.md', status: 'missing', updated: '1970-01-01T00:00:00Z', coverage: 0 },
    { id: 'file_04_5', name: 'CHANGELOG.md', status: 'missing', updated: '1970-01-01T00:00:00Z', coverage: 0 },
  ],
  repo_05: [
    { id: 'file_05_1', name: 'README.md', status: 'healthy', updated: '2026-06-26T11:15:00Z', coverage: 100 },
    { id: 'file_05_2', name: 'API.md', status: 'healthy', updated: '2026-06-26T11:15:00Z', coverage: 95 },
    { id: 'file_05_3', name: 'ARCHITECTURE.md', status: 'healthy', updated: '2026-06-24T14:40:00Z', coverage: 90 },
    { id: 'file_05_4', name: 'CONTRIBUTING.md', status: 'healthy', updated: '2026-06-10T08:00:00Z', coverage: 85 },
    { id: 'file_05_5', name: 'CHANGELOG.md', status: 'healthy', updated: '2026-06-26T11:15:00Z', coverage: 90 },
  ],
  repo_06: [
    { id: 'file_06_1', name: 'README.md', status: 'healthy', updated: '2026-06-20T14:40:00Z', coverage: 80 },
    { id: 'file_06_2', name: 'API.md', status: 'needs_update', updated: '2026-06-20T14:45:00Z', coverage: 50 },
    { id: 'file_06_3', name: 'ARCHITECTURE.md', status: 'needs_update', updated: '2026-06-20T14:50:00Z', coverage: 40 },
    { id: 'file_06_4', name: 'CONTRIBUTING.md', status: 'healthy', updated: '2026-06-15T11:00:00Z', coverage: 80 },
    { id: 'file_06_5', name: 'CHANGELOG.md', status: 'missing', updated: '1970-01-01T00:00:00Z', coverage: 0 },
  ],
};

export const mockDocumentationScores: Record<string, DocumentationScore> = {
  repo_01: { overall: 94, readmeScore: 100, apiDocsScore: 95, architectureScore: 92, contributingScore: 100, environmentScore: 90 },
  repo_02: { overall: 62, readmeScore: 90, apiDocsScore: 50, architectureScore: 85, contributingScore: 40, environmentScore: 45 },
  repo_03: { overall: 88, readmeScore: 95, apiDocsScore: 90, architectureScore: 80, contributingScore: 90, environmentScore: 85 },
  repo_04: { overall: 15, readmeScore: 30, apiDocsScore: 0, architectureScore: 0, contributingScore: 0, environmentScore: 15 },
  repo_05: { overall: 91, readmeScore: 100, apiDocsScore: 95, architectureScore: 90, contributingScore: 85, environmentScore: 88 },
  repo_06: { overall: 48, readmeScore: 80, apiDocsScore: 50, architectureScore: 40, contributingScore: 80, environmentScore: 30 },
};

export const mockDocumentationCoverages: Record<string, DocumentationCoverage> = {
  repo_01: {
    score: 94,
    totalFiles: 5,
    coveredFiles: 5,
    categories: [
      { name: 'Introduction & Setup', score: 100 },
      { name: 'API Endpoints Reference', score: 95 },
      { name: 'System Architecture Flow', score: 92 },
      { name: 'Contributing Guidelines', score: 100 },
      { name: 'Variables & Settings', score: 90 },
    ],
  },
  repo_02: {
    score: 62,
    totalFiles: 5,
    coveredFiles: 3,
    categories: [
      { name: 'Introduction & Setup', score: 90 },
      { name: 'API Endpoints Reference', score: 50 },
      { name: 'System Architecture Flow', score: 85 },
      { name: 'Contributing Guidelines', score: 40 },
      { name: 'Variables & Settings', score: 45 },
    ],
  },
  repo_03: {
    score: 88,
    totalFiles: 5,
    coveredFiles: 4,
    categories: [
      { name: 'Introduction & Setup', score: 95 },
      { name: 'API Endpoints Reference', score: 90 },
      { name: 'System Architecture Flow', score: 80 },
      { name: 'Contributing Guidelines', score: 90 },
      { name: 'Variables & Settings', score: 85 },
    ],
  },
  repo_04: {
    score: 15,
    totalFiles: 5,
    coveredFiles: 1,
    categories: [
      { name: 'Introduction & Setup', score: 30 },
      { name: 'API Endpoints Reference', score: 0 },
      { name: 'System Architecture Flow', score: 0 },
      { name: 'Contributing Guidelines', score: 0 },
      { name: 'Variables & Settings', score: 15 },
    ],
  },
  repo_05: {
    score: 91,
    totalFiles: 5,
    coveredFiles: 5,
    categories: [
      { name: 'Introduction & Setup', score: 100 },
      { name: 'API Endpoints Reference', score: 95 },
      { name: 'System Architecture Flow', score: 90 },
      { name: 'Contributing Guidelines', score: 85 },
      { name: 'Variables & Settings', score: 88 },
    ],
  },
  repo_06: {
    score: 48,
    totalFiles: 5,
    coveredFiles: 2,
    categories: [
      { name: 'Introduction & Setup', score: 80 },
      { name: 'API Endpoints Reference', score: 50 },
      { name: 'System Architecture Flow', score: 40 },
      { name: 'Contributing Guidelines', score: 80 },
      { name: 'Variables & Settings', score: 30 },
    ],
  },
};

export const mockDocumentationHistory: DocumentationHistory[] = [
  {
    id: 'hist_01',
    name: 'Optimize index lookups',
    doc_type: 'markdown',
    path: '/',
    status: 'healthy',
    is_stale: false,
    git_ref: 'main',
    source_type: 'commit',
    source_reference: '8c9f22d',
    last_synced_at: '2026-06-26T14:45:00Z',
    created_at: '2026-06-26T14:45:00Z',
    updated_at: '2026-06-26T14:45:00Z',
    summary: 'Detected optimized algorithm for multi-cloud indexing structures in `quantum_index.rs`.',
    report_type: 'standard',
    generation_mode: 'standard',
  },
  {
    id: 'hist_02',
    name: 'Fallback Report',
    doc_type: 'markdown',
    path: '/',
    status: 'needs_update',
    is_stale: true,
    git_ref: 'main',
    source_type: 'manual',
    source_reference: 'manual',
    last_synced_at: '2026-06-25T11:45:00Z',
    created_at: '2026-06-25T11:45:00Z',
    updated_at: '2026-06-25T11:45:00Z',
    summary: 'Generated a fallback report due to API limits.',
    report_type: 'fallback',
    generation_mode: 'fallback',
  }
];

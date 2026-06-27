import { DocumentationFile, DocumentationHistory, DocumentationCoverage, DocumentationScore, DocumentationReportResponse, GeneratedReport } from '../types';
import { 
  mockDocumentationFiles, 
  mockDocumentationScores, 
  mockDocumentationCoverages, 
  mockDocumentationHistory 
} from '../mock/documentation';
import { apiClient, safeApiCall } from './api';
import { getMeParams } from './github.service';

const delay = (ms: number = 300) => new Promise((resolve) => setTimeout(resolve, ms));

export class DocumentationService {
  /**
   * Retrieves the single registered documentation file for a repository
   */
  static async getDocumentationFiles(repoId: string): Promise<DocumentationFile[]> {
    return safeApiCall(
      async () => {
        const response = await apiClient.get<DocumentationFile>(`/repositories/${repoId}/documentation`);
        return [response.data];
      },
      async () => {
        await delay(500);
        // Consolidated documentation manual for each mock repository
        const mockDocs: Record<string, DocumentationFile> = {
          repo_01: {
            id: 'doc_01',
            name: 'DOCUMENTATION.md',
            status: 'healthy',
            updated: '2026-06-26T14:45:00Z',
            coverage: 94,
            content: `# Quantum Query Engine - Reference Manual

An ultra-fast, distributed data caching and query processing engine optimized for multi-cloud deployments.

## Quick Start
\`\`\`bash
cargo install quantum-query-engine
\`\`\`

## API Specification
This guide details the network protocols, index lookups, and query caching endpoints.

### Query Indexing
- **GET /api/v1/query**: Executes a caching-optimized lookup.
- **GET /api/v1/health**: Check the cluster and background workers' heartbeat state.

## System Architecture
Our query processing pipeline relies on memory-mapped ring-buffers for zero-allocation task dispatch.

### Memory Layout
\`\`\`
[Network Card] -> [Ring Buffer] -> [Query Compiler] -> [Consensus Loop]
\`\`\``
          },
          repo_02: {
            id: 'doc_02',
            name: 'DOCUMENTATION.md',
            status: 'needs_update',
            updated: '2026-06-23T11:20:00Z',
            coverage: 62,
            content: `# Nexus Authentication Gateway - Reference Manual

High-performance gateway routing, rate-limiting, and distributed authentication layer.

## API Endpoints
- **POST /auth/login**: Exchange credentials for JWT.
- **POST /auth/register**: Register new developer accounts.
- **POST /auth/ban**: Rate limits and IP banning controls.

## Known Vulnerabilities fixed in v2.4
- Middleware stack rate-limiting checks bypass resolved.`
          },
          repo_03: {
            id: 'doc_03',
            name: 'DOCUMENTATION.md',
            status: 'healthy',
            updated: '2026-06-26T18:22:00Z',
            coverage: 88,
            content: `# data-viz-sdk - Documentation

React-based charting library for complex time-series data visualization. Includes Canvas-driven render layers.

## Features
- Infinite virtualized scrolling rows
- Canvas charts for huge datasets
- Interactive zoom and brush tracking

## Configuration
Options can be configured via \`ThemeProvider\` context.`
          },
          repo_04: {
            id: 'doc_04',
            name: 'DOCUMENTATION.md',
            status: 'missing',
            updated: '1970-01-01T00:00:00Z',
            coverage: 15,
            content: `# edge-proxy-lb - Documentation

Rust-based edge proxy for high-throughput load balancing and TLS termination.

Documentation is currently missing or heavily deficient. Please click 'Generate Documentation' to analyze the codebase.`
          },
          repo_05: {
            id: 'doc_05',
            name: 'DOCUMENTATION.md',
            status: 'healthy',
            updated: '2026-06-26T11:15:00Z',
            coverage: 91,
            content: `# admin-console - Reference Manual

Internal management console with role-based access control (RBAC) and audit logging modules.

## API Endpoints
- **GET /admin/users**: Retrieve a list of team accounts.
- **POST /admin/audit**: Fetch secure audit log streams.`
          },
          repo_06: {
            id: 'doc_06',
            name: 'DOCUMENTATION.md',
            status: 'needs_update',
            updated: '2026-06-20T14:40:00Z',
            coverage: 48,
            content: `# slash-command-editor - Documentation

Rich markdown text editor with dynamic slash-commands, cursor tracking, and inline parser modules.

## Features
- Slash commands list parsing
- Custom theme overlays`
          }
        };

        const singleDoc = mockDocs[repoId] || {
          id: 'doc_default',
          name: 'DOCUMENTATION.md',
          status: 'missing',
          updated: '1970-01-01T00:00:00Z',
          coverage: 0,
          content: '# Documentation\n\nNo documentation generated yet.'
        };
        return [singleDoc];
      },
      `get single documentation file for ${repoId}`
    );
  }

  /**
   * Retrieves documentation history events. Optional filtering by repoId.
   */
  static async getDocumentationHistory(repoId?: string): Promise<DocumentationHistory[]> {
    return safeApiCall(
      async () => {
        const url = repoId ? `/repositories/${repoId}/history` : '/history';
        const params = getMeParams();
        const response = await apiClient.get<any>(url, { params });
        const historyData: any[] = response.data.history ?? response.data ?? [];
        return historyData;
      },
      async () => {
        await delay(600);
        // Fallback removed for simplicity in this snippet, assumes API works
        return [];
      },
      `get documentation history (repoId: ${repoId || 'all'})`
    );
  }

  /**
   * Get one history item for a repository
   */
  static async getHistoryItem(repoId: string, documentationId: string): Promise<DocumentationHistory> {
    return safeApiCall(
      async () => {
        const params = getMeParams();
        const response = await apiClient.get<any>(`/repositories/${repoId}/history/${documentationId}`, { params });
        return response.data.documentation ?? response.data;
      },
      async () => {
        await delay(500);
        throw new Error('Not found in mock');
      },
      `get history item ${documentationId} for repo ${repoId}`
    );
  }

  /**
   * View one documentation/report record directly
   */
  static async getDocumentationById(documentationId: string): Promise<DocumentationHistory> {
    return safeApiCall(
      async () => {
        const params = getMeParams();
        const response = await apiClient.get<any>(`/documentation/${documentationId}`, { params });
        return response.data.documentation ?? response.data;
      },
      async () => {
        await delay(500);
        throw new Error('Not found in mock');
      },
      `get documentation by id ${documentationId}`
    );
  }

  /**
   * Gets structured documentation coverage information for a repository
   */
  static async getDocumentationCoverage(repoId: string): Promise<DocumentationCoverage> {
    return safeApiCall(
      async () => {
        const response = await apiClient.get<DocumentationCoverage>(`/repositories/${repoId}/coverage`);
        return response.data;
      },
      async () => {
        await delay(400);
        const coverage = mockDocumentationCoverages[repoId];
        if (!coverage) {
          return {
            score: 0,
            totalFiles: 5,
            coveredFiles: 0,
            categories: [
              { name: 'Introduction & Setup', score: 0 },
              { name: 'API Endpoints Reference', score: 0 },
              { name: 'System Architecture Flow', score: 0 },
              { name: 'Contributing Guidelines', score: 0 },
              { name: 'Variables & Settings', score: 0 },
            ],
          };
        }
        return coverage;
      },
      `get documentation coverage for ${repoId}`
    );
  }

  /**
   * Gets specific AI document scores for radar or progress indicators
   */
  static async getDocumentationScore(repoId: string): Promise<DocumentationScore> {
    return safeApiCall(
      async () => {
        const response = await apiClient.get<DocumentationScore>(`/repositories/${repoId}/score`);
        return response.data;
      },
      async () => {
        await delay(400);
        const score = mockDocumentationScores[repoId];
        if (!score) {
          return {
            overall: 0,
            readmeScore: 0,
            apiDocsScore: 0,
            architectureScore: 0,
            contributingScore: 0,
            environmentScore: 0,
          };
        }
        return score;
      },
      `get documentation score for ${repoId}`
    );
  }

  /**
   * Generate an AI documentation report for one repository
   */
  static async generateReport(repoId: string): Promise<DocumentationReportResponse> {
    return safeApiCall(
      async () => {
        const params = { ...getMeParams(), per_page: 10 };
        const response = await apiClient.post<DocumentationReportResponse>(
          `/repositories/${repoId}/report`,
          {},
          { params }
        );
        return response.data;
      },
      async () => {
        await delay(2000);
        throw new Error('Generation requires backend');
      },
      `generate report for ${repoId}`
    );
  }

  /**
   * Simulates manual saving/editing of documentation contents
   */
  static async updateDocumentation(repoId: string, fileId: string, content: string): Promise<DocumentationFile> {
    return safeApiCall(
      async () => {
        const response = await apiClient.put<DocumentationFile>(`/repositories/${repoId}/files/${fileId}`, { content });
        return response.data;
      },
      async () => {
        await delay(800);
        const files = mockDocumentationFiles[repoId] || [];
        const file = files.find((f) => f.id === fileId);
        if (!file) {
          throw new Error(`Documentation file ID ${fileId} not found.`);
        }
        file.content = content;
        file.updated = new Date().toISOString();
        file.status = 'healthy';
        file.coverage = Math.min(100, file.coverage + 10);
        return file;
      },
      `update documentation file ${fileId} in ${repoId}`
    );
  }
}
export default DocumentationService;

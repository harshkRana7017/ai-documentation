import React from 'react';
import { X, AlertTriangle, FileText, CheckCircle, Clock } from 'lucide-react';
import { useDocumentationItem } from '../hooks/useDocumentation';
import { GeneratedReport, DocumentationHistory } from '../types';
import LoadingSkeleton from './LoadingSkeleton';

interface ReportDetailModalProps {
  repositoryId: string;
  documentationId?: string; // If viewing history
  generatedReport?: GeneratedReport | null; // If just generated
  historyMeta?: DocumentationHistory | null;
  onClose: () => void;
}

export default function ReportDetailModal({
  repositoryId,
  documentationId,
  generatedReport,
  historyMeta,
  onClose
}: ReportDetailModalProps) {
  const { documentationItem, isLoading, error } = useDocumentationItem(
    !generatedReport ? repositoryId : undefined,
    !generatedReport ? documentationId : undefined
  );

  const reportData = generatedReport || (documentationItem as any);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 font-sans">
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
      <div className="relative w-full max-w-4xl bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 border-b border-zinc-900 bg-[#0c0c0c] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                Application Documentation
                {reportData?.generation_mode === 'fallback' && (
                  <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-500 border border-amber-500/20">
                    Fallback Mode
                  </span>
                )}
                {historyMeta?.status === 'current' ? (
                  <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                    Current
                  </span>
                ) : historyMeta?.status === 'stale' || historyMeta?.is_stale ? (
                  <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-red-500/10 text-red-500 border border-red-500/20">
                    Stale
                  </span>
                ) : null}
              </h2>
              <p className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider mt-0.5">
                {reportData?.branch ? `Branch: ${reportData.branch}` : 'Branch: main'} • Model: {reportData?.ai_model || 'GPT-4o'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-zinc-500 hover:text-white hover:bg-zinc-900 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-zinc-950">
          {isLoading ? (
            <LoadingSkeleton variant="detail" />
          ) : error ? (
            <div className="p-6 text-center border border-red-500/20 rounded-xl bg-red-500/5 text-red-400 text-sm">
              Failed to load report details.
            </div>
          ) : !reportData ? (
            <div className="p-6 text-center text-zinc-500 text-sm">
              No report data found.
            </div>
          ) : (
            <>
              {reportData.generation_error && (
                <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-amber-500 uppercase tracking-wider mb-1">Generation Warning</h4>
                    <p className="text-sm text-amber-400/80 leading-relaxed">{reportData.generation_error}</p>
                  </div>
                </div>
              )}

              {/* Markdown Content Preview */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Documentation Content</h4>
                <div className="p-5 bg-[#0c0c0c] border border-zinc-900 rounded-xl font-sans leading-relaxed text-sm text-zinc-300 whitespace-pre-wrap">
                  {reportData.content ? (
                    <div className="space-y-4">
                      {reportData.content.split('\n').map((line, idx) => {
                        if (line.startsWith('# ')) return <h1 key={idx} className="text-lg font-bold text-white tracking-tight border-b border-zinc-900 pb-1.5">{line.substring(2)}</h1>;
                        if (line.startsWith('## ')) return <h2 key={idx} className="text-sm font-bold text-zinc-100 tracking-tight mt-4">{line.substring(3)}</h2>;
                        if (line.startsWith('### ')) return <h3 key={idx} className="text-xs font-bold text-zinc-200 uppercase tracking-wider mt-3">{line.substring(4)}</h3>;
                        if (line.startsWith('```')) {
                          if (line === '```' || line.startsWith('```bash') || line.startsWith('```js') || line.startsWith('```rust')) return null;
                        }
                        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={idx} className="text-xs text-zinc-300 list-disc pl-1 ml-4">{line.substring(2)}</li>;
                        return <p key={idx} className="text-xs text-zinc-400 font-medium">{line}</p>;
                      })}
                    </div>
                  ) : (
                    <span className="text-zinc-600">No documentation content available.</span>
                  )}
                </div>
              </div>

              {/* Impact Cards - Recent Changes */}
              {reportData.totals && (
                <div className="pt-6 border-t border-zinc-900">
                  <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider mb-4">Recent Changes Context</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-4 bg-[#0c0c0c] border border-zinc-900 rounded-xl">
                      <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">Commits Analyzed</span>
                      <h3 className="text-2xl font-extrabold text-white mt-1">{reportData.commit_count || 0}</h3>
                    </div>
                    <div className="p-4 bg-[#0c0c0c] border border-zinc-900 rounded-xl">
                      <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">Files Changed</span>
                      <h3 className="text-2xl font-extrabold text-blue-400 mt-1">{reportData.totals.changed_files || 0}</h3>
                    </div>
                    <div className="p-4 bg-[#0c0c0c] border border-zinc-900 rounded-xl">
                      <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">Additions</span>
                      <h3 className="text-2xl font-extrabold text-emerald-400 mt-1">+{reportData.totals.additions || 0}</h3>
                    </div>
                    <div className="p-4 bg-[#0c0c0c] border border-zinc-900 rounded-xl">
                      <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">Deletions</span>
                      <h3 className="text-2xl font-extrabold text-red-400 mt-1">-{reportData.totals.deletions || 0}</h3>
                    </div>
                  </div>

                  {reportData.impacted_doc_types && reportData.impacted_doc_types.length > 0 && (
                    <div className="mt-4">
                      <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-2">Impacted Subsystems</span>
                      <div className="flex flex-wrap gap-2">
                        {reportData.impacted_doc_types.map((type: string, i: number) => (
                          <span key={i} className="px-2 py-1 bg-zinc-900/50 border border-zinc-800 text-zinc-300 text-[10px] font-semibold rounded uppercase">
                            {type}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {reportData.commits && reportData.commits.length > 0 && (
                    <div className="mt-6">
                      <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-2">Included Commits</span>
                      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                        {reportData.commits.map((commit: any, i: number) => (
                          <div key={i} className="p-3 bg-[#0c0c0c] border border-zinc-900 rounded-lg space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="font-mono text-[10px] text-emerald-400 font-semibold">{commit.sha || 'commit'}</span>
                              <span className="text-[10px] text-zinc-500">{commit.author || 'Unknown Author'}</span>
                            </div>
                            <p className="text-xs text-zinc-300 font-medium line-clamp-1">{commit.message}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

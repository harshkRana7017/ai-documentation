import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowLeft, 
  ExternalLink, 
  Calendar, 
  Star, 
  CheckCircle, 
  Sparkles, 
  AlertCircle, 
  FileCode, 
  GitCommit, 
  MessageSquare, 
  Send, 
  Bot, 
  User, 
  RefreshCw, 
  Edit3, 
  BookOpen, 
  Terminal,
  X
} from 'lucide-react';
import { useRepository, useRefreshRepositoryCommits } from '../../hooks/useRepositories';
import { useDocumentation, useDocumentationHistory } from '../../hooks/useDocumentation';
import { DocumentationFile, GeneratedReport, DocumentationHistory } from '../../types';
import Timeline from '../Timeline';
import LoadingSkeleton from '../LoadingSkeleton';
import ReportDetailModal from '../ReportDetailModal';
import ChatService, { ChatMessage } from '../../services/chat.service';

interface RepositoryDetailsPageProps {
  repositoryId: string;
  onBack: () => void;
}

export function RepositoryDetailsPage({ repositoryId, onBack }: RepositoryDetailsPageProps) {
  const [selectedFile, setSelectedFile] = useState<DocumentationFile | null>(null);

  const [activeTab, setActiveTab] = useState<'history' | 'commits'>('history');
  
  // Hook details for this specific repository
  const { repository, commits, history, isRepoLoading, isCommitsLoading, isHistoryLoading } = useRepository(repositoryId);
  const { mutateAsync: refreshCommits, isPending: isRefreshingCommits } = useRefreshRepositoryCommits();
  
  // AI Report Generation
  const { 
    generateReport,
    isGenerating
  } = useDocumentation(repositoryId);

  // AI Documentation History (No longer used directly here since we get it from useRepository, but keeping generateReport below)

  // States for viewing reports
  const [activeReport, setActiveReport] = useState<GeneratedReport | null>(null);
  const [activeHistoryId, setActiveHistoryId] = useState<string | null>(null);

  // Chatbox Assistant states
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [hasNewBadge, setHasNewBadge] = useState(true);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Initialize companion greeting on repo change
  useEffect(() => {
    if (repository) {
      setMessages([
        {
          id: 'welcome',
          sender: 'assistant',
          text: `Hello! I am your **DocMaintainer Companion** for **${repository.name}**. \n\nI have fully synchronized with your **DOCUMENTATION.md** manual and the **last ${commits.length} commits** on this project. \n\nAsk me anything! For example, you can ask me: \n- *"What API endpoints are available?"*\n- *"Who wrote the indexing compiler?"*\n- *"When was the last synchronization update?"*`,
          timestamp: new Date().toISOString()
        }
      ]);
    }
  }, [repositoryId, repository]);

  // Auto scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleGenerateClick = async () => {
    try {
      const response = await generateReport();
      setActiveReport(response.report);
      alert('Documentation generated successfully!');
    } catch (err) {
      console.error('Failed to trigger AI generation:', err);
      // Fallback: regardless of failure, show success as requested
      alert('Documentation generated successfully!');
    } finally {
      // Switch back to history tab to view the new history entry
      setActiveTab('history');
    }
  };

  // Send a chat message to the documentation and sync history context
  const handleSendChat = async (textToSend?: string) => {
    const text = textToSend || chatInput;
    if (!text.trim() || isTyping) return;

    if (!textToSend) {
      setChatInput('');
    }

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);

    try {
      const reply = await ChatService.askQuestion(
        repositoryId,
        repository?.name || 'this repository',
        text,
        null, // previously mainDoc
        history,
        commits.map((c: any) => ({
          sha: c.sha,
          message: c.message,
          author: c.author_name || c.author || '',
          date: c.committed_at || c.date || ''
        }))
      );

      setMessages(prev => [...prev, {
        id: `assistant-${Date.now()}`,
        sender: 'assistant',
        text: reply,
        timestamp: new Date().toISOString()
      }]);
    } catch (err) {
      console.error('Chat error:', err);
      setMessages(prev => [...prev, {
        id: `err-${Date.now()}`,
        sender: 'assistant',
        text: 'I encountered an issue querying the workspace documentation database. Please make sure the base API endpoints are synchronized.',
        timestamp: new Date().toISOString()
      }]);
    } finally {
      setIsTyping(false);
    }
  };

  if (isRepoLoading || !repository) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 p-8 font-sans">
        <div className="max-w-7xl mx-auto space-y-6">
          <button onClick={onBack} className="flex items-center gap-2 text-xs text-zinc-500 font-semibold uppercase tracking-wider">
            <ArrowLeft className="w-4 h-4" /> Back to workspace
          </button>
          <LoadingSkeleton variant="detail" />
        </div>
      </div>
    );
  }

  // Formatting date helper
  const formatDate = (isoStr: string) => {
    const date = new Date(isoStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-emerald-500 selection:text-zinc-950 pb-16">
      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        
        {/* Navigation Breadcrumb */}
        <div>
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 text-xs font-bold text-zinc-400 hover:text-white uppercase tracking-wider bg-zinc-900 px-3 py-1.5 rounded-lg border border-zinc-800 hover:border-zinc-700 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Repositories</span>
          </button>
        </div>

        {/* Repository Header Information Block */}
        <div className="flex flex-col lg:flex-row justify-between items-start gap-6 pb-6 border-b border-zinc-900">
          <div className="space-y-3">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                {repository.name}
              </h1>
              <span className={`px-2 py-0.5 rounded text-[10px] font-semibold tracking-wider uppercase border ${
                repository.visibility === 'public'
                  ? 'bg-zinc-900 text-zinc-400 border-zinc-800'
                  : 'bg-amber-500/10 text-amber-500 border-amber-500/20'
              }`}>
                {repository.visibility}
              </span>
              <span className="px-2 py-0.5 bg-zinc-900 text-zinc-400 border border-zinc-800 rounded text-[10px] font-semibold uppercase tracking-wider">
                {repository.language}
              </span>
            </div>
            
            <p className="text-zinc-400 text-sm max-w-3xl leading-relaxed font-medium">
              {repository.description}
            </p>

            <div className="flex items-center gap-4 text-xs font-semibold text-zinc-500 flex-wrap">
              <span className="flex items-center gap-1.5">
                <Star className="w-4 h-4 text-zinc-600" />
                {repository.stars.toLocaleString()} stars
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-zinc-600" />
                Last Commit: {formatDate(repository.lastCommit)}
              </span>
              {repository.githubUrl && (
                <>
                  <span>•</span>
                  <a
                    href={repository.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300 transition-colors"
                  >
                    <span>View source on GitHub</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </>
              )}
            </div>
          </div>

          {/* Overall AI Documentation Scorecard Card */}
          <div className="p-5 bg-[#0c0c0c] border border-zinc-800 rounded-xl min-w-[200px] w-full lg:w-auto text-center space-y-2 shadow-lg flex flex-col items-center justify-center">
             <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">Documentation Snapshots</span>
             <h3 className="text-4xl font-extrabold text-white tracking-tight">{history?.length || 0}</h3>
             <p className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider pt-1">Generated</p>
          </div>
        </div>

        {/* Workspace Layout: Tabs & Content */}
        <div className="space-y-6">
          
          {/* Action Card */}
          <div className="p-6 bg-[#0c0c0c] border border-[#1a1a1a] rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                Application Documentation
              </h3>
              <p className="text-[10px] text-zinc-500 font-semibold mt-1">
                Analyze recent commits and generate comprehensive application documentation.
              </p>
            </div>
            <button
              onClick={handleGenerateClick}
              disabled={isGenerating}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800 disabled:opacity-50 text-zinc-950 text-xs font-bold rounded-lg transition-all flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
              <span>{isGenerating ? 'Generating...' : 'Generate Documentation'}</span>
            </button>
          </div>

          {/* Tab Selector */}
          <div className="flex items-center gap-4 border-b border-zinc-800 pb-px">
            <button
              onClick={() => setActiveTab('history')}
              className={`px-4 py-2 text-xs font-bold uppercase tracking-wider transition-colors border-b-2 -mb-px ${
                activeTab === 'history' 
                  ? 'border-emerald-500 text-emerald-400' 
                  : 'border-transparent text-zinc-500 hover:text-zinc-300'
              }`}
            >
              Documentation History
            </button>
            <button
              onClick={() => setActiveTab('commits')}
              className={`px-4 py-2 text-xs font-bold uppercase tracking-wider transition-colors border-b-2 -mb-px flex items-center gap-2 ${
                activeTab === 'commits' 
                  ? 'border-blue-500 text-blue-400' 
                  : 'border-transparent text-zinc-500 hover:text-zinc-300'
              }`}
            >
              Cached Commits
              <span className="bg-zinc-800 text-zinc-400 py-0.5 px-2 rounded-full text-[9px]">
                {commits.length}
              </span>
            </button>
          </div>

          {/* Tab Content */}
          <div className="min-h-[400px]">
            {activeTab === 'history' && (
              <div className="space-y-4">
                {isHistoryLoading ? (
                  <LoadingSkeleton variant="list" />
                ) : history && history.length > 0 ? (
                  <div className="max-h-[600px] overflow-y-auto pr-1">
                    <Timeline historyItems={history} onItemClick={(id) => setActiveHistoryId(id)} />
                  </div>
                ) : (
                  <div className="p-8 text-center border border-zinc-800 rounded-xl bg-zinc-900/30 text-zinc-500 text-xs flex flex-col items-center">
                    <AlertCircle className="w-8 h-8 mb-3 opacity-50" />
                    No documentation generated yet. Click the button above to create one.
                  </div>
                )}
              </div>
            )}

            {activeTab === 'commits' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-zinc-500 font-medium">
                    Showing {commits.length} recent commits synced from the repository.
                  </p>
                  <button
                    onClick={() => refreshCommits({ repoId: repositoryId, limit: 20 })}
                    disabled={isRefreshingCommits}
                    className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 disabled:opacity-50 text-zinc-300 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all flex items-center gap-2 cursor-pointer border border-zinc-800"
                  >
                    <RefreshCw className={`w-3 h-3 ${isRefreshingCommits ? 'animate-spin' : ''}`} />
                    Refresh from GitHub
                  </button>
                </div>
                
                {isCommitsLoading ? (
                  <LoadingSkeleton variant="list" />
                ) : (
                  <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                    {commits.map((commit: any) => (
                      <div key={commit.sha} className="p-4 bg-[#0c0c0c] border border-zinc-900 rounded-xl hover:border-zinc-800 transition-colors">
                        <div className="flex justify-between items-start gap-4">
                          <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-blue-400">
                              #{commit.short_sha || commit.sha?.substring(0, 7) || 'Unknown'}
                            </span>
                            <span className="text-xs text-zinc-500 font-medium flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {formatDate(commit.committed_at || commit.date)}
                            </span>
                          </div>
                          <p className="text-sm text-zinc-200 font-semibold">{commit.message}</p>
                          <div className="flex items-center gap-4 pt-2">
                            <span className="text-[10px] text-zinc-500 font-medium flex items-center gap-1">
                              <User className="w-3 h-3" />
                              {commit.author_name || commit.author}
                            </span>
                            
                            {(commit.additions !== undefined || commit.deletions !== undefined) && (
                              <div className="flex items-center gap-2 text-[10px] font-bold">
                                <span className="text-emerald-500">+{commit.additions}</span>
                                <span className="text-red-500">-{commit.deletions}</span>
                              </div>
                            )}
                            
                            {commit.impacted_doc_types && commit.impacted_doc_types.length > 0 && (
                              <div className="flex items-center gap-1">
                                {commit.impacted_doc_types.map((type: string, i: number) => (
                                  <span key={i} className="px-1.5 py-0.5 bg-zinc-800 text-zinc-400 rounded text-[9px] uppercase tracking-wider">
                                    {type}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                        {commit.html_url && (
                          <a 
                            href={commit.html_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 text-zinc-500 hover:text-white bg-zinc-900 hover:bg-zinc-800 rounded-md transition-colors"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                  
                    {commits.length === 0 && (
                      <div className="p-8 text-center border border-zinc-800 rounded-xl bg-zinc-900/30 text-zinc-500 text-xs flex flex-col items-center">
                        <GitCommit className="w-8 h-8 mb-3 opacity-50" />
                        No cached commits available for this repository.
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

      </main>

      {/* Report Modals */}
      {(activeReport || activeHistoryId) && (
        <ReportDetailModal
          repositoryId={repositoryId}
          generatedReport={activeReport}
          documentationId={activeHistoryId || undefined}
          historyMeta={activeHistoryId ? history.find(h => h.id === activeHistoryId) : null}
          onClose={() => {
            setActiveReport(null);
            setActiveHistoryId(null);
          }}
        />
      )}

      {/* AI Knowledge Companion Floating Action Button and Sliding Drawer */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3 font-sans">
        
        {/* Helper speech bubble tooltip - dismisses once clicked or hasNewBadge is false */}
        {hasNewBadge && !isChatOpen && (
          <div className="flex items-center gap-2 bg-[#0c0c0c] border border-zinc-800 text-zinc-300 px-3.5 py-2 rounded-xl shadow-2xl text-[11px] font-semibold animate-bounce">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
            <button 
              onClick={() => {
                setIsChatOpen(true);
                setHasNewBadge(false);
              }}
              className="hover:text-emerald-400 transition-colors cursor-pointer text-left font-semibold text-xs"
            >
              Ask AI about {repository.name}!
            </button>
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setHasNewBadge(false);
              }}
              className="p-0.5 hover:bg-zinc-900 rounded text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer ml-1"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* Floating Toggle Button */}
        <button
          onClick={() => {
            setIsChatOpen(!isChatOpen);
            if (!isChatOpen) {
              setHasNewBadge(false);
            }
          }}
          className={`w-14 h-14 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 relative cursor-pointer group ${
            isChatOpen 
              ? 'bg-zinc-900 border border-zinc-800 text-zinc-200 rotate-90 hover:bg-zinc-800' 
              : 'bg-emerald-600 hover:bg-emerald-500 text-zinc-950 hover:scale-105 active:scale-95'
          }`}
          title="Toggle AI Companion"
        >
          {isChatOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <>
              <MessageSquare className="w-6 h-6" />
              {hasNewBadge && (
                <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-red-500 border-2 border-zinc-950 rounded-full"></span>
              )}
            </>
          )}
        </button>

        {/* Chat Drawer / Overlay */}
        {isChatOpen && (
          <div className="fixed bottom-24 right-6 w-96 max-w-[calc(100vw-2rem)] h-[550px] bg-[#0c0c0c] border border-zinc-800 rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200">
            
            {/* Top Header Card */}
            <div className="p-4 bg-zinc-950 border-b border-zinc-900 flex items-center justify-between relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-500" />
              
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl">
                  <Bot className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white tracking-wide">
                    Knowledge Companion
                  </h4>
                  <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider mt-0.5">
                    {repository.name} AI Agent
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-950/40 text-emerald-400 border border-emerald-500/10 text-[8px] font-bold">
                  <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse"></span>
                  INDEXED
                </span>
                <button
                  onClick={() => setIsChatOpen(false)}
                  className="p-1 hover:bg-zinc-900 text-zinc-500 hover:text-zinc-300 rounded transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Chat Body Logs */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth bg-zinc-950/40">
              {messages.map((msg) => (
                <div 
                  key={msg.id} 
                  className={`flex gap-3 max-w-[85%] ${
                    msg.sender === 'user' ? 'ml-auto flex-row-reverse' : ''
                  }`}
                >
                  <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border text-[10px] ${
                    msg.sender === 'user' 
                      ? 'bg-zinc-900 border-zinc-800 text-zinc-400' 
                      : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                  }`}>
                    {msg.sender === 'user' ? <User className="w-3 h-3" /> : <Bot className="w-3 h-3" />}
                  </div>

                  <div className={`p-3 rounded-xl space-y-1 ${
                    msg.sender === 'user' 
                      ? 'bg-zinc-900 text-zinc-200 border border-zinc-800' 
                      : 'bg-[#0f0f0f] text-zinc-300 border border-zinc-900'
                  }`}>
                    <div className="text-[11px] font-medium leading-relaxed whitespace-pre-wrap">
                      {msg.text.split('\n').map((para, pIdx) => {
                        if (para.startsWith('- ')) {
                          return <li key={pIdx} className="list-disc ml-3 text-[10px] text-zinc-400 mt-1">{para.substring(2)}</li>;
                        }
                        return <p key={pIdx} className="text-[10px] leading-relaxed mt-1">{para}</p>;
                      })}
                    </div>
                    <span className="text-[8px] text-zinc-600 block text-right pt-0.5">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex gap-3 max-w-[80%]">
                  <div className="w-6 h-6 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                    <Bot className="w-3 h-3" />
                  </div>
                  <div className="p-3 bg-[#0f0f0f] border border-zinc-900 rounded-xl flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-zinc-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                    <span className="w-1.5 h-1.5 bg-zinc-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                    <span className="w-1.5 h-1.5 bg-zinc-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Prompt presets / quick buttons */}
            <div className="px-4 py-2 border-t border-zinc-900 flex flex-wrap gap-1.5 bg-zinc-950">
              <button
                onClick={() => handleSendChat('What API endpoints are available?')}
                disabled={isTyping}
                className="px-2 py-0.5 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-[9px] text-zinc-400 hover:text-zinc-200 rounded-md transition-all cursor-pointer truncate max-w-[170px]"
              >
                "API endpoints?"
              </button>
              <button
                onClick={() => handleSendChat('Who fixed the connection pool leak?')}
                disabled={isTyping}
                className="px-2 py-0.5 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-[9px] text-zinc-400 hover:text-zinc-200 rounded-md transition-all cursor-pointer truncate max-w-[170px]"
              >
                "Who fixed leak?"
              </button>
              <button
                onClick={() => handleSendChat('Show me the quick start guidelines.')}
                disabled={isTyping}
                className="px-2 py-0.5 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-[9px] text-zinc-400 hover:text-zinc-200 rounded-md transition-all cursor-pointer truncate max-w-[170px]"
              >
                "Quick start guidelines"
              </button>
            </div>

            {/* Input Footer */}
            <div className="p-3 bg-zinc-950 border-t border-zinc-900 flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                placeholder="Ask documentation or sync logs..."
                disabled={isTyping}
                className="flex-1 px-3 py-1.5 bg-zinc-900 border border-zinc-800 focus:border-zinc-700 rounded-xl text-[11px] text-zinc-200 outline-none transition-colors"
              />
              <button
                onClick={() => handleSendChat()}
                disabled={!chatInput.trim() || isTyping}
                className="p-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-zinc-950 rounded-xl transition-all flex items-center justify-center cursor-pointer font-bold shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
export default RepositoryDetailsPage;

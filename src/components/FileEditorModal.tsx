import React, { useState, useEffect } from 'react';
import { X, FileText, Check, Save, Sparkles } from 'lucide-react';
import { DocumentationFile } from '../types';

interface FileEditorModalProps {
  file: DocumentationFile | null;
  onClose: () => void;
  onSave: (fileId: string, content: string) => Promise<void>;
  isSaving: boolean;
}

export function FileEditorModal({ file, onClose, onSave, isSaving }: FileEditorModalProps) {
  const [content, setContent] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (file) {
      setContent(file.content || `# ${file.name}\n\nDocumentation content is initialized and managed by the AI engine. Click here to add custom guidelines.`);
      setSaved(false);
    }
  }, [file]);

  if (!file) return null;

  const handleSaveClick = async () => {
    await onSave(file.id, content);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in font-sans">
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl max-w-3xl w-full h-[80vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-zinc-900 bg-zinc-950 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg border border-indigo-500/20">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-zinc-100">{file.name}</h3>
              <p className="text-[10px] text-zinc-500 font-semibold tracking-wide uppercase">AI Doc Workspace</p>
            </div>
          </div>
          
          <button
            onClick={onClose}
            className="p-1.5 text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Editor Area */}
        <div className="flex-1 p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-6 bg-zinc-950/40">
          {/* Editor Input Block */}
          <div className="flex flex-col h-full space-y-2">
            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">
              Source Editor (Markdown)
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="flex-1 w-full p-4 bg-zinc-900/60 border border-zinc-800 rounded-xl font-mono text-xs text-zinc-300 focus:border-zinc-700 hover:border-zinc-800 outline-none resize-none leading-relaxed"
            />
          </div>

          {/* Compiled Markdown Preview Block */}
          <div className="flex flex-col h-full space-y-2">
            <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">
              Document Preview
            </label>
            <div className="flex-1 p-5 bg-zinc-900 border border-zinc-800 rounded-xl overflow-y-auto text-zinc-300 space-y-4">
              <div className="prose prose-invert prose-sm">
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[9px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 mb-3 uppercase tracking-wider">
                  <Sparkles className="w-2.5 h-2.5" /> Live Render
                </span>
                {/* Simulated Markdown Render */}
                <div className="space-y-3 font-sans">
                  {content.split('\n').map((line, idx) => {
                    if (line.startsWith('# ')) {
                      return <h1 key={idx} className="text-xl font-bold text-white tracking-tight border-b border-zinc-800 pb-1.5">{line.substring(2)}</h1>;
                    }
                    if (line.startsWith('## ')) {
                      return <h2 key={idx} className="text-base font-bold text-zinc-100 tracking-tight mt-4">{line.substring(3)}</h2>;
                    }
                    if (line.startsWith('```')) {
                      if (line === '```' || line.startsWith('```bash') || line.startsWith('```js')) return null;
                    }
                    if (line.startsWith('- ') || line.startsWith('* ')) {
                      return <li key={idx} className="text-xs text-zinc-300 list-disc pl-1 ml-4">{line.substring(2)}</li>;
                    }
                    return <p key={idx} className="text-xs text-zinc-400 leading-relaxed font-medium">{line}</p>;
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-zinc-900 bg-zinc-950 flex justify-end gap-3 items-center">
          {saved && (
            <span className="text-emerald-500 text-xs font-semibold flex items-center gap-1.5 animate-pulse">
              <Check className="w-4 h-4" /> Changes pushed successfully
            </span>
          )}
          <button
            onClick={onClose}
            className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-zinc-200 text-xs font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleSaveClick}
            disabled={isSaving}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white text-xs font-semibold rounded-lg shadow-md flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSaving ? 'Saving changes...' : 'Save and Push'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
export default FileEditorModal;

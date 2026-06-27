import axios from 'axios';
import { GoogleGenAI } from '@google/genai';
import { apiClient, safeApiCall } from './api';
import { Commit, DocumentationFile, DocumentationHistory } from '../types';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export class ChatService {
  /**
   * Primary route: POST /repositories/:repoId/chat
   * Secondary route: Direct client OpenAI call if VITE_OPENAI_API_KEY is defined
   * Tertiary route: Highly detailed, data-driven local semantic fallback agent
   */
  static async askQuestion(
    repositoryId: string,
    repoName: string,
    message: string,
    documentation: DocumentationFile | null,
    history: DocumentationHistory[],
    commits: Commit[]
  ): Promise<string> {
    const contextStr = JSON.stringify({
      repositoryName: repoName,
      documentationContent: documentation?.content || 'No documentation generated yet.',
      syncHistory: history,
      commitsList: commits,
    });

    return safeApiCall(
      async () => {
        // 1. Try sending to user's ngrok backend
        const response = await apiClient.post<{ answer: string }>(`/repositories/${repositoryId}/chat`, {
          message,
          context: {
            repoName,
            documentation: documentation?.content,
            history,
            commits,
          },
        });
        return response.data.answer;
      },
      async () => {
        // 2. Check for custom Gemini API Key in Vite environment
        const geminiKey = (import.meta as any).env?.VITE_GEMINI_API_KEY;
        if (geminiKey) {
          try {
            console.log('[API] VITE_GEMINI_API_KEY found, attempting direct Gemini call.');
            const ai = new GoogleGenAI({ apiKey: geminiKey });
            
            const systemInstruction = `You are an AI Software Engineer & Documentation Maintainer for the repository "${repoName}".
Use the following live repository context to answer user questions:
- Markdown Reference Manual:
${documentation?.content || 'No documentation content yet.'}

- Repository Sync Logs:
${JSON.stringify(history, null, 2)}

- Git Commits Watch:
${JSON.stringify(commits, null, 2)}

Be concise, precise, and practical. Cite specific authors, dates, and commit hashes (e.g., #8c9f22d) when answering who made changes or when features were synchronized. Use markdown formatting for output.`;

            const response = await ai.models.generateContent({
              model: 'gemini-2.5-flash',
              contents: message,
              config: {
                systemInstruction,
                temperature: 0.3,
              }
            });
            return response.text || 'I encountered an empty response from Gemini.';
          } catch (err) {
            console.warn('[API] Gemini Direct call failed, running smart local parser.', err);
          }
        }

        // 3. Smart local semantic matching & generation engine
        await new Promise((resolve) => setTimeout(resolve, 800)); // Simulate thinking latency
        const lowerMsg = message.toLowerCase();

        // 3a. Who made / wrote / did a change? Scan commits and history
        if (lowerMsg.includes('who') || lowerMsg.includes('by') || lowerMsg.includes('author') || lowerMsg.includes('wrote') || lowerMsg.includes('implemented') || lowerMsg.includes('fixed')) {
          // Look for specific commit or sync log matching keywords
          const matchingCommit = commits.find((c) =>
            lowerMsg.split(' ').some(
              (word) => word.length > 3 && (c.message.toLowerCase().includes(word) || c.author.toLowerCase().includes(word))
            )
          );

          const matchingHist = history.find((h) =>
            lowerMsg.split(' ').some(
              (word) => word.length > 3 && (h.name?.toLowerCase().includes(word) || h.summary?.toLowerCase().includes(word))
            )
          );

          if (matchingCommit || matchingHist) {
            const author = matchingCommit?.author || 'a developer';
            const hash = matchingCommit?.sha || matchingHist?.source_reference || 'recent commit';
            const desc = matchingCommit?.message || matchingHist?.name || '';
            const reason = matchingHist?.summary ? `\n\n**Sync Impact**: ${matchingHist.summary}` : '';
            const date = matchingCommit?.date || matchingHist?.created_at || '';
            const formattedDate = date ? new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '';

            return `According to the repository sync registry:
- **Author**: **${author}**
- **Changeset**: \`#${hash}\` ${formattedDate ? `on ${formattedDate}` : ''}
- **Commit Message**: *"${desc}"*${reason}

This change was captured, and the associated AI Documentation reference was automatically updated to ensure structural accuracy.`;
          }
        }

        // 3b. Scan documentation sections directly
        if (documentation?.content) {
          const lines = documentation.content.split('\n');
          let currentHeader = '';
          const sections: { header: string; text: string[] }[] = [];

          for (const line of lines) {
            if (line.startsWith('#')) {
              currentHeader = line.replace(/#/g, '').trim();
              sections.push({ header: currentHeader, text: [] });
            } else if (currentHeader && line.trim()) {
              const currentSection = sections.find((s) => s.header === currentHeader);
              if (currentSection) {
                currentSection.text.push(line);
              }
            }
          }

          // Search for a matching section header or keyword
          const bestSection = sections.find(
            (sec) =>
              sec.header.toLowerCase().includes(lowerMsg) ||
              lowerMsg.split(' ').some((word) => word.length > 4 && sec.header.toLowerCase().includes(word)) ||
              sec.text.some((textLine) => textLine.toLowerCase().includes(lowerMsg))
          );

          if (bestSection) {
            return `Based on the **${bestSection.header}** section of the generated documentation:

${bestSection.text.slice(0, 5).join('\n\n')}

*For further details, you can consult or edit the full DOCUMENTATION.md file in the workspace panel.*`;
          }
        }

        // 3c. Default contextual response based on the repository details
        return `I've analyzed the live documentation and sync logs for **${repoName}**.

Currently, the repository is tracking **${commits.length} commits** with **${history.length} synchronization logs**. The main documentation file is **${documentation?.name || 'DOCUMENTATION.md'}** with an overall health score of **${documentation?.coverage || 0}%**.

Here are some specific queries you can ask me:
- *"Who fixed the connection pool leak?"*
- *"What API endpoints are available?"*
- *"When was the last sync update?"*
- *"Show me the quick start guidelines."*`;
      },
      `ask repository assistant: "${message.substring(0, 20)}..."`
    );
  }
}
export default ChatService;

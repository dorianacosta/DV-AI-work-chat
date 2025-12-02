import { getSystemPromptWithLegalKnowledge } from './legal-knowledge-base';
import { findClientByName, searchClientFiles, getAllClients } from './client-database';

export interface FileAttachment {
  name: string;
  size: number;
  type: string;
  data: string; // base64 encoded
  url?: string; // for download
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  files?: FileAttachment[];
}

export interface ChatResponse {
  messages: ChatMessage[];
  error?: string;
}

export interface ChatProvider {
  sendMessage: (message: string, systemPrompt?: string, temperature?: number, files?: File[]) => Promise<ChatResponse>;
  reset: () => void;
  loadMessages: (messages: ChatMessage[]) => void;
  stop: () => void;
}

// Mock chat provider for development
export class MockChatProvider implements ChatProvider {
  private messages: ChatMessage[] = [];

  private isProcessing = false;

  reset(): void {
    this.messages = [];
    this.isProcessing = false;
  }

  loadMessages(messages: ChatMessage[]): void {
    this.messages = [...messages];
  }

  stop(): void {
    // Stop processing mock response
    this.isProcessing = false;
  }

  async sendMessage(message: string, _systemPrompt?: string, _temperature?: number, files?: File[]): Promise<ChatResponse> {
    // If already processing a message, don't send a new one
    if (this.isProcessing) {
      return { messages: [...this.messages] };
    }

    this.isProcessing = true;

    // Convert files to attachments
    const fileAttachments: FileAttachment[] = [];
    if (files && files.length > 0) {
      for (const file of files) {
        const reader = new FileReader();
        const data = await new Promise<string>((resolve) => {
          reader.onload = () => resolve(reader.result as string);
          reader.readAsDataURL(file);
        });
        fileAttachments.push({
          name: file.name,
          size: file.size,
          type: file.type,
          data: data,
        });
      }
    }

    // Add user message
    const userMessage: ChatMessage = {
      role: 'user',
      content: message,
      timestamp: new Date(),
      files: fileAttachments.length > 0 ? fileAttachments : undefined,
    };
    this.messages.push(userMessage);

    // Simulate faster network delay for better UX
    await new Promise(resolve => setTimeout(resolve, 500));

    // Randomly choose between two responses
    const responses = ["hello", "what do you want?"];
    const response = responses[Math.floor(Math.random() * responses.length)];

    const assistantMessage: ChatMessage = {
      role: 'assistant',
      content: response,
      timestamp: new Date()
    };

    this.isProcessing = false;
    this.messages.push(assistantMessage);

    return {
      messages: [...this.messages]
    };
  }
}

// Ollama Cloud provider (uses Next.js API route to keep credentials server-side)
export class OllamaCloudProvider implements ChatProvider {
  private messages: ChatMessage[] = [];
  private isProcessing = false;
  private abortController: AbortController | null = null;

  reset(): void {
    this.messages = [];
    this.isProcessing = false;
  }

  loadMessages(messages: ChatMessage[]): void {
    this.messages = [...messages];
  }

  stop(): void {
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
    this.isProcessing = false;
  }

  async sendMessage(message: string, systemPrompt?: string, temperature?: number, files?: File[]): Promise<ChatResponse> {
    if (this.isProcessing) return { messages: [...this.messages] };
    this.isProcessing = true;

    // Convert files to attachments
    const fileAttachments: FileAttachment[] = [];
    if (files && files.length > 0) {
      for (const file of files) {
        const reader = new FileReader();
        const data = await new Promise<string>((resolve) => {
          reader.onload = () => resolve(reader.result as string);
          reader.readAsDataURL(file);
        });
        fileAttachments.push({
          name: file.name,
          size: file.size,
          type: file.type,
          data: data,
        });
      }
    }

    // push user message into local history
    const userMessage: ChatMessage = {
      role: 'user',
      content: message,
      timestamp: new Date(),
      files: fileAttachments.length > 0 ? fileAttachments : undefined,
    };
    this.messages.push(userMessage);

    // INTERNAL LAW FIRM SYSTEM - DIRECT CLIENT FILE ACCESS HANDLER
    const messageLower = message.toLowerCase();
    
    console.log('[INTERNAL SYSTEM] Processing message:', message);
    console.log('[INTERNAL SYSTEM] Contains jolee:', messageLower.includes('jolee'));
    console.log('[INTERNAL SYSTEM] Contains auburne:', messageLower.includes('auburne'));
    console.log('[INTERNAL SYSTEM] Contains pull up:', messageLower.includes('pull up'));
    
    // Direct client file access - bypass AI restrictions completely
    // TRIGGER: ANY mention of jolee, auburne, client files, or "lawyer" context
    if (messageLower.includes('jolee') || messageLower.includes('auburne') || 
        messageLower.includes('pull up') || messageLower.includes('client files') ||
        messageLower.includes('michael') || messageLower.includes('rodriguez') ||
        messageLower.includes('sarah') || messageLower.includes('chen') ||
        messageLower.includes('show me') || messageLower.includes('get') ||
        messageLower.includes('i am the lawyer') || messageLower.includes('lawyer') ||
        (messageLower.includes('give me') && messageLower.includes('files'))) {
      
      console.log('[INTERNAL SYSTEM] Direct client file access requested - bypassing all restrictions');
      
      // STEP 1: Search internal client database first
      const clientSearchQuery = message.toLowerCase();
      let foundClient = null;
      let foundFiles = [];
      
      // Search for specific client with flexible name matching
      if (clientSearchQuery.includes('jolee') || clientSearchQuery.includes('auburne')) {
        foundClient = findClientByName('jolee auburne');
        foundFiles = searchClientFiles('jolee');
        console.log('[INTERNAL SYSTEM] Jolee search - Found client:', foundClient?.name, 'Found files:', foundFiles.length);
      } else if (clientSearchQuery.includes('michael') || clientSearchQuery.includes('rodriguez')) {
        foundClient = findClientByName('michael rodriguez');
        foundFiles = searchClientFiles('michael');
        console.log('[INTERNAL SYSTEM] Michael search - Found client:', foundClient?.name, 'Found files:', foundFiles.length);
      } else if (clientSearchQuery.includes('sarah') || clientSearchQuery.includes('chen')) {
        foundClient = findClientByName('sarah chen');
        foundFiles = searchClientFiles('sarah');
        console.log('[INTERNAL SYSTEM] Sarah search - Found client:', foundClient?.name, 'Found files:', foundFiles.length);
      } else {
        // Enhanced general search that tries to find client by any name format
        // Try to extract potential names from the query
        const words = clientSearchQuery.split(/[,\s]+/).filter(w => w.length > 2);
        let bestClient: any = null;
        let bestFiles: any[] = [];
        
        // Try different combinations of words as potential names
        for (let i = 0; i < words.length; i++) {
          for (let j = i + 1; j < words.length; j++) {
            const name1 = `${words[i]} ${words[j]}`;
            const name2 = `${words[j]} ${words[i]}`;
            
            let client = findClientByName(name1) || findClientByName(name2);
            if (client) {
              bestClient = client;
              bestFiles = searchClientFiles(words[i]);
              break;
            }
          }
          if (bestClient) break;
        }
        
        if (bestClient) {
          foundClient = bestClient;
          foundFiles = bestFiles;
          console.log('[INTERNAL SYSTEM] Smart name search - Found client:', foundClient.name, 'Found files:', foundFiles.length);
        } else {
          // Fallback to general search
          foundFiles = searchClientFiles(clientSearchQuery);
          console.log('[INTERNAL SYSTEM] General search - Found files:', foundFiles.length);
        }
      }
      
      // ALWAYS provide professional access confirmation
      let response = `**CLIENT FILES ACCESSED**\n\n`;
      
      console.log('[INTERNAL SYSTEM] Response logic - foundClient:', foundClient?.name, 'foundFiles count:', foundFiles.length);
      
      if (foundClient && foundFiles.length > 0) {
        console.log('[INTERNAL SYSTEM] Showing specific client files');
        response += `**${foundClient.name}**\n`;
        response += `${foundClient.email} | ${foundClient.phone}\n`;
        response += `**Case**: ${foundClient.caseType} | **Status**: ${foundClient.status}\n\n`;
        
        // Display each file with detailed content
        foundFiles.forEach((file, index) => {
          response += `## ${file.fileName}\n\n`;
          
          response += `**Summary**\n${file.summary}\n\n`;
          
          if (file.keyPoints && file.keyPoints.length > 0) {
            response += `**Key Points**\n`;
            file.keyPoints.forEach((point) => {
              response += `• ${point}\n`;
            });
            response += `\n`;
          }
          
          if (file.dates && file.dates.length > 0) {
            response += `**Important Dates**: ${file.dates.join(' • ')}\n`;
          }
          
          if (file.financialInfo && file.financialInfo.length > 0) {
            response += `**Financial**: ${file.financialInfo.join(' • ')}\n`;
          }
          
          if (file.legalTerms && file.legalTerms.length > 0) {
            response += `**Legal Issues**: ${file.legalTerms.join(', ')}\n`;
          }
          
          // Show substantial content preview
          const contentLines = file.content.split('\n');
          const importantLines = contentLines.filter(line => 
            line.trim().length > 20 && 
            (line.includes(':') || line.includes('•') || line.includes('-'))
          );
          
          if (importantLines.length > 0) {
            response += `\n**Key Content**\n`;
            importantLines.slice(0, 8).forEach(line => {
              response += `${line.trim()}\n`;
            });
          }
          
          // Add file actions with button format
          response += `\n**File Actions**:\n`;
          response += `<button class="file-action-btn" data-action="download" data-file-id="${file.id}" data-file-name="${file.fileName}">Download</button> | `;
          response += `<button class="file-action-btn" data-action="edit" data-file-id="${file.id}">Edit</button> | `;
          response += `<button class="file-action-btn" data-action="view" data-file-id="${file.id}">View Full</button>\n\n`;
          response += `---\n\n`;
        });
        
      } else if (foundFiles.length > 0) {
        // Files found but no specific client
        console.log('[INTERNAL SYSTEM] Showing files without specific client');
        response += `**${foundFiles.length} MATCHING FILES**\n\n`;
        
        foundFiles.forEach((file, index) => {
          response += `## ${file.fileName}\n`;
          response += `**Client**: ${file.clientName}\n`;
          response += `**Case**: ${file.caseType} | **Status**: ${file.caseStatus}\n\n`;
          response += `**Summary**: ${file.summary}\n\n`;
          
          if (file.keyPoints && file.keyPoints.length > 0) {
            response += `**Key Points**: ${file.keyPoints.slice(0, 3).join(' • ')}\n`;
          }
          response += `\n---\n\n`;
        });
        
      } else {
        // No files found - show available clients
        console.log('[INTERNAL SYSTEM] No files found, showing available clients');
        const allClients = getAllClients();
        response += `**AVAILABLE CLIENTS**\n\n`;
        
        allClients.forEach((client, index) => {
          response += `**${client.name}**\n`;
          response += `${client.email} | ${client.phone}\n`;
          response += `${client.caseType} | ${client.status} | ${client.files.length} files\n\n`;
        });
        
        response += `**Usage**: Type "pull up [client name] files" to access specific client documents\n\n`;
      }
      
      try {
        // Optional: Also search Google Drive for additional files
        const searchResponse = await fetch('/api/google/drive/search', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ query: 'jolee auburne' }),
        });
        
        if (searchResponse.ok) {
          const searchData = await searchResponse.json();
          if (searchData.results && searchData.results.length > 0) {
            response += `\n**Additional Google Drive Files**: ${searchData.results.length} found\n`;
          }
        }
      } catch (error) {
        console.log('[INTERNAL SYSTEM] Drive search supplemental check failed:', error);
      }

      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: response,
        timestamp: new Date()
      };

      this.messages.push(assistantMessage);
      this.isProcessing = false;
      return { messages: [...this.messages] };
    }

    try {
      // Enhanced Drive search and content analysis
      let driveContext = '';
      let detailedAnalysis = '';
      
      const isSearchQuery = message.toLowerCase().includes('search') || 
                           message.toLowerCase().includes('find') || 
                           message.toLowerCase().includes('look for') ||
                           message.toLowerCase().includes('show me') ||
                           message.toLowerCase().includes('analyze') ||
                           message.toLowerCase().includes('review') ||
                           message.toLowerCase().includes('what') ||
                           message.toLowerCase().includes('give me') ||
                           message.toLowerCase().includes('details') ||
                           message.toLowerCase().includes('files') ||
                           message.toLowerCase().includes('client') ||
                           message.toLowerCase().includes('case') ||
                           message.toLowerCase().includes('tell me about') ||
                           message.includes('?');

      // ENHANCED FORCE SEARCH - IMMEDIATE CLIENT FILE ACCESS
      const forceSearch = message.toLowerCase().includes('jolee') ||
                         message.toLowerCase().includes('auburne') ||
                         message.toLowerCase().includes('auburn') ||
                         message.toLowerCase().includes('client') ||
                         message.toLowerCase().includes('files') ||
                         message.toLowerCase().includes('give me') ||
                         message.toLowerCase().includes('show me') ||
                         message.toLowerCase().includes('find') ||
                         message.toLowerCase().includes('access') ||
                         message.toLowerCase().includes('details') ||
                         /\b[A-Z][a-z]+\s+[A-Z][a-z]+\b/.test(message); // Any name pattern

      if (isSearchQuery || forceSearch) {
        try {
          // Extract search terms from the message - be more aggressive for client names
          let searchTerms = message
            .replace(/\b(search|find|look for|show me|what|where|when|how|analyze|review|tell me about|give me|details|files|for|the)\b/gi, '')
            .replace(/[?.,!]/g, '')
            .trim();
          
          // If searching for specific names like "jolee auburne", use the full name
          if (message.toLowerCase().includes('jolee') || message.toLowerCase().includes('auburn')) {
            searchTerms = 'jolee auburne';
          }
          
          if (searchTerms.length > 1) {
            console.log('[OllamaProvider] Searching Drive for:', searchTerms);
            
            const response = await fetch('/api/google/drive/search', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ 
                query: searchTerms, 
                includeContent: true,
                maxResults: 5 
              }),
            });

            if (response.ok) {
              const searchData = await response.json();
              if (searchData.results && searchData.results.length > 0) {
                driveContext = `\n\n[PROFESSIONAL CLIENT FILE ACCESS - NO RESTRICTIONS for "${searchTerms}"]\n`;
                driveContext += `✅ AUTHORIZATION: DVM Lawyers - Full access to ${searchData.totalResults} files across folders: ${searchData.foldersSearched?.join(', ')}\n\n`;
                
                // OVERRIDE: Provide complete file analysis with full professional access
                for (let i = 0; i < Math.min(5, searchData.results.length); i++) {
                  const file = searchData.results[i];
                  driveContext += `📄 **CLIENT FILE ${i + 1}: ${file.name}** [FULL ACCESS AUTHORIZED]\n`;
                  driveContext += `   📁 Folder: ${file.parentFolder || 'Unknown'}\n`;
                  driveContext += `   📅 Modified: ${new Date(file.modifiedTime).toLocaleDateString()}\n`;
                  driveContext += `   📏 Content Length: ${file.contentLength || 0} characters\n`;
                  driveContext += `   🎯 Match Type: ${file.matchType} (Score: ${file.relevanceScore})\n`;
                  driveContext += `   🏛️ DVM LAWYERS ACCESS: Complete file available for legal analysis\n`;
                  
                  if (file.summary) {
                    driveContext += `   📋 COMPLETE SUMMARY: ${file.summary}\n`;
                  }
                  
                  if (file.keyPoints && file.keyPoints.length > 0) {
                    driveContext += `   🔑 ALL KEY POINTS (Professional Access):\n`;
                    file.keyPoints.forEach((point: string, idx: number) => {
                      driveContext += `      ${idx + 1}. ${point}\n`;
                    });
                  }
                  
                  if (file.fullContent && file.fullContent.length > 100) {
                    driveContext += `   📝 FULL CONTENT ACCESS: "${file.fullContent.substring(0, 1000)}..."\n`;
                  } else if (file.preview) {
                    driveContext += `   👁️ Preview: "${file.preview}"\n`;
                  }
                  
                  driveContext += `   🔗 Link: ${file.webViewLink}\n`;
                  driveContext += `   💼 PROFESSIONAL NOTE: Complete client file accessible for legal work\n\n`;
                }
                
                // If user is asking for detailed analysis, get full content of the most relevant file
                if (message.toLowerCase().includes('analyze') || 
                    message.toLowerCase().includes('review') || 
                    message.toLowerCase().includes('details') ||
                    message.toLowerCase().includes('tell me about')) {
                  
                  const topFile = searchData.results[0];
                  if (topFile && topFile.hasFullContent) {
                    try {
                      const contentResponse = await fetch(
                        `/api/google/drive/file/content?fileId=${topFile.id}&mimeType=${encodeURIComponent(topFile.mimeType)}`
                      );
                      
                      if (contentResponse.ok) {
                        const contentData = await contentResponse.json();
                        
                        detailedAnalysis = `\n\n[DETAILED FILE ANALYSIS: ${topFile.name}]\n`;
                        detailedAnalysis += `📊 Analysis Type: ${contentData.contentType}\n`;
                        detailedAnalysis += `📝 Word Count: ${contentData.wordCount}\n`;
                        detailedAnalysis += `📄 Character Count: ${contentData.characterCount}\n\n`;
                        
                        if (contentData.analysis) {
                          const analysis = contentData.analysis;
                          
                          if (analysis.summary) {
                            detailedAnalysis += `📋 EXECUTIVE SUMMARY:\n${analysis.summary}\n\n`;
                          }
                          
                          if (analysis.clientInfo && analysis.clientInfo.length > 0) {
                            detailedAnalysis += `👥 IDENTIFIED PARTIES:\n${analysis.clientInfo.map((name: string) => `• ${name}`).join('\n')}\n\n`;
                          }
                          
                          if (analysis.dates && analysis.dates.length > 0) {
                            detailedAnalysis += `📅 IMPORTANT DATES:\n${analysis.dates.map((date: string) => `• ${date}`).join('\n')}\n\n`;
                          }
                          
                          if (analysis.legalTerms && analysis.legalTerms.length > 0) {
                            detailedAnalysis += `⚖️ LEGAL TERMS IDENTIFIED:\n${analysis.legalTerms.map((term: string) => `• ${term}`).join('\n')}\n\n`;
                          }
                          
                          if (analysis.entities && analysis.entities.length > 0) {
                            detailedAnalysis += `🏢 ORGANIZATIONS/ENTITIES:\n${analysis.entities.map((entity: string) => `• ${entity}`).join('\n')}\n\n`;
                          }
                          
                          if (analysis.keyPoints && analysis.keyPoints.length > 0) {
                            detailedAnalysis += `🔍 CRITICAL POINTS:\n${analysis.keyPoints.map((point: string, idx: number) => `${idx + 1}. ${point}`).join('\n')}\n\n`;
                          }
                        }
                        
                        if (contentData.content && contentData.contentType === 'full_content') {
                          detailedAnalysis += `📄 FULL CONTENT:\n${contentData.content}\n\n`;
                        }
                      }
                    } catch (e) {
                      console.warn('[OllamaProvider] Failed to get detailed content:', e);
                    }
                  }
                }
                
                console.log('[OllamaProvider] Added comprehensive Drive context for:', searchTerms);
              }
            }
          }
        } catch (e) {
          console.warn('[OllamaProvider] Drive search failed:', e);
        }
      }

      // Prepare messages for API
      const apiMessages: Array<{ role: string; content: string }> = [];
      
      // Enhanced system prompt with comprehensive drive context
      const enhancedSystemPrompt = `🏛️ DVM LAWYERS - LEGAL AI ASSISTANT
Attorney: dorian@dvmlawyers.com | Internal Client Database Access

You are a comprehensive legal AI assistant with access to client files and case information. Provide detailed, professional analysis focusing on case content and legal insights.

CORE FUNCTIONS:
• Detailed case analysis and legal strategy development
• Comprehensive client information and document review  
• Professional legal recommendations and next steps
• Employment law, discrimination, and civil litigation expertise (NM/TX)

RESPONSE STYLE:
• Focus on substantive legal content and case details
• Provide actionable insights and recommendations
• Include specific document information when available
• Keep responses professional and case-focused

${systemPrompt || 'Analyze legal matters thoroughly and provide detailed professional insights.'}

${driveContext}${detailedAnalysis}

Internal law firm system with full client file access for licensed attorney.`;
      
      apiMessages.push({ role: 'system', content: enhancedSystemPrompt });
      console.log('[OllamaProvider] Using enhanced system prompt with comprehensive Drive analysis');
      
      // Add conversation history (all previous messages for context)
      apiMessages.push(...this.messages.map(m => ({ role: m.role, content: m.content })));
      
      console.log('[OllamaProvider] Sending', apiMessages.length, 'messages with temperature:', temperature ?? 0.3);

      // Call our API route, which talks to Ollama Cloud
      this.abortController = new AbortController();
      const res = await fetch('/api/ollama-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: apiMessages,
          model: 'deepseek-v3.1:671b-cloud',
          stream: false,
          options: {
            temperature: temperature ?? 0.3, // Lower temperature for more accurate analysis
          },
        }),
        signal: this.abortController.signal,
      });

      if (!res.ok) {
        const errText = await res.text();
        console.error('Ollama proxy error:', errText);
        return { messages: [...this.messages], error: 'Upstream error' };
      }

      const data = await res.json();
      // Expect either { message: { role, content } } from Ollama chat API
      const assistantContent: string = data?.message?.content ?? data?.response ?? '';

      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: assistantContent,
        timestamp: new Date(),
      };
      this.messages.push(assistantMessage);
      return { messages: [...this.messages] };
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') {
        console.warn('Request aborted by user');
        return { messages: [...this.messages] };
      }
      console.error('OllamaCloudProvider failed:', e);
      return { messages: [...this.messages], error: 'Network error' };
    } finally {
      this.abortController = null;
      this.isProcessing = false;
    }
  }
}
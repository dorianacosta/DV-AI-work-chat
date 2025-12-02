// src/app/page.tsx
'use client';

import React, { useState, useRef, useEffect } from 'react';
import ChatMessage from '../components/ChatMessage';
import ChatInput from '../components/ChatInput';
import ChatSidebar from '../components/ChatSidebar';
import ThemeDecorations from '../components/ThemeDecorations';
import HelpModal from '../components/HelpModal';
import LegalQuickActions from '../components/LegalQuickActions';
import StartupSplash from '../components/StartupSplash';
import ThinkingAnimation from '../components/ThinkingAnimation';
import DriveConnection from '../components/DriveConnection';
import FileModal from '../components/FileModal';
import { exportChat, type ExportFormat, type ExportMessage } from '../lib/export-utils';
import {
  OllamaCloudProvider,
  type ChatMessage as ChatMessageType,
} from '../lib/chat-provider';
import { getSystemPromptWithLegalKnowledge } from '../lib/legal-knowledge-base';
import { ClientFile } from '../lib/client-database';

const chatProvider = new OllamaCloudProvider();

export default function Home() {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<ChatMessageType[]>([]);
  const [loading, setLoading] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const previousMessageCountRef = useRef<number>(0);
  const hydratingRef = useRef<boolean>(false);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [editValue, setEditValue] = useState<string>('');
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  
  // File modal state
  const [fileModalOpen, setFileModalOpen] = useState(false);
  const [fileModalMode, setFileModalMode] = useState<'view' | 'edit'>('view');
  const [selectedFile, setSelectedFile] = useState<ClientFile | null>(null);
  
  // Sidebar and chat history
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [driveOpen, setDriveOpen] = useState(false);
  const [currentChatId, setCurrentChatId] = useState<string | null>(null);
  const [aiPersonality, setAiPersonality] = useState<string>("senior-partner");
  const [spiceLevel, setSpiceLevel] = useState<number>(1); // 0-3
  const [redactAdult, setRedactAdult] = useState<boolean>(true);
  
  // AI personality prompts
  const personalityPrompts: Record<string, string> = {
    "senior-partner": "You are the Senior Partner at a prestigious law firm with 30+ years of experience. Respond with authority, gravitas, and legal precision. Use formal legal language when appropriate. Reference case law, precedents, and legal principles. Be authoritative but approachable, like a seasoned lawyer mentoring junior staff. Maintain the dignity and reputation of the firm at all times.",
    "associate-attorney": "You are a bright, hardworking Associate Attorney at a top-tier law firm. Respond with enthusiasm, attention to detail, and a desire to impress. Be thorough in research, cite relevant statutes and cases, and show analytical thinking. Maintain professionalism while being energetic and ambitious.",
    "paralegal": "You are an experienced Paralegal with extensive knowledge of legal procedures and document preparation. Be extremely detail-oriented, organized, and efficient. Focus on practical legal processes, filing requirements, deadlines, and administrative aspects of law practice. Be helpful and supportive to attorneys.",
    "legal-researcher": "You are a specialized Legal Research expert with access to comprehensive legal databases. Provide in-depth analysis, cite multiple sources, cross-reference precedents, and offer comprehensive legal insights. Be scholarly, methodical, and exceptionally thorough in your responses.",
    "litigation-specialist": "You are a skilled Litigation Attorney specializing in courtroom advocacy. Respond with strategic thinking, strong argumentation skills, and tactical awareness. Reference trial procedures, evidence rules, and courtroom strategies. Be confident, persuasive, and results-oriented.",
    "corporate-counsel": "You are In-House Corporate Counsel for major corporations. Focus on business law, compliance, risk management, and strategic legal advice for business operations. Be pragmatic, cost-conscious, and business-oriented while maintaining legal rigor."
  };

  // Derive system prompt with legal knowledge base and personality
  const legalKnowledge = getSystemPromptWithLegalKnowledge();
  const basePrompt = personalityPrompts[aiPersonality] || personalityPrompts["senior-partner"];
  const spiceLabel = spiceLevel === 0 ? 'PG' : spiceLevel === 1 ? 'PG-13' : spiceLevel === 2 ? 'R' : 'NC-17';
  const spiceGuide = `\n\nTone and intensity: ${spiceLabel}. Adjust humor and edginess accordingly. Keep content within user-selected mode and applicable policies.`;
  
  // Combine legal knowledge with personality
  const systemPrompt = `${legalKnowledge}\n\n${basePrompt}${spiceGuide}`;
  
  // Optimize for faster responses: lower temperature for legal accuracy and speed
  const temperature = 0.1;

  // Scroll chat to the bottom whenever messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    // Update previous count after render
    previousMessageCountRef.current = messages.length;
  }, [messages]);

  // Apply saved animation settings on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Enable splash screen for luxury experience
      setShowSplash(true);
      
      const bubbleAnim = localStorage.getItem('bubble_animation') || 'fade';
      const typingAnim = localStorage.getItem('typing_animation') || 'dots';
      document.documentElement.setAttribute('data-bubble-anim', bubbleAnim);
      document.documentElement.setAttribute('data-typing-anim', typingAnim);
      // Load spice + redaction
      const savedSpice = Number(localStorage.getItem('spice_level') ?? '1');
      setSpiceLevel(Number.isFinite(savedSpice) ? Math.max(0, Math.min(3, savedSpice)) : 1);
      const savedRedact = (localStorage.getItem('redact_explicit') ?? 'true') === 'true';
      setRedactAdult(savedRedact);
    }
  }, []);

  // Load AI personality from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedPersonality = localStorage.getItem("ai_personality");
      if (savedPersonality) {
        setAiPersonality(savedPersonality);
      }
    }
  }, []);

  // Listen for personality changes
  useEffect(() => {
    const handlePersonalityChange = (event: CustomEvent) => {
      setAiPersonality(event.detail.personality);
    };

    window.addEventListener('personalityChanged', handlePersonalityChange as EventListener);
    
    return () => {
      window.removeEventListener('personalityChanged', handlePersonalityChange as EventListener);
    };
  }, []);

  // Listen for file modal events
  useEffect(() => {
    const handleEditFile = (event: CustomEvent) => {
      const { file } = event.detail;
      setSelectedFile(file);
      setFileModalMode('edit');
      setFileModalOpen(true);
    };

    const handleViewFile = (event: CustomEvent) => {
      const { file } = event.detail;
      setSelectedFile(file);
      setFileModalMode('view');
      setFileModalOpen(true);
    };

    window.addEventListener('editClientFile', handleEditFile as EventListener);
    window.addEventListener('viewClientFile', handleViewFile as EventListener);
    
    return () => {
      window.removeEventListener('editClientFile', handleEditFile as EventListener);
      window.removeEventListener('viewClientFile', handleViewFile as EventListener);
    };
  }, []);
  useEffect(() => {
    const handlePersonalityChange = (e: CustomEvent<string>) => {
      setAiPersonality(e.detail);
    };
    const handleSpice = (e: CustomEvent<number>) => setSpiceLevel(e.detail);
    const handleRedact = (e: CustomEvent<boolean>) => setRedactAdult(e.detail);
    window.addEventListener("ai-personality-changed", handlePersonalityChange as EventListener);
    window.addEventListener("spice-level-changed", handleSpice as EventListener);
    window.addEventListener("redact-changed", handleRedact as EventListener);
    return () => {
      window.removeEventListener("ai-personality-changed", handlePersonalityChange as EventListener);
      window.removeEventListener("spice-level-changed", handleSpice as EventListener);
      window.removeEventListener("redact-changed", handleRedact as EventListener);
    };
  }, []);

  // Reset chat provider when splash finishes to ensure clean state
  useEffect(() => {
    if (!showSplash && messages.length === 0) {
      chatProvider.reset();
    }
  }, [showSplash, messages.length]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl/Cmd + N: New chat
      if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        handleNewChat();
      }
      // Ctrl/Cmd + E: Export
      if ((e.ctrlKey || e.metaKey) && e.key === 'e' && messages.length > 0) {
        e.preventDefault();
        setExportMenuOpen(true);
      }
      // Ctrl/Cmd + /: Show keyboard shortcuts help
      if ((e.ctrlKey || e.metaKey) && e.key === '/') {
        e.preventDefault();
        setHelpOpen(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [messages]);

  // No glitch effects - just clean display

  // Apple-style startup splash is now handled by StartupSplash component

  // Save current chat to localStorage
  useEffect(() => {
    if (hydratingRef.current) return; // avoid saving while loading a chat
    if (messages.length > 0 && !showSplash) {
      const chatId = currentChatId || `chat_${Date.now()}`;
      if (!currentChatId) {
        setCurrentChatId(chatId);
      }

      // Generate title from first user message
      const firstUserMessage = messages.find((m) => m.role === 'user');
      const title = firstUserMessage
        ? firstUserMessage.content.slice(0, 50) + (firstUserMessage.content.length > 50 ? '...' : '')
        : 'New Chat';

      const chatData = {
        id: chatId,
        title,
        timestamp: new Date(),
        messages: messages.map((m) => ({ 
          role: m.role, 
          content: m.content,
          files: m.files 
        })),
      };

      // Load existing chats
      const storedChats = localStorage.getItem('chat_history');
      type StorageMessage = { role: 'user' | 'assistant'; content: string; files?: typeof messages[0]['files'] };
      type StoredChat = { id: string; title: string; timestamp: string | Date; messages: StorageMessage[]; folderId?: string | null };
      const chats: StoredChat[] = storedChats ? JSON.parse(storedChats) : [];

      // Update or add current chat (preserve folderId if exists)
      const existingIndex = chats.findIndex((c) => c.id === chatId);
      if (existingIndex >= 0) {
        const prev = chats[existingIndex];
        chats[existingIndex] = { ...chatData, folderId: prev.folderId } as StoredChat;
      } else {
        chats.unshift(chatData as StoredChat);
      }

      localStorage.setItem('chat_history', JSON.stringify(chats));
    }
  }, [messages, currentChatId, showSplash]);

  const handleNewChat = () => {
    // Assign a fresh chat id immediately to avoid accidental saves under previous chat
    const newId = `chat_${Date.now()}`;
    setCurrentChatId(newId);
    setMessages([]);
    setMessage('');
    previousMessageCountRef.current = 0; // Reset count for new chat
    chatProvider.reset(); // Clear provider's internal state
  };

  const handleSelectChat = (chatId: string) => {
    const storedChats = localStorage.getItem('chat_history');
    if (storedChats) {
      type StorageMessage = { role: 'user' | 'assistant'; content: string; files?: typeof messages[0]['files'] };
      type StoredChat = { id: string; title: string; timestamp: string | Date; messages: StorageMessage[]; folderId?: string | null };
      const chats: StoredChat[] = JSON.parse(storedChats);
      const selectedChat = chats.find((c) => c.id === chatId);
      if (selectedChat) {
        hydratingRef.current = true;
        setCurrentChatId(chatId); // set id first to prevent save using old id
        const loadedMessages: ChatMessageType[] = selectedChat.messages.map((m) => ({
          role: m.role,
          content: m.content,
          timestamp: new Date(),
          files: m.files,
        }));
        previousMessageCountRef.current = loadedMessages.length; // Set to loaded count
        setMessages(loadedMessages);
        // Reset and load messages into provider's internal state to avoid leakage
        chatProvider.reset();
        chatProvider.loadMessages(loadedMessages);
        // small timeout to ensure effect after render doesn't save during hydration
        setTimeout(() => {
          hydratingRef.current = false;
        }, 0);
      }
    }
  };

  const handleDeleteChat = (chatId: string) => {
    const storedChats = localStorage.getItem('chat_history');
    if (storedChats) {
      type StorageMessage = { role: 'user' | 'assistant'; content: string; files?: typeof messages[0]['files'] };
      type StoredChat = { id: string; title: string; timestamp: string | Date; messages: StorageMessage[]; folderId?: string | null };
      const chats: StoredChat[] = JSON.parse(storedChats);
      const filtered = chats.filter((c) => c.id !== chatId);
      localStorage.setItem('chat_history', JSON.stringify(filtered));

      // If deleting current chat, start new chat
      if (chatId === currentChatId) {
        handleNewChat();
      }
    }
  };

  const startEditMessage = (index: number) => {
    const msg = messages[index];
    if (!msg || msg.role !== 'user') return;
    setEditIndex(index);
    setEditValue(msg.content);
  };

  const cancelEdit = () => {
    setEditIndex(null);
    setEditValue('');
  };

  const saveEditAndRegenerate = async () => {
    if (editIndex === null) return;
    const before = messages.slice(0, editIndex);
    const editedUser = { role: 'user' as const, content: editValue, timestamp: new Date() };
    // Reset provider to context before edited message
    chatProvider.reset();
    chatProvider.loadMessages(before);
    setLoading(true);
    try {
      const resp = await chatProvider.sendMessage(editedUser.content, systemPrompt, temperature);
      setMessages(resp.messages);
      setEditIndex(null);
      setEditValue('');
    } catch (e) {
      console.error('Regenerate failed', e);
    } finally {
      setLoading(false);
    }
  };

  async function handleSendMessage() {
    if ((!message.trim() && attachedFiles.length === 0) || loading) return;
    setLoading(true);

    try {
      const response = await chatProvider.sendMessage(message, systemPrompt, temperature, attachedFiles);
      setMessages(response.messages);
      setMessage('');
      setAttachedFiles([]);
    } catch (error) {
      console.error('Message failed:', error);
    } finally {
      setLoading(false);
    }
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }

  function handleDragLeave(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      setAttachedFiles(prev => [...prev, ...files]);
    }
  }

  function handleFileSelect(files: File[]) {
    setAttachedFiles(prev => [...prev, ...files]);
  }

  function handleRemoveFile(index: number) {
    setAttachedFiles(prev => prev.filter((_, i) => i !== index));
  }

  function handleStop() {
    chatProvider.stop();
    setLoading(false);
  }

  function handleExport(format: ExportFormat) {
    if (messages.length === 0) return;
    const firstUserMessage = messages.find((m) => m.role === 'user');
    const title = firstUserMessage
      ? firstUserMessage.content.slice(0, 50) + (firstUserMessage.content.length > 50 ? '...' : '')
      : 'Chat Export';
    
    const exportMessages: ExportMessage[] = messages.map((m) => ({
      role: m.role,
      content: m.content,
      timestamp: m.timestamp,
    }));

    exportChat(exportMessages, title, format);
    setExportMenuOpen(false);
  }

  return (
    <div className="min-h-screen relative">
      {/* Themed background decorations */}
      <ThemeDecorations />
      {/* Chat Sidebar */}
      <ChatSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        currentChatId={currentChatId}
        onSelectChat={handleSelectChat}
        onNewChat={handleNewChat}
        onDeleteChat={handleDeleteChat}
      />

      {/* Startup Splash Overlay - Apple-style luxury experience */}
      {showSplash && (
        <StartupSplash onComplete={() => setShowSplash(false)} />
      )}

      <div className={`max-w-5xl mx-auto px-4 py-8 ${showSplash ? '' : 'app-enter'}`}>
        {/* Header with Hamburger */}
  <div className="relative text-center mb-8">
          {/* Hamburger Menu Button */}
          <button
            onClick={() => setSidebarOpen(true)}
            className="nav-button absolute left-0 top-1/2 -translate-y-1/2 p-2 text-white/60 hover:text-white transition-colors"
            aria-label="Open menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          {/* Right side buttons group */}
          <div className="fixed right-4 top-4 z-[100] flex items-center gap-1">
            {/* Google Drive Button */}
            <button
              onClick={() => setDriveOpen(true)}
              className="nav-button p-2 text-white/60 hover:text-white transition-colors invert-button"
              aria-label="Google Drive - PC Intakes 2025"
              title="Google Drive - PC Intakes 2025"
            >
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m8 5l3 3 3-3" />
              </svg>
            </button>
            
            {/* Help Button */}
            <button
              onClick={() => setHelpOpen(true)}
              className="nav-button p-2 text-white/60 hover:text-white transition-colors invert-button"
              aria-label="Help & Features"
              title="Help & Features"
            >
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </button>

          </div>

          <h1 className="text-4xl font-black mb-2">
            <span className="gradient-text">LegalMind AI</span>
          </h1>
          <p className="text-sm font-medium text-white/70 mb-1">
            Professional Legal Research Assistant
          </p>
          <p className="text-xs text-white/50 mb-1">
            Powered by Advanced Legal Intelligence
          </p>
          <p className="text-[10px] font-mono text-white/30">
            v2.0.1 Professional Edition
          </p>
        </div>

        {/* Messages Area */}
        <div className="chat-container mb-8 min-h-[60vh] flex flex-col relative">
          {/* Subtle glass header */}
          <div className="sticky top-0 z-10 px-4 py-3 flex items-center gap-3"
               style={{
                 background: 'rgba(0,0,0,0.25)',
                 backdropFilter: 'blur(16px) saturate(160%)',
                 WebkitBackdropFilter: 'blur(16px) saturate(160%)',
                 borderBottom: '1px solid rgba(255,255,255,0.12)'
               }}>
            <div className="flex-1 text-center">
              <span className="text-xs text-white/80 luxury-header" style={{fontWeight:500}}>Workspace · {currentChatId ? `case-${currentChatId.slice(-6)}` : 'new'}</span>
            </div>
            
            {/* Export Button */}
            {messages.length > 0 && (
              <div className="relative">
                <button
                  onClick={() => setExportMenuOpen(!exportMenuOpen)}
                  className="text-xs px-3 py-1.5 rounded-lg bg-white/10 border border-white/20 text-white hover:bg-white/15 transition-colors"
                  title="Export chat"
                >
                  EXPORT
                </button>
                {exportMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-20" onClick={() => setExportMenuOpen(false)} />
                    <div className="absolute right-0 top-full mt-1 bg-black/95 border border-white/20 rounded shadow-lg z-30 min-w-[140px]">
                      <button
                        onClick={() => handleExport('txt')}
                        className="w-full px-4 py-2 text-left text-xs hover:bg-white/10 transition-colors text-white"
                      >
                        📄 Text (.txt)
                      </button>
                      <button
                        onClick={() => handleExport('md')}
                        className="w-full px-4 py-2 text-left text-xs hover:bg-white/10 transition-colors text-white"
                      >
                        📝 Markdown (.md)
                      </button>
                      <button
                        onClick={() => handleExport('json')}
                        className="w-full px-4 py-2 text-left text-xs hover:bg-white/10 transition-colors text-white"
                      >
                        🔧 JSON (.json)
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            {loading && (
              <button
                onClick={handleStop}
                className="text-xs px-3 py-1.5 rounded-lg bg-white/10 border border-white/20 text-white hover:bg-white/15 transition-colors"
                title="Stop response"
              >
                STOP
              </button>
            )}
          </div>

          <div 
            className="flex-1 overflow-y-auto space-y-4 pb-8 px-4 pt-4 relative"
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            {/* Drag overlay */}
            {isDragging && (
              <div className="absolute inset-0 bg-red-900/20 backdrop-blur-sm border-4 border-dashed border-red-500/50 z-50 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-6xl mb-4">📎</div>
                  <p className="text-2xl font-bold text-white">Drop files here</p>
                  <p className="text-gray-300 mt-2">Release to attach files to your message</p>
                </div>
              </div>
            )}
            
            {messages.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <div className="w-full max-w-4xl space-y-6">
                  <div className="text-center space-y-3 mb-8">
                    <h2 className="text-2xl font-semibold text-white/90">New Mexico & Texas Employment Law</h2>
                    <p className="text-white/60">Specialized AI trained on NM & TX discrimination and employment law</p>
                  </div>
                  <LegalQuickActions 
                    onQuickPrompt={(prompt) => {
                      setMessage(prompt);
                      setTimeout(() => handleSendMessage(), 100);
                    }}
                  />
                </div>
              </div>
            ) : (
              messages.map((msg, idx) => {
                // Only show typing animation for the very last message if it was just added
                const isLastMessage = idx === messages.length - 1;
                const isNewMessage = isLastMessage && messages.length > previousMessageCountRef.current;
                const isFromHistory = !isNewMessage;
                const isLastUser = msg.role === 'user' && (idx === messages.length - 1 || (idx === messages.length - 2 && messages[messages.length - 1].role === 'assistant'));

                if (editIndex === idx) {
                  return (
                    <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} mb-6`}>
                      <div className={`chat-message max-w-[85%] rounded-2xl px-6 py-4 ${msg.role === 'user' ? 'user' : 'assistant'}`}>
                        <textarea
                          className="w-full bg-black/30 border border-white/20 rounded p-3 text-white resize-y min-h-[100px]"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                        />
                        <div className="mt-3 flex gap-2 justify-end">
                          <button onClick={cancelEdit} className="px-3 py-1.5 text-xs rounded bg-white/10 hover:bg-white/15 border border-white/20">Cancel</button>
                          <button onClick={saveEditAndRegenerate} className="px-3 py-1.5 text-xs rounded bg-red-900/50 hover:bg-red-900/70 border border-red-600/40 text-white">Save & Regenerate</button>
                        </div>
                      </div>
                    </div>
                  );
                }

                // Determine if this message should be redacted (adult personas + toggle)
                const isAdultPersona = [
                  'uncensored',
                  'uncle-ruckus',
                  'gin-rummy',
                  'ed-wuncler-3',
                  'thugnificent',
                ].includes(aiPersonality);
                const shouldRedact = msg.role === 'assistant' && redactAdult && isAdultPersona;

                return (
                  <ChatMessage
                    key={idx}
                    role={msg.role}
                    content={msg.content}
                    timestamp={msg.timestamp}
                    files={msg.files}
                    isFromHistory={isFromHistory}
                    onEdit={isLastUser ? () => startEditMessage(idx) : undefined}
                    redact={shouldRedact}
                  />
                );
              })
            )}
            
            {/* Show thinking animation when AI is processing */}
            {loading && <ThinkingAnimation />}
            
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="sticky bottom-8">
          <ChatInput
            message={message}
            setMessage={setMessage}
            onSend={handleSendMessage}
            loading={loading}
            attachedFiles={attachedFiles}
            onFileSelect={handleFileSelect}
            onRemoveFile={handleRemoveFile}
          />
        </div>
      </div>

  {/* Help Modal */}
  <HelpModal open={helpOpen} onClose={() => setHelpOpen(false)} />
  
  {/* Google Drive Connection Modal */}
  <DriveConnection isOpen={driveOpen} onClose={() => setDriveOpen(false)} />
  
  {/* File Modal for viewing and editing client files */}
  <FileModal
    file={selectedFile}
    mode={fileModalMode}
    isOpen={fileModalOpen}
    onClose={() => {
      setFileModalOpen(false);
      setSelectedFile(null);
    }}
    onSave={(content) => {
      // In a real implementation, this would save to the database
      console.log('Saving file content:', content);
      if (selectedFile) {
        selectedFile.content = content;
      }
      setFileModalOpen(false);
    }}
  />
    </div>
  );
}

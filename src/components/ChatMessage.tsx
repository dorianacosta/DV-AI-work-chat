'use client';

import React, { useState, useEffect, useRef, memo, type ReactNode, type HTMLAttributes } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { findClientFileById } from '../lib/client-database';

interface FileAttachment {
  name: string;
  size: number;
  type: string;
  data: string;
  url?: string;
}

interface ChatMessageProps {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: Date;
  onEdit?: () => void;
  isStreaming?: boolean;
  isFromHistory?: boolean; // Flag to indicate this is a loaded message, not a new one
  files?: FileAttachment[];
  redact?: boolean; // If true, blur assistant content until revealed
}

// File action handlers
const handleFileAction = (action: string, fileId: string, fileName?: string) => {
  console.log('File action triggered:', { action, fileId, fileName });
  
  try {
    const file = findClientFileById(fileId);
    if (!file) {
      console.error('File not found:', fileId);
      alert('Error: File not found');
      return;
    }

    console.log('File found:', file.fileName);

    switch (action) {
      case 'download':
        console.log('Starting download for:', fileName || file.fileName);
        
        // Determine file type and create appropriate blob
        const originalFileName = fileName || file.fileName;
        let mimeType = 'text/plain';
        let downloadFileName = originalFileName;
        let content = file.content;
        
        // Handle different file extensions
        if (originalFileName.toLowerCase().endsWith('.pdf')) {
          mimeType = 'application/pdf';
          // For PDF, we should ideally convert the content, but for now use plain text with .txt extension
          downloadFileName = originalFileName.replace(/\.pdf$/i, '.txt');
          mimeType = 'text/plain';
        } else if (originalFileName.toLowerCase().endsWith('.docx')) {
          // For DOCX files, save as .txt to avoid Word compatibility issues
          downloadFileName = originalFileName.replace(/\.docx$/i, '.txt');
          mimeType = 'text/plain';
        } else if (originalFileName.toLowerCase().endsWith('.doc')) {
          // For DOC files, save as .txt to avoid Word compatibility issues
          downloadFileName = originalFileName.replace(/\.doc$/i, '.txt');
          mimeType = 'text/plain';
        } else {
          // Default to .txt for safety
          if (!originalFileName.toLowerCase().endsWith('.txt')) {
            downloadFileName = originalFileName + '.txt';
          }
          mimeType = 'text/plain';
        }
        
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = downloadFileName;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        console.log('Download completed:', downloadFileName);
        break;
      
      case 'edit':
        console.log('Edit file:', fileId);
        // Open file editor modal
        window.dispatchEvent(new CustomEvent('editClientFile', { detail: { fileId, file } }));
        break;
      
      case 'view':
        console.log('View file:', fileId);
        // Open file viewer modal
        window.dispatchEvent(new CustomEvent('viewClientFile', { detail: { fileId, file } }));
        break;
        
      default:
        console.error('Unknown action:', action);
    }
  } catch (error) {
    console.error('Error in handleFileAction:', error);
    alert('Error processing file action');
  }
};

const ChatMessage = ({ role, content, timestamp, onEdit, isStreaming = false, isFromHistory = false, files, redact = false }: ChatMessageProps) => {
  const isUser = role === 'user';
  const [displayContent, setDisplayContent] = useState<string>(isUser ? content : '');
  const [isTyping, setIsTyping] = useState<boolean>(!isUser && !isStreaming && !isFromHistory);
  const [dots, setDots] = useState<string>('');
  const [showActions, setShowActions] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const messageRef = useRef<HTMLDivElement>(null);

  // Handle file action button clicks
  useEffect(() => {
    const handleFileActionClick = (e: Event) => {
      const target = e.target as HTMLElement;
      if (target.classList.contains('file-action-btn')) {
        e.preventDefault();
        e.stopPropagation();
        
        const action = target.getAttribute('data-action');
        const fileId = target.getAttribute('data-file-id');
        const fileName = target.getAttribute('data-file-name');
        
        if (action && fileId) {
          handleFileAction(action, fileId, fileName || undefined);
        }
      }
    };

    const messageElement = messageRef.current;
    if (messageElement) {
      messageElement.addEventListener('click', handleFileActionClick);
      return () => {
        messageElement.removeEventListener('click', handleFileActionClick);
      };
    }
  }, [displayContent]);

  const downloadFile = (file: FileAttachment) => {
    const byteCharacters = atob(file.data);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: file.type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getFileIcon = (type: string): string => {
    if (type.startsWith('image/')) return '🖼️';
    if (type === 'application/pdf') return '📕';
    if (type.includes('word') || type.includes('document')) return '📄';
    if (type.includes('sheet') || type.includes('excel')) return '📊';
    if (type.includes('presentation') || type.includes('powerpoint')) return '📊';
    if (type.includes('text')) return '📝';
    if (type.includes('zip') || type.includes('compressed')) return '📦';
    return '📎';
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
  };

  const dotIntervalRef = useRef<number | null>(null);
  const typingTimeoutRef = useRef<number | null>(null);
  const typingIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    // If from history, show content immediately without animation
    if (isFromHistory) {
      const t = window.setTimeout(() => {
        setDisplayContent(content);
        setIsTyping(false);
      }, 0);
      return () => window.clearTimeout(t);
    }

    // If streaming, just display content directly
    if (isStreaming) {
      // Use a timeout to avoid cascading renders
      const timer = window.setTimeout(() => {
        setDisplayContent(content);
        setIsTyping(false);
      }, 0);
      return () => window.clearTimeout(timer);
    }

    // If it's a user message, show immediately
    if (isUser) {
      return;
    }

    // Assistant typing flow (only for NEW messages)
    const initTimer = window.setTimeout(() => {
      setDisplayContent('');
      setIsTyping(true);
      setDots('');
    }, 0);

    // Loading dots
    dotIntervalRef.current = window.setInterval(() => {
      setDots(prev => (prev.length >= 3 ? '' : prev + '.'));
    }, 400) as unknown as number;

    // After a short delay, start typing characters safely
    typingTimeoutRef.current = window.setTimeout(() => {
      setIsTyping(false);
      const total = content ? content.length : 0;
      let idx = 0;

      typingIntervalRef.current = window.setInterval(() => {
        if (idx < total) {
          const ch = content.charAt(idx);
          if (typeof ch === 'string' && ch !== '') {
            setDisplayContent(prev => (prev ?? '') + ch);
          }
          idx += 1;
        } else {
          if (typingIntervalRef.current) {
            clearInterval(typingIntervalRef.current as unknown as number);
            typingIntervalRef.current = null;
          }
        }
      }, 20) as unknown as number; // Faster typing for better UX
    }, 500) as unknown as number; // Reduced initial delay

    return () => {
      window.clearTimeout(initTimer);
      if (dotIntervalRef.current) {
        clearInterval(dotIntervalRef.current as unknown as number);
        dotIntervalRef.current = null;
      }
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current as unknown as number);
        typingTimeoutRef.current = null;
      }
      if (typingIntervalRef.current) {
        clearInterval(typingIntervalRef.current as unknown as number);
        typingIntervalRef.current = null;
      }
    };
  }, [content, isUser, isStreaming, isFromHistory]);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(content);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div 
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-6 animate-fade-in group`}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <div className={`
        chat-message max-w-[85%] rounded-2xl px-6 py-4 relative
        ${isUser ? 'mr-2 user' : 'ml-2 assistant'}
        font-light tracking-wide text-white
      `} ref={messageRef}>
        {!isUser && isTyping ? (
          <p className="text-[16px] leading-relaxed">
            Loading{dots}
          </p>
        ) : (
          <div className={`markdown-content text-[17px] leading-[1.75] ${!isUser && redact && !revealed ? 'filter blur-sm select-none pointer-events-none' : ''}`}>
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeRaw]}
              components={{
                code({ className, children, ...props }: { className?: string; children?: ReactNode } & HTMLAttributes<HTMLElement>) {
                  const match = /language-(\w+)/.exec(className || '');
                  const codeString = String(children).replace(/\n$/, '');
                  const isInline = !match;
                  
                  return isInline ? (
                    <code className="bg-gray-600/70 text-red-200 px-1.5 py-0.5 rounded text-sm font-mono" {...props}>
                      {children}
                    </code>
                  ) : (
                    <div className="relative group/code my-4">
                      <div className="flex items-center justify-between bg-gray-700/80 px-4 py-2 rounded-t-lg">
                        <span className="text-xs text-gray-200 font-mono">{match[1]}</span>
                        <button
                          onClick={() => navigator.clipboard.writeText(codeString)}
                          className="text-xs text-gray-200 hover:text-white transition-colors"
                        >
                          Copy code
                        </button>
                      </div>
                      <pre className="bg-gray-800/90 p-4 rounded-b-lg overflow-x-auto">
                        <code className="text-[13.5px] font-mono text-gray-50" {...props}>
                          {children}
                        </code>
                      </pre>
                    </div>
                  );
                },
                p: ({ children }) => <p className="mb-4 last:mb-0">{children}</p>,
                ul: ({ children }) => <ul className="list-disc list-inside mb-4 space-y-2">{children}</ul>,
                ol: ({ children }) => <ol className="list-decimal list-inside mb-4 space-y-2">{children}</ol>,
                li: ({ children }) => <li className="ml-4">{children}</li>,
                h1: ({ children }) => <h1 className="text-2xl font-bold mb-4 mt-6 text-white">{children}</h1>,
                h2: ({ children }) => <h2 className="text-xl font-bold mb-3 mt-5 text-white">{children}</h2>,
                h3: ({ children }) => <h3 className="text-lg font-bold mb-2 mt-4 text-white">{children}</h3>,
                blockquote: ({ children }) => (
                  <blockquote className="border-l-4 border-gray-500 pl-4 italic my-4 text-gray-200">
                    {children}
                  </blockquote>
                ),
                table: ({ children }) => (
                  <div className="overflow-x-auto my-4">
                    <table className="min-w-full border border-gray-600">{children}</table>
                  </div>
                ),
                thead: ({ children }) => <thead className="bg-gray-800/80">{children}</thead>,
                tbody: ({ children }) => <tbody className="divide-y divide-gray-600">{children}</tbody>,
                tr: ({ children }) => <tr>{children}</tr>,
                th: ({ children }) => <th className="px-4 py-2 text-left font-semibold">{children}</th>,
                td: ({ children }) => <td className="px-4 py-2">{children}</td>,
                a: ({ children, href }) => {
                  // Handle custom file action links
                  if (href?.startsWith('download://') || href?.startsWith('edit://') || href?.startsWith('view://')) {
                    const match = href.match(/^(download|edit|view):\/\/(.+)$/);
                    if (match) {
                      const action = match[1];
                      const pathParts = match[2].split('/');
                      const fileId = pathParts[0];
                      const fileName = pathParts[1] ? decodeURIComponent(pathParts[1]) : undefined;
                      
                      return (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleFileAction(action, fileId, fileName);
                            return false;
                          }}
                          className="text-blue-400 hover:text-blue-300 underline cursor-pointer bg-transparent border-none p-0 font-inherit inline"
                        >
                          {children}
                        </button>
                      );
                    }
                  }
                  
                  // Regular external links
                  return (
                    <a href={href} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300 underline">
                      {children}
                    </a>
                  );
                },
              }}
            >
              {displayContent}
            </ReactMarkdown>
          </div>
        )}

        {/* Redaction overlay for assistant messages */}
        {!isUser && redact && !revealed && !isTyping && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="px-4 py-2 rounded-lg bg-red-900/60 border border-red-500/50 shadow-lg text-center max-w-[85%]">
              <p className="text-xs text-red-100 mb-2">18+ content hidden</p>
              <button
                onClick={() => setRevealed(true)}
                className="px-3 py-1.5 text-xs rounded bg-white/10 hover:bg-white/20 border border-white/20 text-white"
              >
                Reveal
              </button>
            </div>
          </div>
        )}

        {/* File Attachments */}
        {files && files.length > 0 && (
          <div className="mt-3 space-y-2">
            {files.map((file, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 p-3 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
              >
                <span className="text-2xl">{getFileIcon(file.type)}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{file.name}</p>
                  <p className="text-xs text-white/60">{formatFileSize(file.size)}</p>
                </div>
                <button
                  onClick={() => downloadFile(file)}
                  className="px-3 py-1.5 text-xs rounded bg-white/10 hover:bg-white/20 border border-white/10 transition-colors"
                >
                  Download
                </button>
              </div>
            ))}
          </div>
        )}
        
        {/* Action buttons */}
        {showActions && !isTyping && (
          <div className={`absolute ${isUser ? 'left-2' : 'right-2'} top-2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity`}>
            {isUser && onEdit && (
              <button
                onClick={onEdit}
                className="p-1.5 rounded-lg bg-gray-600/80 hover:bg-gray-500 transition-colors"
                title="Edit message"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </button>
            )}
            {!isUser && (
              <button
                onClick={copyToClipboard}
                className="p-1.5 rounded-lg bg-gray-600/80 hover:bg-gray-500 transition-colors"
                title="Copy to clipboard"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </button>
            )}
          </div>
        )}
        
        {timestamp && (
          <p className={`text-xs mt-3 ${isUser ? 'text-indigo-200' : 'text-gray-300'}`}>
            {timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </p>
        )}
      </div>
    </div>
  );
};

export default memo(ChatMessage);
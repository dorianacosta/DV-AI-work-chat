'use client';

import React, { useRef, useEffect, useState } from 'react';
import { PaperAirplaneIcon } from '@heroicons/react/24/outline';

interface ChatInputProps {
  message: string;
  setMessage: (message: string) => void;
  onSend: () => void;
  loading: boolean;
  attachedFiles?: File[];
  onFileSelect?: (files: File[]) => void;
  onRemoveFile?: (index: number) => void;
}

interface SpeechRecognitionEvent {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [index: number]: { transcript: string };
    };
  };
}

interface SpeechRecognitionType {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

export default function ChatInput({ message, setMessage, onSend, loading, attachedFiles = [], onFileSelect, onRemoveFile }: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const MAX_HEIGHT = 240; // px
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionType | null>(null);

  const autoResize = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const next = Math.min(el.scrollHeight, MAX_HEIGHT);
    el.style.height = `${next}px`;
    el.style.overflowY = el.scrollHeight > MAX_HEIGHT ? 'auto' : 'hidden';
  };

  useEffect(() => {
    autoResize();
  }, [message]);

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window !== 'undefined') {
      interface WindowWithSpeech extends Window {
        SpeechRecognition?: new () => SpeechRecognitionType;
        webkitSpeechRecognition?: new () => SpeechRecognitionType;
      }
      const win = window as unknown as WindowWithSpeech;
      const SpeechRecognition = win.SpeechRecognition || win.webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event: SpeechRecognitionEvent) => {
          let finalTranscript = '';

          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalTranscript += transcript + ' ';
            }
          }

          if (finalTranscript) {
            setMessage(message + finalTranscript);
          }
        };

        recognition.onerror = () => {
          setIsListening(false);
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recognition;
      }
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [message, setMessage]);

  const toggleVoiceInput = () => {
    if (!recognitionRef.current) {
      alert('Speech recognition is not supported in your browser. Please use Chrome, Edge, or Safari.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0 && onFileSelect) {
      onFileSelect(Array.from(files));
    }
    // Reset input to allow selecting same file again
    e.target.value = '';
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
  };

  return (
    <div className="chat-input-container relative w-full max-w-4xl mx-auto">
      {/* File attachments preview */}
      {attachedFiles.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2">
          {attachedFiles.map((file, idx) => (
            <div
              key={idx}
              className="flex items-center gap-2 px-3 py-1.5 bg-black/40 rounded text-sm"
              style={{ border: '1px solid rgba(var(--accent-rgb), 0.35)' }}
            >
              <span style={{ color: 'var(--custom-accent)' }}>📎</span>
              <span className="text-gray-300 max-w-[200px] truncate">{file.name}</span>
              <span className="text-gray-500 text-xs">({formatFileSize(file.size)})</span>
              <button
                onClick={() => onRemoveFile?.(idx)}
                className="ml-1 hover:opacity-80"
                style={{ color: 'var(--custom-accent)' }}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

   <div className="input-shell relative flex items-center rounded-2xl border"
     style={{ borderColor: 'rgba(255,255,255,0.18)' }}>
        <span className="pl-4 font-bold select-none" style={{ color: 'var(--custom-accent)' }}>&gt;</span>
        <textarea
          ref={textareaRef}
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            // next tick resize to include new content
            requestAnimationFrame(autoResize);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Ask about New Mexico or Texas employment law…"
          className="w-full px-3 py-4 bg-transparent text-gray-50 placeholder-gray-300 text-[16px] resize-none focus:outline-none"
          style={{ minHeight: '56px', maxHeight: `${MAX_HEIGHT}px`, height: '56px' }}
        />
        
        {/* File Attach Button */}
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={loading}
          className="mr-2 p-2.5 rounded-lg transition-colors border invert-button disabled:opacity-30 hover:scale-[1.02]"
          style={{
            background: 'rgba(var(--accent-rgb), 0.16)',
            color: 'var(--custom-accent)',
            borderColor: 'rgba(var(--accent-rgb), 0.35)'
          }}
          title="Attach files"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
          </svg>
        </button>
        
        {/* Voice Input Button */}
        <button
          onClick={toggleVoiceInput}
          disabled={loading}
          className={`mr-2 p-2.5 rounded-lg transition-colors border invert-button disabled:opacity-30 ${isListening ? 'animate-pulse' : ''}`}
          style={isListening ? {
            background: 'var(--custom-accent)',
            color: '#ffffff',
            borderColor: 'var(--custom-accent)'
          } : {
            background: 'rgba(var(--accent-rgb), 0.16)',
            color: 'var(--custom-accent)',
            borderColor: 'rgba(var(--accent-rgb), 0.35)'
          }}
          title={isListening ? 'Stop voice input' : 'Start voice input (speech-to-text)'}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
          </svg>
        </button>

        <button
          onClick={onSend}
          disabled={loading || (!message.trim() && attachedFiles.length === 0)}
          className="send-button mr-3 p-2.5 rounded-lg transition-all invert-button disabled:opacity-30 hover:scale-[1.02]"
          style={{
            background: 'rgba(var(--accent-rgb), 0.22)',
            color: 'var(--custom-accent)',
            border: '1px solid rgba(var(--accent-rgb), 0.40)'
          }}
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: 'var(--custom-accent)' }} />
          ) : (
            <PaperAirplaneIcon className="w-5 h-5" />
          )}
        </button>
      </div>
      
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        onChange={handleFileChange}
        className="hidden"
      />
      
      <div className="mt-2 text-xs text-gray-400 text-center font-mono">
        [ENTER] to send • [SHIFT + ENTER] for new line • 📎 Attach files • 🎤 Voice input available
      </div>
    </div>
  );
}


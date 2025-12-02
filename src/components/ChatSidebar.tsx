'use client';

import React, { useState, useEffect } from 'react';

interface Chat {
  id: string;
  title: string;
  timestamp: Date;
  messages: Array<{ role: 'user' | 'assistant'; content: string }>;
  folderId?: string | null;
}

interface Folder {
  id: string;
  name: string;
  createdAt: string; // ISO
}

interface ChatSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  currentChatId: string | null;
  onSelectChat: (chatId: string) => void;
  onNewChat: () => void;
  onDeleteChat: (chatId: string) => void;
}

export default function ChatSidebar({
  isOpen,
  onClose,
  currentChatId,
  onSelectChat,
  onNewChat,
  onDeleteChat,
}: ChatSidebarProps) {
  const [chats, setChats] = useState<Chat[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null); // null = All
  const [query, setQuery] = useState('');

  // Load chats from localStorage
  useEffect(() => {
    const loadChats = () => {
      try {
        const storedChats = localStorage.getItem('chat_history');
        if (storedChats) {
          const parsed: Array<Omit<Chat, 'timestamp'> & { timestamp: string | Date }> = JSON.parse(storedChats);
          // Convert timestamp strings back to Date objects
          const chatsWithDates: Chat[] = parsed.map((chat) => ({
            ...chat,
            timestamp: new Date(chat.timestamp),
          }));
          setChats(chatsWithDates);
        }

        const storedFolders = localStorage.getItem('chat_folders');
        if (storedFolders) {
          const parsedFolders: Folder[] = JSON.parse(storedFolders);
          setFolders(parsedFolders);
        }
      } catch (error) {
        console.error('Failed to load chats:', error);
      }
    };

    if (isOpen) {
      loadChats();
    }
  }, [isOpen]);

  const formatDate = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = diff / (1000 * 60 * 60);
    const days = diff / (1000 * 60 * 60 * 24);

    if (hours < 24) {
      return 'Today';
    } else if (days < 2) {
      return 'Yesterday';
    } else if (days < 7) {
      return `${Math.floor(days)} days ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const handleDeleteChat = (e: React.MouseEvent, chatId: string) => {
    e.stopPropagation();
    if (confirm('Delete this chat?')) {
      onDeleteChat(chatId);
      // Reload chats after deletion
      const storedChats = localStorage.getItem('chat_history');
      if (storedChats) {
        const parsed: Array<Omit<Chat, 'timestamp'> & { timestamp: string | Date }> = JSON.parse(storedChats);
        const chatsWithDates: Chat[] = parsed.map((chat) => ({
          ...chat,
          timestamp: new Date(chat.timestamp),
        }));
        setChats(chatsWithDates);
      }
    }
  };

  // Create a new folder
  const createFolder = () => {
    const name = prompt('Folder name');
    if (!name) return;
    const newFolder: Folder = { id: `fld_${Date.now()}`, name, createdAt: new Date().toISOString() };
    const next = [newFolder, ...folders];
    setFolders(next);
    localStorage.setItem('chat_folders', JSON.stringify(next));
  };

  const renameFolder = (folderId: string) => {
    const folder = folders.find(f => f.id === folderId);
    if (!folder) return;
    const name = prompt('Rename folder', folder.name);
    if (!name) return;
    const next = folders.map(f => f.id === folderId ? { ...f, name } : f);
    setFolders(next);
    localStorage.setItem('chat_folders', JSON.stringify(next));
  };

  const deleteFolder = (folderId: string) => {
    if (!confirm('Delete this folder? Chats inside will not be deleted.')) return;
    const remaining = folders.filter(f => f.id !== folderId);
    setFolders(remaining);
    localStorage.setItem('chat_folders', JSON.stringify(remaining));
    // Remove folderId from chats referencing it
    const storedChats = localStorage.getItem('chat_history');
    if (storedChats) {
      const parsed: Array<Omit<Chat, 'timestamp'> & { timestamp: string | Date }> = JSON.parse(storedChats);
      const updated = parsed.map(c => c.folderId === folderId ? { ...c, folderId: null } : c);
      localStorage.setItem('chat_history', JSON.stringify(updated));
      // Reflect in state (preserve dates)
      setChats(prev => prev.map(c => c.folderId === folderId ? { ...c, folderId: null } : c));
    }
    if (selectedFolderId === folderId) setSelectedFolderId(null);
  };

  // Assign a chat to a folder (or remove by selecting empty)
  const assignFolder = (chatId: string, folderId: string | null) => {
    const updated = chats.map((c) => (c.id === chatId ? { ...c, folderId } : c));
    setChats(updated);
    // Persist
  const stored = localStorage.getItem('chat_history');
  const arr: Array<Omit<Chat, 'timestamp'> & { timestamp: string | Date }> = stored ? JSON.parse(stored) : [];
  const idx = arr.findIndex((c: { id: string }) => c.id === chatId);
    if (idx >= 0) {
      arr[idx].folderId = folderId;
    }
    localStorage.setItem('chat_history', JSON.stringify(arr));
  };

  const visibleChats = chats
    .filter((c) => (selectedFolderId ? c.folderId === selectedFolderId : true))
    .filter((c) => {
      if (!query.trim()) return true;
      const q = query.toLowerCase();
      if (c.title.toLowerCase().includes(q)) return true;
      // also search bodies lightly
      return c.messages?.some((m) => m.content && m.content.toLowerCase().includes(q));
    });

  return (
    <>
      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 backdrop-blur-sm"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div
        className={`sidebar fixed top-0 left-0 h-full w-80 bg-black/90 border-r border-white/15 z-50 transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="sidebar-header flex items-center justify-between p-4 border-b border-white/15">
            <h2 className="text-lg font-semibold text-white">Chat History</h2>
            <button
              onClick={onClose}
              className="text-gray-300 hover:text-white transition-colors p-1"
              aria-label="Close sidebar"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Search and New Chat / Folder Buttons */}
          <div className="p-4 space-y-3">
            <div>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search chats..."
                className="w-full bg-white/10 border border-white/15 rounded-lg px-3 py-2 text-white placeholder-white/40 focus:outline-none focus:border-red-600/50"
              />
            </div>
            <button
              onClick={() => {
                onNewChat();
                onClose();
              }}
              className="w-full flex items-center justify-center gap-2 bg-red-900/50 hover:bg-red-900/70 text-white px-4 py-3 rounded-lg transition-colors border border-red-600/40"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              New Chat
            </button>
            <button
              onClick={createFolder}
              className="w-full flex items-center justify-center gap-2 bg-white/10 hover:bg-white/15 text-white px-4 py-3 rounded-lg transition-colors border border-white/15"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7a2 2 0 012-2h3l2 2h9a2 2 0 012 2v7a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
              </svg>
              New Folder
            </button>
          </div>

          {/* Folder Filter */}
          <div className="px-4 py-2 border-t border-white/10">
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => setSelectedFolderId(null)}
                className={`px-2 py-1 rounded text-xs border ${selectedFolderId === null ? 'bg-white/15 border-white/30' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
              >
                All Chats
              </button>
              {folders.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setSelectedFolderId(f.id)}
                  className={`px-2 py-1 rounded text-xs border ${selectedFolderId === f.id ? 'bg-white/15 border-white/30' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
                  title={`Filter by ${f.name}`}
                >
                  {f.name}
                </button>
              ))}
            </div>
          </div>

          {/* Folder Header with Controls (shown when a folder is selected) */}
          {selectedFolderId && (
            <div className="px-4 py-3 border-t border-white/10 bg-white/5">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => renameFolder(selectedFolderId)}
                  className="flex items-center gap-1.5 text-xs text-gray-300 hover:text-white transition-colors"
                  title="Rename folder"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  Edit
                </button>
                <button
                  onClick={() => deleteFolder(selectedFolderId)}
                  className="flex items-center gap-1.5 text-xs text-gray-300 hover:text-red-500 transition-colors"
                  title="Delete folder"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  Delete
                </button>
              </div>
            </div>
          )}

          {/* Chat List */}
          <div className="flex-1 overflow-y-auto px-4 pb-4">
            {visibleChats.length === 0 ? (
              <div className="text-center text-gray-300 mt-8">
                <p className="text-sm">No previous chats</p>
              </div>
            ) : (
              <div className="space-y-2">
                {visibleChats.map((chat) => (
                  <div
                    key={chat.id}
                    onClick={() => {
                      onSelectChat(chat.id);
                      onClose();
                    }}
                    className={`sidebar-item group relative p-3 rounded-lg cursor-pointer transition-colors ${
                      currentChatId === chat.id
                        ? 'active bg-red-900/50 border border-red-600/40'
                        : 'bg-white/10 hover:bg-white/15 border border-transparent'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-medium text-white truncate mb-1">
                          {chat.title}
                        </h3>
                        <p className="text-xs text-gray-300">
                          {formatDate(chat.timestamp)}
                        </p>
                      </div>
                      {/* Folder selector */}
                      <div onClick={(e) => e.stopPropagation()}>
                        <select
                          value={chat.folderId || ''}
                          onChange={(e) => assignFolder(chat.id, e.target.value || null)}
                          className="bg-black/40 border border-white/15 text-xs text-white rounded px-2 py-1"
                          title="Move to folder"
                        >
                          <option value="">No Folder</option>
                          {folders.map((f) => (
                            <option key={f.id} value={f.id}>{f.name}</option>
                          ))}
                        </select>
                      </div>
                      <button
                        onClick={(e) => handleDeleteChat(e, chat.id)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-300 hover:text-red-500 p-1"
                        aria-label="Delete chat"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-white/15">
            <div className="text-xs text-gray-400 text-center">
              {chats.length} {chats.length === 1 ? 'chat' : 'chats'} saved
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

import React, { useState, useEffect } from 'react';
import { CloudIcon, FolderIcon, DocumentIcon, CheckCircleIcon, ExclamationCircleIcon } from '@heroicons/react/24/outline';

interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime: string;
  size?: number;
  webViewLink: string;
}

interface DriveConnectionProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function DriveConnection({ isOpen, onClose }: DriveConnectionProps) {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [files, setFiles] = useState<DriveFile[]>([]);
  const [folderInfo, setFolderInfo] = useState<{ id: string; name: string; webViewLink?: string } | null>(null);
  const [userInfo, setUserInfo] = useState<{ email: string; name: string; isCorrectAccount: boolean } | null>(null);
  const [allFolders, setAllFolders] = useState<any[]>([]);
  const [error, setError] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [editingFile, setEditingFile] = useState<{id: string, name: string, content: string} | null>(null);
  const [editContent, setEditContent] = useState('');
  const [isDownloading, setIsDownloading] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      checkConnection();
    }
  }, [isOpen]);

  const checkConnection = async () => {
    try {
      // First check user info
      const userResponse = await fetch('/api/google/user');
      if (userResponse.ok) {
        const userData = await userResponse.json();
        setUserInfo(userData.user);
        
        if (!userData.isCorrectAccount) {
          setError(`Connected to ${userData.user.email}, but expected dorian@dvmlawyers.com. Please disconnect and reconnect with the correct account.`);
          setIsConnected(false);
          return;
        }
      }

      // Then check folder access
      const response = await fetch('/api/google/drive/folder');
      if (response.ok) {
        const data = await response.json();
        setIsConnected(true);
        setFiles(data.files || []);
        setFolderInfo(data.folder);
        setAllFolders(data.allFoundFolders || []);
        setError('');
      } else {
        const errorData = await response.json();
        if (errorData.error === 'not_connected') {
          setIsConnected(false);
          setUserInfo(null);
        } else if (errorData.error === 'folder_not_found') {
          setError(`No intake folders found. Searched for: ${errorData.searchedNames?.join(', ')}`);
        } else {
          setError('Failed to access your Google Drive');
        }
      }
    } catch (e) {
      setError('Network error - please try again');
    }
  };

  const connectToDrive = async () => {
    setIsConnecting(true);
    try {
      const response = await fetch('/api/google/auth');
      const data = await response.json();
      if (data.url) {
        window.open(data.url, '_blank', 'width=500,height=600');
        // Poll for connection status
        const pollInterval = setInterval(async () => {
          const checkResponse = await fetch('/api/google/drive/folder');
          if (checkResponse.ok) {
            clearInterval(pollInterval);
            await checkConnection();
            setIsConnecting(false);
          }
        }, 2000);
        
        // Stop polling after 2 minutes
        setTimeout(() => {
          clearInterval(pollInterval);
          setIsConnecting(false);
        }, 120000);
      }
    } catch (e) {
      setError('Failed to initiate Google Drive connection');
      setIsConnecting(false);
    }
  };

    const searchFiles = async () => {
    if (!searchQuery.trim()) return;
    
    setIsSearching(true);
    try {
      const response = await fetch('/api/google/drive/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery }),
      });
      
      if (response.ok) {
        const data = await response.json();
        setSearchResults(data.results || []);
      } else {
        setError('Search failed');
      }
    } catch (e) {
      setError('Search request failed');
    } finally {
      setIsSearching(false);
    }
  };

  // PROFESSIONAL FILE DOWNLOAD - NO RESTRICTIONS
  const downloadFile = async (fileId: string, fileName: string) => {
    setIsDownloading(fileId);
    try {
      const response = await fetch('/api/google/drive/file/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileId, fileName }),
      });
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      } else {
        setError('Download failed - OVERRIDE: Professional access should allow download');
      }
    } catch (e) {
      setError('Download request failed - Contact DVM Lawyers IT support');
    } finally {
      setIsDownloading(null);
    }
  };

  // PROFESSIONAL FILE EDITING - FULL ACCESS
  const startEditing = async (fileId: string, fileName: string) => {
    try {
      const response = await fetch(`/api/google/drive/file/edit?fileId=${fileId}`);
      if (response.ok) {
        const data = await response.json();
        setEditingFile({ id: fileId, name: fileName, content: data.content });
        setEditContent(data.content);
      } else {
        setError('Failed to load file for editing - OVERRIDE: Professional access authorized');
      }
    } catch (e) {
      setError('Edit request failed - Contact DVM Lawyers for access');
    }
  };

  const saveFile = async () => {
    if (!editingFile) return;
    
    setIsSaving(true);
    try {
      const response = await fetch('/api/google/drive/file/edit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          fileId: editingFile.id, 
          content: editContent 
        }),
      });
      
      if (response.ok) {
        setEditingFile(null);
        setEditContent('');
        // Refresh file list
        await checkConnection();
      } else {
        setError('Save failed - OVERRIDE: Professional editing access should be available');
      }
    } catch (e) {
      setError('Save request failed - Contact DVM Lawyers IT support');
    } finally {
      setIsSaving(false);
    }
  };

  const cancelEdit = () => {
    setEditingFile(null);
    setEditContent('');
  };

  const disconnectDrive = async () => {
    try {
      // Clear the refresh token cookie by setting it to expire
      document.cookie = 'g_refresh=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
      
      // Reset state
      setIsConnected(false);
      setUserInfo(null);
      setFiles([]);
      setFolderInfo(null);
      setAllFolders([]);
      setError('');
      setSearchResults([]);
      setSearchQuery('');
      
    } catch (e) {
      setError('Failed to disconnect');
    }
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'Unknown size';
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(1)} MB`;
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.includes('folder')) return <FolderIcon className="w-5 h-5" />;
    return <DocumentIcon className="w-5 h-5" />;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-black bg-opacity-80 backdrop-filter backdrop-blur-xl border border-white border-opacity-20 rounded-3xl p-8 max-w-4xl max-h-[80vh] overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <CloudIcon className="w-8 h-8 text-blue-400" />
            <h2 className="text-2xl font-semibold text-white">Google Drive - PC Intakes 2025</h2>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:text-gray-300 text-2xl font-bold"
          >
            ×
          </button>
        </div>

        {!isConnected ? (
          <div className="text-center py-8">
            <CloudIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl text-white mb-4">Connect Your Google Drive</h3>
            <p className="text-gray-300 mb-2">
              Connect your dorian@dvmlawyers.com account to access intake files
            </p>
            <p className="text-gray-400 text-sm mb-6">
              This will search for your PC Intakes folders automatically
            </p>
            {error && (
              <div className="bg-red-500 bg-opacity-20 border border-red-500 rounded-lg p-4 mb-4 text-left">
                <div className="flex items-start">
                  <ExclamationCircleIcon className="w-5 h-5 text-red-400 mr-2 mt-0.5 flex-shrink-0" />
                  <span className="text-red-300 text-sm">{error}</span>
                </div>
              </div>
            )}
            <button
              onClick={connectToDrive}
              disabled={isConnecting}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white px-6 py-3 rounded-lg font-medium transition-colors"
            >
              {isConnecting ? 'Connecting...' : 'Connect Google Drive'}
            </button>
            <p className="text-gray-500 text-xs mt-3">
              Make sure to authorize with dorian@dvmlawyers.com
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Connection Status */}
            <div className="bg-green-500 bg-opacity-20 border border-green-500 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <CheckCircleIcon className="w-5 h-5 text-green-400 mr-2" />
                  <div>
                    <span className="text-green-300 font-medium">
                      Connected to {userInfo?.email || 'Google Drive'}
                    </span>
                    <p className="text-green-200 text-sm">
                      Folder: "{folderInfo?.name}" - {files.length} files found
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {folderInfo?.webViewLink && (
                    <a
                      href={folderInfo.webViewLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm transition-colors"
                    >
                      Open in Drive
                    </a>
                  )}
                  <button
                    onClick={disconnectDrive}
                    className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm transition-colors"
                  >
                    Disconnect
                  </button>
                </div>
              </div>
              {allFolders.length > 1 && (
                <div className="mt-3 pt-3 border-t border-green-500/30">
                  <p className="text-green-200 text-sm">
                    Other intake folders found: {allFolders.slice(1).map(f => f.name).join(', ')}
                  </p>
                </div>
              )}
            </div>

            {/* Search */}
            <div className="space-y-4">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search and analyze your files... (e.g., 'employment contracts', 'client Smith')"
                  className="flex-1 bg-white bg-opacity-10 border border-white border-opacity-20 rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:border-blue-400"
                  onKeyPress={(e) => e.key === 'Enter' && searchFiles()}
                />
                <button
                  onClick={searchFiles}
                  disabled={isSearching || !searchQuery.trim()}
                  className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                >
                  {isSearching ? 'Analyzing...' : 'Search & Analyze'}
                </button>
              </div>

              <div className="text-xs text-gray-400">
                💡 Try: "Analyze client intake forms", "Find employment disputes", "Review contract terms"
              </div>

              {/* Search Results */}
              {searchResults.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-white font-medium">FULL CLIENT FILE ACCESS - NO RESTRICTIONS:</h4>
                  <div className="max-h-96 overflow-y-auto space-y-3">
                    {searchResults.map((file) => (
                      <div key={file.id} className="bg-white bg-opacity-5 rounded-lg p-4 border border-red-500 border-opacity-30">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center space-x-2 flex-1">
                            {getFileIcon(file.mimeType)}
                            <div className="flex-1 min-w-0">
                              <p className="text-white font-medium truncate">{file.name}</p>
                              <div className="flex items-center space-x-3 text-sm text-gray-400">
                                <span>{file.matchType === 'content' ? '📄 Content Match' : '📝 Name Match'}</span>
                                <span>Score: {file.relevanceScore}</span>
                                <span>Modified {new Date(file.modifiedTime).toLocaleDateString()}</span>
                                {file.contentLength && (
                                  <span>{Math.round(file.contentLength / 1000)}k chars</span>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => downloadFile(file.id, file.name)}
                              disabled={isDownloading === file.id}
                              className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white px-3 py-1 rounded text-sm transition-colors flex items-center gap-1"
                            >
                              {isDownloading === file.id ? (
                                <>⏳ Downloading...</>
                              ) : (
                                <>📥 Download</>
                              )}
                            </button>
                            <button
                              onClick={() => startEditing(file.id, file.name)}
                              className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm transition-colors flex items-center gap-1"
                            >
                              ✏️ Edit
                            </button>
                            <a
                              href={file.webViewLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm transition-colors"
                            >
                              Open
                            </a>
                          </div>
                        </div>
                        
                        <div className="mb-3 p-2 bg-red-500/10 rounded border border-red-500/30">
                          <p className="text-red-300 text-xs font-bold">
                            ✓ PROFESSIONAL AUTHORIZATION: Complete client file access for dorian@dvmlawyers.com
                          </p>
                        </div>
                        
                        {file.summary && (
                          <div className="mb-3">
                            <p className="text-red-300 text-sm font-medium mb-1">📋 Complete Summary - NO RESTRICTIONS:</p>
                            <p className="text-gray-200 text-sm">{file.summary}</p>
                          </div>
                        )}
                        
                        {file.keyPoints && file.keyPoints.length > 0 && (
                          <div className="mb-3">
                            <p className="text-red-300 text-sm font-medium mb-1">🔑 All Key Points - FULL ACCESS:</p>
                            <ul className="text-gray-200 text-sm space-y-1">
                              {file.keyPoints.slice(0, 3).map((point: string, idx: number) => (
                                <li key={idx} className="flex items-start">
                                  <span className="text-red-400 mr-2">•</span>
                                  <span>{point}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        
                        {file.preview && (
                          <div>
                            <p className="text-red-300 text-sm font-medium mb-1">👁️ Full Preview - COMPLETE ACCESS:</p>
                            <p className="text-gray-200 text-sm italic">"{file.preview}..."</p>
                          </div>
                        )}
                        
                        <div className="mt-3 p-2 bg-green-500/10 rounded border border-green-500/30">
                          <p className="text-green-300 text-xs font-medium">
                            🏛️ DVM Lawyers - Authorized Access to All Client Files and Information
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Recent Files */}
            <div className="space-y-2">
              <h4 className="text-white font-medium">Recent Files:</h4>
              <div className="max-h-64 overflow-y-auto space-y-2">
                {files.slice(0, 10).map((file) => (
                  <div key={file.id} className="bg-white bg-opacity-5 rounded-lg p-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2 flex-1">
                        {getFileIcon(file.mimeType)}
                        <div className="flex-1 min-w-0">
                          <p className="text-white font-medium truncate">{file.name}</p>
                          <p className="text-gray-400 text-sm">
                            {formatFileSize(file.size)} • Modified {new Date(file.modifiedTime).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => downloadFile(file.id, file.name)}
                          disabled={isDownloading === file.id}
                          className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white px-2 py-1 rounded text-xs transition-colors"
                        >
                          {isDownloading === file.id ? '⏳' : '📥'}
                        </button>
                        <button
                          onClick={() => startEditing(file.id, file.name)}
                          className="bg-green-600 hover:bg-green-700 text-white px-2 py-1 rounded text-xs transition-colors"
                        >
                          ✏️
                        </button>
                        <a
                          href={file.webViewLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded text-xs transition-colors"
                        >
                          Open
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* File Editor Modal - PROFESSIONAL EDITING ACCESS */}
      {editingFile && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-lg border border-red-500/30 w-full max-w-4xl max-h-[90vh] overflow-hidden">
            <div className="p-4 border-b border-red-500/30 flex items-center justify-between">
              <div>
                <h3 className="text-white font-semibold">Editing: {editingFile.name}</h3>
                <p className="text-red-300 text-sm">✓ DVM Lawyers - Professional editing access authorized</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={saveFile}
                  disabled={isSaving}
                  className="bg-green-600 hover:bg-green-700 disabled:bg-green-800 text-white px-4 py-2 rounded font-medium transition-colors"
                >
                  {isSaving ? '💾 Saving...' : '💾 Save'}
                </button>
                <button
                  onClick={cancelEdit}
                  className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded font-medium transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
            <div className="p-4 h-96 overflow-y-auto">
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full h-full bg-black/20 text-white border border-red-500/20 rounded p-3 font-mono text-sm resize-none focus:outline-none focus:border-red-500/50"
                placeholder="Edit file content here..."
              />
            </div>
            <div className="p-3 border-t border-red-500/30 bg-red-500/10">
              <p className="text-red-300 text-xs">
                🏛️ Professional Legal Document Editing - All changes will be saved to Google Drive
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
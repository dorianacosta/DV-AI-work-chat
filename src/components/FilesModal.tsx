"use client";

import React, { useState } from "react";

type DriveFile = {
  id: string;
  name: string;
  mimeType: string;
  modifiedTime?: string;
  size?: string;
  webViewLink?: string;
};

type Props = {
  open: boolean;
  onClose: () => void;
};

export default function FilesModal({ open, onClose }: Props) {
  const [loading, setLoading] = useState(false);
  const [files, setFiles] = useState<DriveFile[]>([]);
  const [error, setError] = useState<string>("");
  const [folderName, setFolderName] = useState<string>("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewName, setPreviewName] = useState<string>("");

  async function loadFiles() {
    setLoading(true);
    setError("");
    setFiles([]);
    try {
      const res = await fetch("/api/google/drive/folder");
      if (res.status === 401) {
        setError("Not connected to Google Drive. Go to Settings → Google Drive to connect.");
        return;
      }
      if (res.status === 404) {
        const data = await res.json();
        setError(`Folder "${data.folderName || '2025 new pc'}" not found in your Drive.`);
        return;
      }
      if (!res.ok) {
        throw new Error("Failed to fetch folder files");
      }
      const data = await res.json();
      setFolderName(data.folder?.name || "2025 new pc");
      setFiles(data.files || []);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Unknown error";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      {/* Modal */}
      <div className="fixed inset-x-0 top-1/2 -translate-y-1/2 z-50 mx-auto w-[94vw] max-w-2xl rounded-2xl border border-white/15 bg-black/95 shadow-2xl flex flex-col max-h-[80vh]">
        <div className="p-5 border-b border-white/10 flex items-center justify-between flex-shrink-0">
          <div>
            <h3 className="text-base font-semibold">2025 New PC Files</h3>
            {folderName && <p className="text-xs text-white/60 mt-1">From: {folderName}</p>}
          </div>
          <button onClick={onClose} className="text-white/60 hover:text-white" aria-label="Close files">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-5 flex-1 overflow-y-auto">
          {!loading && files.length === 0 && !error && (
            <div className="text-center py-8">
              <p className="text-white/60 text-sm mb-4">Click below to load files from your &ldquo;2025 new pc&rdquo; folder.</p>
              <button
                onClick={loadFiles}
                className="px-4 py-2 text-sm rounded bg-emerald-600 hover:bg-emerald-500"
              >
                Load Files
              </button>
            </div>
          )}

          {loading && (
            <div className="text-center py-8 text-white/60 text-sm">Loading files...</div>
          )}

          {error && (
            <div className="text-center py-8">
              <p className="text-red-400 text-sm mb-4">{error}</p>
              <button
                onClick={loadFiles}
                className="px-4 py-2 text-sm rounded bg-white/10 hover:bg-white/20"
              >
                Retry
              </button>
            </div>
          )}

          {files.length > 0 && (
            <>
              <div className="mb-4 p-3 rounded bg-blue-500/10 border border-blue-500/20">
                <p className="text-xs text-blue-200">
                  <strong>Vector DB Placeholder:</strong> When you connect your vector database, these files will be indexed for semantic search and retrieval.
                </p>
              </div>
              <div className="space-y-2">
                {files.map((file) => {
                  const isPreviewable = 
                    file.mimeType.startsWith('image/') ||
                    file.mimeType === 'application/pdf' ||
                    file.mimeType.includes('document') ||
                    file.mimeType.includes('spreadsheet') ||
                    file.mimeType.includes('presentation');

                  return (
                    <div
                      key={file.id}
                      className="p-3 rounded bg-white/5 hover:bg-white/10 border border-white/10 transition-colors"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{file.name}</p>
                          <div className="flex items-center gap-2 mt-1 text-xs text-white/50">
                            <span className="truncate">{getFileTypeIcon(file.mimeType)} {getFileType(file.mimeType)}</span>
                            {file.size && <span>• {formatBytes(file.size)}</span>}
                            {file.modifiedTime && <span>• {new Date(file.modifiedTime).toLocaleDateString()}</span>}
                          </div>
                        </div>
                        <div className="flex gap-2 flex-shrink-0">
                          {isPreviewable && file.webViewLink && (
                            <button
                              onClick={() => {
                                setPreviewUrl(file.webViewLink || null);
                                setPreviewName(file.name);
                              }}
                              className="px-3 py-1.5 text-xs rounded bg-blue-900/40 hover:bg-blue-900/60 border border-blue-600/40 text-white"
                            >
                              Preview
                            </button>
                          )}
                          {file.webViewLink && (
                            <a
                              href={file.webViewLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1.5 text-xs rounded bg-white/10 hover:bg-white/20 border border-white/10"
                            >
                              Open
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        <div className="p-5 border-t border-white/10 flex items-center justify-end gap-2 flex-shrink-0">
          <button onClick={onClose} className="px-3 py-2 text-sm rounded bg-white/5 hover:bg-white/10 border border-white/10">Close</button>
        </div>
      </div>

      {/* Preview Modal */}
      {previewUrl && (
        <>
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm" onClick={() => setPreviewUrl(null)} />
          <div className="fixed inset-4 z-50 bg-black/95 rounded-2xl border border-white/15 shadow-2xl flex flex-col">
            <div className="p-4 border-b border-white/10 flex items-center justify-between flex-shrink-0">
              <div>
                <h3 className="text-base font-semibold truncate">{previewName}</h3>
                <p className="text-xs text-white/60 mt-1">Google Drive Preview</p>
              </div>
              <button onClick={() => setPreviewUrl(null)} className="text-white/60 hover:text-white" aria-label="Close preview">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="flex-1 overflow-hidden p-4">
              <iframe
                src={previewUrl}
                className="w-full h-full rounded border border-white/10"
                title={previewName}
              />
            </div>
          </div>
        </>
      )}
    </>
  );
}

function formatBytes(bytes: string | number): string {
  const num = typeof bytes === "string" ? parseInt(bytes, 10) : bytes;
  if (isNaN(num) || num === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(num) / Math.log(k));
  return `${(num / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
}

function getFileTypeIcon(mimeType: string): string {
  if (mimeType.startsWith('image/')) return '🖼️';
  if (mimeType === 'application/pdf') return '📕';
  if (mimeType.includes('document') || mimeType.includes('word')) return '📄';
  if (mimeType.includes('spreadsheet') || mimeType.includes('excel')) return '📊';
  if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return '📊';
  if (mimeType.includes('video')) return '🎥';
  if (mimeType.includes('audio')) return '🎵';
  if (mimeType.includes('zip') || mimeType.includes('compressed')) return '📦';
  return '📁';
}

function getFileType(mimeType: string): string {
  if (mimeType.startsWith('image/')) return 'Image';
  if (mimeType === 'application/pdf') return 'PDF';
  if (mimeType.includes('document') || mimeType.includes('word')) return 'Document';
  if (mimeType.includes('spreadsheet') || mimeType.includes('excel')) return 'Spreadsheet';
  if (mimeType.includes('presentation') || mimeType.includes('powerpoint')) return 'Presentation';
  if (mimeType.includes('video')) return 'Video';
  if (mimeType.includes('audio')) return 'Audio';
  if (mimeType.includes('zip') || mimeType.includes('compressed')) return 'Archive';
  if (mimeType.includes('text')) return 'Text';
  return 'File';
}

'use client';

import React, { useState, useEffect } from 'react';
import { ClientFile } from '../lib/client-database';

interface FileModalProps {
  file: ClientFile | null;
  mode: 'view' | 'edit';
  isOpen: boolean;
  onClose: () => void;
  onSave?: (content: string) => void;
}

export const FileModal: React.FC<FileModalProps> = ({ file, mode, isOpen, onClose, onSave }) => {
  const [editContent, setEditContent] = useState('');
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    if (file) {
      setEditContent(file.content);
      setHasChanges(false);
    }
  }, [file]);

  const handleContentChange = (newContent: string) => {
    setEditContent(newContent);
    setHasChanges(newContent !== file?.content);
  };

  const handleSave = () => {
    if (file && onSave && hasChanges) {
      onSave(editContent);
      setHasChanges(false);
    }
  };

  const handleDownload = () => {
    if (!file) return;
    
    const blob = new Blob([editContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    
    // Convert filename to .txt extension for safety
    let downloadName = file.fileName;
    if (downloadName.toLowerCase().endsWith('.docx')) {
      downloadName = downloadName.replace(/\.docx$/i, '.txt');
    } else if (downloadName.toLowerCase().endsWith('.pdf')) {
      downloadName = downloadName.replace(/\.pdf$/i, '.txt');
    } else if (!downloadName.toLowerCase().endsWith('.txt')) {
      downloadName = downloadName + '.txt';
    }
    
    link.download = downloadName;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (!isOpen || !file) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-lg border border-red-500/30 w-full max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-red-500/30 flex items-center justify-between bg-red-500/10">
          <div>
            <h2 className="text-xl font-bold text-white">
              {mode === 'edit' ? 'Edit File' : 'View File'}: {file.fileName}
            </h2>
            <p className="text-red-300 text-sm">
              Client: {file.clientName} | Case: {file.caseType} | Status: {file.caseStatus}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleDownload}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-medium transition-colors"
            >
              Download
            </button>
            {mode === 'edit' && hasChanges && (
              <button
                onClick={handleSave}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded font-medium transition-colors"
              >
                Save Changes
              </button>
            )}
            <button
              onClick={onClose}
              className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded font-medium transition-colors"
            >
              Close
            </button>
          </div>
        </div>

        {/* File Info Panel */}
        <div className="p-4 bg-red-500/10 border-b border-red-500/30">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-red-300 font-medium">Case Type:</span>
              <p className="text-white">{file.caseType}</p>
            </div>
            <div>
              <span className="text-red-300 font-medium">Status:</span>
              <p className="text-white">{file.caseStatus}</p>
            </div>
            <div>
              <span className="text-red-300 font-medium">File Type:</span>
              <p className="text-white">{file.fileType}</p>
            </div>
            <div>
              <span className="text-red-300 font-medium">Last Modified:</span>
              <p className="text-white">{file.lastModified}</p>
            </div>
          </div>
          
          {file.summary && (
            <div className="mt-3">
              <span className="text-red-300 font-medium">Summary:</span>
              <p className="text-gray-300 text-sm mt-1">{file.summary}</p>
            </div>
          )}

          {file.keyPoints && file.keyPoints.length > 0 && (
            <div className="mt-3">
              <span className="text-red-300 font-medium">Key Points:</span>
              <ul className="text-gray-300 text-sm mt-1 list-disc list-inside">
                {file.keyPoints.slice(0, 5).map((point, index) => (
                  <li key={index}>{point}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-hidden">
          {mode === 'edit' ? (
            <div className="h-full p-4">
              <textarea
                value={editContent}
                onChange={(e) => handleContentChange(e.target.value)}
                className="w-full h-full bg-black/20 text-white border border-red-500/20 rounded p-3 font-mono text-sm resize-none focus:outline-none focus:border-red-500/50"
                placeholder="Edit file content..."
              />
            </div>
          ) : (
            <div className="h-full overflow-y-auto p-4">
              <pre className="text-gray-300 text-sm whitespace-pre-wrap font-mono leading-relaxed">
                {file.content}
              </pre>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-red-500/30 bg-green-500/10">
          <div className="flex justify-between items-center">
            <p className="text-green-300 text-xs">
              DVM Lawyers Internal System - Professional client file access
            </p>
            {mode === 'edit' && hasChanges && (
              <p className="text-yellow-300 text-xs">
                * Unsaved changes
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FileModal;
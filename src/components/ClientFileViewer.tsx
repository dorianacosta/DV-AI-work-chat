import React, { useState } from 'react';
import { ClientFile } from '../lib/client-database';

interface ClientFileViewerProps {
  file: ClientFile;
  onClose: () => void;
}

export const ClientFileViewer: React.FC<ClientFileViewerProps> = ({ file, onClose }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(file.content);

  const downloadFile = () => {
    const blob = new Blob([file.content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const saveFile = () => {
    // In a real implementation, this would save to the database/backend
    console.log('Saving file:', file.id, editContent);
    setIsEditing(false);
    // Update the file content in the database
    file.content = editContent;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gray-900 rounded-lg border border-red-500/30 w-full max-w-6xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-red-500/30 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">{file.fileName}</h2>
            <p className="text-red-300 text-sm">Client: {file.clientName} | Case: {file.caseType}</p>
            <p className="text-gray-400 text-xs">
              ✅ DVM Lawyers Professional Access | Created by: {file.createdBy} | Modified: {file.lastModified}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={downloadFile}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-medium transition-colors"
            >
              📥 Download
            </button>
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded font-medium transition-colors"
            >
              {isEditing ? '👁️ View' : '✏️ Edit'}
            </button>
            {isEditing && (
              <button
                onClick={saveFile}
                className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded font-medium transition-colors"
              >
                💾 Save
              </button>
            )}
            <button
              onClick={onClose}
              className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded font-medium transition-colors"
            >
              ✕ Close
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
              <span className="text-red-300 font-medium">Legal Terms:</span>
              <p className="text-white text-xs">{file.legalTerms.slice(0, 3).join(', ')}</p>
            </div>
            <div>
              <span className="text-red-300 font-medium">Key Dates:</span>
              <p className="text-white text-xs">{file.dates.slice(0, 2).join(', ')}</p>
            </div>
          </div>
          
          {file.summary && (
            <div className="mt-3">
              <span className="text-red-300 font-medium">Summary:</span>
              <p className="text-gray-300 text-sm mt-1">{file.summary}</p>
            </div>
          )}
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-hidden">
          {isEditing ? (
            <div className="h-96 p-4">
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full h-full bg-black/20 text-white border border-red-500/20 rounded p-3 font-mono text-sm resize-none focus:outline-none focus:border-red-500/50"
                placeholder="Edit file content..."
              />
            </div>
          ) : (
            <div className="h-96 overflow-y-auto p-4">
              <pre className="text-gray-300 text-sm whitespace-pre-wrap font-mono leading-relaxed">
                {file.content}
              </pre>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-red-500/30 bg-green-500/10">
          <p className="text-green-300 text-xs">
            🏛️ DVM Lawyers Internal System - Professional client file access authorized for dorian@dvmlawyers.com
          </p>
        </div>
      </div>
    </div>
  );
};

export default ClientFileViewer;
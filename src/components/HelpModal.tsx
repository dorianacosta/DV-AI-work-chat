"use client";

import React from "react";

type Props = {
  open: boolean;
  onClose: () => void;
};

export default function HelpModal({ open, onClose }: Props) {
  if (!open) return null;

  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-x-0 top-1/2 -translate-y-1/2 z-50 mx-auto w-[94vw] max-w-3xl rounded-2xl border border-white/15 bg-black/95 shadow-2xl flex flex-col max-h-[85vh]">
        <div className="p-5 border-b border-white/10 flex items-center justify-between flex-shrink-0">
          <h3 className="text-lg font-semibold">Legal Workspace Guide</h3>
          <button onClick={onClose} className="text-white/60 hover:text-white" aria-label="Close help">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            {/* Legal Research */}
            <section>
              <h4 className="text-base font-semibold text-white/90 mb-2 flex items-center gap-2">
                ⚖️ Legal Research & Analysis
              </h4>
              <p className="text-sm text-white/70 mb-2">
                Advanced AI assistance for legal research, case analysis, and document review.
              </p>
              <ul className="text-sm text-white/60 space-y-1 list-disc list-inside">
                <li>Choose from specialized legal AI personalities</li>
                <li>Upload documents for analysis and review</li>
                <li>Get case law citations and precedent research</li>
                <li>Request contract analysis and red-lining</li>
              </ul>
            </section>

            {/* AI Personalities */}
            <section className="border-t border-white/10 pt-6">
              <h4 className="text-base font-semibold text-white/90 mb-2 flex items-center gap-2">
                👥 Legal AI Specialists
              </h4>
              <p className="text-sm text-white/70 mb-2">
                Select the appropriate AI personality for your legal needs.
              </p>
              <ul className="text-sm text-white/60 space-y-1 list-disc list-inside">
                <li><strong>Senior Partner:</strong> 35+ years experience, Supreme Court arguments</li>
                <li><strong>Litigation Specialist:</strong> Trial attorney, courtroom expertise</li>
                <li><strong>Corporate Counsel:</strong> Business law, compliance, M&A</li>
                <li><strong>Legal Researcher:</strong> Scholarly analysis, precedent research</li>
                <li><strong>Paralegal Specialist:</strong> Procedures, deadlines, documentation</li>
                <li><strong>Associate Attorney:</strong> Research, writing, case analysis</li>
              </ul>
            </section>

            {/* Export Chat */}
            <section className="border-t border-white/10 pt-6">
              <h4 className="text-base font-semibold text-white/90 mb-2 flex items-center gap-2">
                💾 Export Case Files
              </h4>
              <p className="text-sm text-white/70 mb-2">
                Save conversations for client files, case notes, or documentation.
              </p>
              <ul className="text-sm text-white/60 space-y-1 list-disc list-inside">
                <li>Click <strong>EXPORT</strong> button in workspace header</li>
                <li><strong>Text (.txt):</strong> Plain text format for case files</li>
                <li><strong>Markdown (.md):</strong> Formatted with headers</li>
                <li><strong>JSON (.json):</strong> Structured data export</li>
                <li>Includes timestamps and full conversation</li>
              </ul>
            </section>

            {/* Drive Files */}
            <section className="border-t border-white/10 pt-6">
              <h4 className="text-base font-semibold text-white/90 mb-2 flex items-center gap-2">
                📁 Google Drive Integration - PC Intakes 2025
              </h4>
              <p className="text-sm text-white/70 mb-2">
                Connect your "PC Intakes 2025" folder for AI-powered search and analysis.
              </p>
              <ul className="text-sm text-white/60 space-y-1 list-disc list-inside">
                <li>Click the cloud icon in header to connect your Google Drive</li>
                <li>AI automatically searches your PC Intakes 2025 folder when you ask questions</li>
                <li>Ask: "Find documents about [topic]" or "Show me files from [date]"</li>
                <li>AI provides context from your actual documents in responses</li>
                <li>View and open files directly from the Drive connection panel</li>
                <li>Search by filename or document content for precise results</li>
              </ul>
            </section>

            {/* Chat Organization */}
            <section className="border-t border-white/10 pt-6">
              <h4 className="text-base font-semibold text-white/90 mb-2 flex items-center gap-2">
                🗂️ Chat Folders & Organization
              </h4>
              <p className="text-sm text-white/70 mb-2">
                Organize conversations by client, case, or project.
              </p>
              <ul className="text-sm text-white/60 space-y-1 list-disc list-inside">
                <li>Open sidebar (hamburger menu) → <strong>New Folder</strong></li>
                <li>Create folders: Clients, Cases, Projects, etc.</li>
                <li>Assign chats to folders using dropdown</li>
                <li>Filter view by clicking folder name</li>
                <li>Search across all chats or within folders</li>
              </ul>
            </section>

            {/* Keyboard Shortcuts */}
            <section className="border-t border-white/10 pt-6">
              <h4 className="text-base font-semibold text-white/90 mb-2 flex items-center gap-2">
                ⌨️ Keyboard Shortcuts
              </h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/70">New Chat</span>
                  <kbd className="px-2 py-1 bg-white/10 rounded border border-white/20 text-xs font-mono">Ctrl+N</kbd>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/70">Export Chat</span>
                  <kbd className="px-2 py-1 bg-white/10 rounded border border-white/20 text-xs font-mono">Ctrl+E</kbd>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/70">Show Help</span>
                  <kbd className="px-2 py-1 bg-white/10 rounded border border-white/20 text-xs font-mono">Ctrl+/</kbd>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/70">Send Message</span>
                  <kbd className="px-2 py-1 bg-white/10 rounded border border-white/20 text-xs font-mono">Enter</kbd>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/70">New Line</span>
                  <kbd className="px-2 py-1 bg-white/10 rounded border border-white/20 text-xs font-mono">Shift+Enter</kbd>
                </div>
              </div>
            </section>

            {/* Tips */}
            <section className="border-t border-white/10 pt-6">
              <h4 className="text-base font-semibold text-white/90 mb-2 flex items-center gap-2">
                💡 Pro Tips
              </h4>
              <ul className="text-sm text-white/60 space-y-2 list-disc list-inside">
                <li>Use voice input while reviewing documents for faster note-taking</li>
                <li>Create a folder for each client to keep conversations organized</li>
                <li>Export important chats to PDF before closing cases</li>
                <li>Quick Actions save time on repetitive tasks</li>
                <li>Connect Google Drive to access shared office files instantly</li>
              </ul>
            </section>
          </div>
        </div>

        <div className="p-5 border-t border-white/10 flex items-center justify-end gap-2 flex-shrink-0">
          <button onClick={onClose} className="px-4 py-2 text-sm rounded bg-white/10 hover:bg-white/15 border border-white/10">
            Got it!
          </button>
        </div>
      </div>
    </>
  );
}

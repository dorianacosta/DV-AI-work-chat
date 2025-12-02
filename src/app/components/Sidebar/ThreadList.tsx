'use client';

import React from 'react';

export default function ThreadList() {
  // Minimal placeholder UI so imports referencing this component don't fail.
  const threads = [
    { id: '1', title: 'Welcome thread', last: 'Say hi to start a conversation' },
    { id: '2', title: 'Project notes', last: 'Discussion about vector DB integration' },
  ];

  return (
    <aside className="w-72 bg-zinc-900/60 backdrop-blur-lg rounded-xl p-4 text-sm text-zinc-200">
      <div className="mb-4 text-xs text-zinc-400">Threads</div>
      <ul className="space-y-2">
        {threads.map((t) => (
          <li key={t.id} className="p-3 rounded-lg hover:bg-zinc-800/40 transition-colors cursor-pointer">
            <div className="font-medium text-white">{t.title}</div>
            <div className="text-xs text-zinc-400 mt-1">{t.last}</div>
          </li>
        ))}
      </ul>
    </aside>
  );
}

'use client';

import React from 'react';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';

interface SearchBarProps {
  query: string;
  setQuery: (query: string) => void;
  onSearch: () => void;
  loading: boolean;
}

export default function SearchBar({ query, setQuery, onSearch, loading }: SearchBarProps) {
  return (
    <div className="flex items-center w-full max-w-3xl mx-auto bg-white/80 backdrop-blur-lg rounded-2xl shadow-lg border border-gray-200/50 transition-all duration-200 hover:shadow-xl">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search your vector database..."
        className="flex-1 px-6 py-4 bg-transparent text-gray-800 placeholder-gray-400 text-lg focus:outline-none"
        onKeyPress={(e) => e.key === 'Enter' && onSearch()}
      />
      <button
        onClick={onSearch}
        disabled={loading}
        className="mr-2 p-3 rounded-xl bg-linear-to-r from-indigo-500 to-purple-600 text-white hover:from-indigo-600 hover:to-purple-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? (
          <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
        ) : (
          <MagnifyingGlassIcon className="w-6 h-6" />
        )}
      </button>
    </div>
  );
}
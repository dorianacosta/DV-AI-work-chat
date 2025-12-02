'use client';

import React from 'react';

interface ResultCardProps {
  result: {
    text: string;
    similarity: number;
    metadata?: Record<string, string | number | boolean>;
  };
}

export default function ResultCard({ result }: ResultCardProps) {
  return (
    <div className="w-full bg-white/80 backdrop-blur-lg rounded-xl p-6 shadow-sm border border-gray-200/50 transition-all duration-200 hover:shadow-md">
      <div className="prose prose-gray max-w-none">
        <p className="text-gray-800 text-lg leading-relaxed">{result.text}</p>
      </div>
      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="text-sm text-gray-500">
            Similarity: {(result.similarity * 100).toFixed(2)}%
          </div>
        </div>
        {result.metadata && (
          <div className="flex flex-wrap gap-2">
            {Object.entries(result.metadata).map(([key, value]) => (
              <span
                key={key}
                className="px-2 py-1 text-xs rounded-md bg-gray-100 text-gray-600"
              >
                {key}: {value}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
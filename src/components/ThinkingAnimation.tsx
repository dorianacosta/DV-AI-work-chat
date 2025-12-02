'use client';

import React from 'react';

interface ThinkingAnimationProps {
  className?: string;
}

const ThinkingAnimation: React.FC<ThinkingAnimationProps> = ({ className = '' }) => {
  return (
    <div className={`flex items-center justify-start mb-6 ${className}`}>
      <div className="chat-message assistant thinking-message">
        <div className="flex items-center gap-3">
          <div className="thinking-avatar">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-red-600 to-red-800 flex items-center justify-center">
              <span className="text-white text-sm font-bold">AI</span>
            </div>
          </div>
          
          <div className="thinking-content">
            <div className="thinking-indicator">
              <span></span>
              <span></span>
              <span></span>
            </div>
            <p className="text-xs text-white/60 mt-1 animate-pulse">Thinking...</p>
          </div>
        </div>
        
        {/* Subtle animated background */}
        <div className="thinking-bg"></div>
      </div>
    </div>
  );
};

export default ThinkingAnimation;
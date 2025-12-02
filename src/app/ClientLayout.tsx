'use client';

import React, { useState, useEffect } from 'react';
import StartupSplash from '../components/StartupSplash';
import AnimatedBackground from '../components/AnimatedBackground';

interface ClientLayoutProps {
  children: React.ReactNode;
}

const ClientLayout: React.FC<ClientLayoutProps> = ({ children }) => {
  const [showSplash, setShowSplash] = useState(true);
  const [appReady, setAppReady] = useState(false);

  const handleSplashComplete = () => {
    setShowSplash(false);
    // Longer delay for smoother transition to main app
    // Make the app appear faster: remove the extra delay so main UI appears immediately
    setTimeout(() => {
      setAppReady(true);
    }, 0);
  };

  return (
    <>
      {/* Animated background always present */}
      <AnimatedBackground />
      
      {/* Startup splash screen */}
      {showSplash && <StartupSplash onComplete={handleSplashComplete} />}
      
      {/* Main app content with enhanced entrance animation */}
      <div className={`min-h-screen flex flex-col relative transition-all duration-1500 ease-out ${
        appReady ? 'opacity-100 app-enter' : 'opacity-0 translate-y-4'
      }`}>
        <header className="w-full border-b border-white/10 backdrop-blur-md bg-white/3 relative z-10">
          <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-700 to-red-400 shadow-md flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent" />
                <span className="text-white font-bold relative z-10">LM</span>
                <div className="absolute inset-0 rounded-xl ring-1 ring-white/20" />
              </div>
              <div>
                <div className="text-sm text-white/90 font-semibold">LegalMind AI</div>
                <div className="text-xs text-white/70">Professional Legal Assistant</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="status-chip">
                <span className="dot" />
                <span>Online</span>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 w-full relative z-10">
          <div className="max-w-7xl mx-auto px-6 py-8">
            <div className="chat-container p-6">
              {children}
            </div>
          </div>
        </main>

        <footer className="w-full border-t border-white/6 relative z-10">
          <div className="max-w-7xl mx-auto px-6 py-4 text-xs text-white/60 flex items-center justify-between">
            <div>© {new Date().getFullYear()} LegalMind AI</div>
            <div>Built with care — styled for clarity</div>
          </div>
        </footer>
      </div>
    </>
  );
};

export default ClientLayout;
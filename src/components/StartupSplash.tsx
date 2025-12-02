'use client';

import React, { useState, useEffect } from 'react';

interface StartupSplashProps {
  onComplete: () => void;
}

const StartupSplash: React.FC<StartupSplashProps> = ({ onComplete }) => {
  const [phase, setPhase] = useState<'init' | 'logo' | 'loading' | 'ready'>('init');
  const [progress, setProgress] = useState(0);
  const [loadingText, setLoadingText] = useState('Initializing...');
  const [isExiting, setIsExiting] = useState(false);

  const loadingMessages = [
    'Initializing Legal AI Engine...',
    'Loading Knowledge Base...',
    'Analyzing Legal Frameworks...',
    'Optimizing Neural Networks...',
    'Preparing Workspace...',
    'System Ready!'
  ];

  useEffect(() => {
    const sequence = async () => {
      // Initial fade in with longer delay for smoother feel
      setTimeout(() => setPhase('logo'), 800);
      
      // Show progress after logo with smoother timing
      setTimeout(() => setPhase('loading'), 2500);
    };

    sequence();
  }, []);

  useEffect(() => {
    if (phase === 'loading') {
      const progressInterval = setInterval(() => {
        setProgress(prev => {
          // Smoother, more realistic progress increments
          const increment = Math.random() * 6 + 2;
          const newProgress = Math.min(prev + increment, 100);
          
          // Update loading text based on progress with smoother transitions
          const messageIndex = Math.floor((newProgress / 100) * (loadingMessages.length - 1));
          const newText = loadingMessages[messageIndex] || loadingMessages[0];
          
          if (newText !== loadingText) {
            setLoadingText(newText);
          }
          
          if (newProgress >= 100) {
            clearInterval(progressInterval);
            setPhase('ready');
            
            // Longer ready phase for better UX, then quick exit so main UI appears faster
            setTimeout(() => {
              setIsExiting(true);
              // allow a short fade before handing control back to layout
              setTimeout(onComplete, 200);
            }, 1500);
          }
          
          return newProgress;
        });
      }, 150); // Slightly slower for smoother feel

      return () => clearInterval(progressInterval);
    }
  }, [phase, onComplete, loadingMessages, loadingText]);

  return (
    <div className={`splash-overlay ${isExiting ? 'splash-fade-out' : ''}`}>
      {/* Apple-style minimalist background */}
      <div className="absolute inset-0 bg-gradient-to-br from-black via-red-950/20 to-black" />
      
      {/* Subtle floating particles */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-white/10 rounded-full animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${3 + Math.random() * 2}s`
            }}
          />
        ))}
      </div>

      <div className="splash-inner">
        {phase === 'init' && (
          <div className="opacity-0 animate-fade-in">
            <div className="text-6xl mb-8">⚖️</div>
          </div>
        )}

        {phase === 'logo' && (
          <div className="animate-fade-in">
            <div className="text-6xl mb-8 transform transition-all duration-1000 hover:scale-110 filter drop-shadow-lg">⚖️</div>
            <h1 className="splash-title gradient-text mb-4 transform transition-all duration-500">LegalMind AI</h1>
            <p className="splash-subtitle opacity-0 animate-fade-in" style={{ animationDelay: '400ms' }}>Professional Legal Assistant</p>
          </div>
        )}

        {(phase === 'loading' || phase === 'ready') && (
          <div className="animate-fade-in">
            <div className="text-6xl mb-8 transform transition-all duration-500">⚖️</div>
            <h1 className="splash-title gradient-text mb-4">LegalMind AI</h1>
            <p className="splash-subtitle mb-8">Professional Legal Assistant</p>
            
            {/* Progress Section with enhanced animations */}
            <div className="w-96 max-w-full mx-auto">
              {/* Progress Bar */}
              <div className="splash-progress mb-4">
                <div className="progress-track">
                  <div 
                    className="progress-fill"
                    style={{ 
                      width: `${progress}%`,
                      background: `linear-gradient(90deg, 
                        hsl(${Math.min(progress * 0.8, 100)}, 70%, 50%) 0%, 
                        hsl(${Math.min(progress * 1.2, 120)}, 80%, 60%) 50%,
                        hsl(${Math.min(progress * 1.5, 140)}, 85%, 70%) 100%)`
                    }}
                  />
                </div>
              </div>
              
              {/* Status Text with smooth transitions */}
              <div className="text-center">
                <p className="text-sm text-white/80 font-medium mb-2 transition-all duration-500 ease-out transform">
                  {loadingText}
                </p>
                <p className="text-xs text-white/50 transition-all duration-300">
                  {Math.round(progress)}% Complete
                </p>
                
                {phase === 'ready' && (
                  <div className="mt-6 opacity-0 animate-fade-in" style={{ animationDelay: '200ms' }}>
                    <div className="status-chip mx-auto transform transition-all duration-500 hover:scale-105">
                      <div className="dot bg-green-400 animate-pulse"></div>
                      <span>System Online</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StartupSplash;
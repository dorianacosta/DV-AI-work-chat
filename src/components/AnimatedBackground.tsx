'use client';

import React from 'react';

const AnimatedBackground: React.FC = () => {
  return (
    <>
      {/* Main animated gradient background - smooth black to red */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-black via-red-950/40 to-red-900/60 animate-gradient-pulse" />
        
        {/* Secondary layer for depth */}
        <div className="absolute inset-0 bg-gradient-to-tr from-red-950/20 via-transparent to-black/80 animate-gradient-shift-slow" />
        
        {/* Subtle radial highlights */}
        <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-red-600/10 rounded-full blur-3xl animate-float-gentle" />
        <div className="absolute bottom-1/3 right-1/4 w-80 h-80 bg-red-800/8 rounded-full blur-3xl animate-float-gentle-reverse" />
        
        {/* Apple-style noise texture overlay */}
        <div className="absolute inset-0 opacity-[0.015] bg-noise-pattern" />
      </div>
      
      {/* Subtle floating particles */}
      <div className="fixed inset-0 -z-5 overflow-hidden pointer-events-none">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-red-400/20 rounded-full animate-particle-drift"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 15}s`,
              animationDuration: `${20 + Math.random() * 10}s`
            }}
          />
        ))}
      </div>
    </>
  );
};

export default AnimatedBackground;
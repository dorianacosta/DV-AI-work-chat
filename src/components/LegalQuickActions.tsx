'use client';

import React from 'react';

interface LegalQuickActionsProps {
  onQuickPrompt: (prompt: string) => void;
}

const LegalQuickActions: React.FC<LegalQuickActionsProps> = ({ onQuickPrompt }) => {
  const quickPrompts = [
    {
      label: "NM Discrimination SOL",
      prompt: "What is the statute of limitations for filing a discrimination claim under the New Mexico Human Rights Act?",
      icon: "⏰"
    },
    {
      label: "TX Employer Size",
      prompt: "What is the minimum employer size for TCHRA discrimination claims in Texas?",
      icon: "👥"
    },
    {
      label: "Compare NM vs TX",
      prompt: "What are the key differences between New Mexico and Texas employment discrimination laws?",
      icon: "⚖️"
    },
    {
      label: "Pregnancy Rights NM",
      prompt: "What are the pregnancy accommodation requirements under New Mexico law?",
      icon: "🤰"
    },
    {
      label: "TX At-Will Exceptions",
      prompt: "What are the exceptions to at-will employment in Texas?",
      icon: "📋"
    },
    {
      label: "Prima Facie Case",
      prompt: "What are the elements of a prima facie discrimination case under McDonnell Douglas?",
      icon: "📊"
    },
    {
      label: "NM Sexual Orientation",
      prompt: "Does New Mexico protect sexual orientation and gender identity under state law?",
      icon: "🏳️‍🌈"
    },
    {
      label: "TX Damages Caps",
      prompt: "What are the damages caps for discrimination claims in Texas?",
      icon: "💰"
    },
    {
      label: "Retaliation Elements",
      prompt: "What must I prove for a retaliation claim under New Mexico and Texas law?",
      icon: "🛡️"
    },
    {
      label: "Workers Comp NM vs TX",
      prompt: "How do New Mexico and Texas workers' compensation laws differ?",
      icon: "🏥"
    }
  ];

  return (
    <div className="mb-6">
      <h3 className="text-sm font-semibold text-white/80 mb-3 px-2">Quick Legal Research</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
        {quickPrompts.map((item, idx) => (
          <button
            key={idx}
            onClick={() => onQuickPrompt(item.prompt)}
            className="p-3 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all text-left group"
            title={item.prompt}
          >
            <div className="text-2xl mb-1">{item.icon}</div>
            <div className="text-xs text-white/70 group-hover:text-white/90 transition-colors">
              {item.label}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default LegalQuickActions;

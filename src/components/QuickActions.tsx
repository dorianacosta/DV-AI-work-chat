"use client";

import React from "react";

type QuickAction = {
  id: string;
  label: string;
  icon: string;
  prompt: string;
  color: string;
};

const actions: QuickAction[] = [
  {
    id: "intake",
    label: "Client Intake",
    icon: "📋",
    prompt: `I need to conduct a POTENTIAL CLIENT INTAKE for an employment-related issue. Please help me collect the following information systematically:

**PC BACKGROUND & BASIC INFORMATION:**
1. Client Name (full name)
2. Phone number
3. Email address
4. DOT (Date of Termination)
5. Length of Employment (how long they worked there)
6. Job Title
7. Is this a repeat potential client? (yes/no)
8. Have they had prior lawsuits? (yes/no)
9. Already visited EEOC for this issue? (Y/N)
10. If yes to EEOC: When did they visit?
11. Federal Enclave (Federal Property)? (yes/no)
12. If yes to Federal Property: Where is it located?

**COMPANY INFORMATION:**
13. Employer Name
14. Number of Employees at the company
15. Is it a national company? (yes/no)
16. Terminating Supervisor/Manager (name)

**DISCRIMINATORY ACTION & SHORT DESCRIPTION:**
17. What was the employer's stated reason for termination?
18. Please describe what happened from the client's perspective (their version of the termination)

**POTENTIAL DISCRIMINATION CLAIMS - Ask if any of these apply:**
19. Age discrimination (are they 40+ years old)?
20. Color discrimination?
21. National Origin discrimination?
22. Disability discrimination?
23. Religion discrimination?
24. Sex discrimination (pregnancy/sexual harassment/gender)?
25. Workers Compensation retaliation (§451)?
26. Sabine Pilot claim?
27. FMLA/FLSA violations?
28. Slander?
29. Any other discrimination or retaliation?

**FOLLOW-UP:**
30. How did you hear about our firm? (Who referred you?)

Please start by greeting the potential client professionally and explaining you'll be gathering information for their employment case. Then proceed through these questions systematically. Be empathetic and thorough, as this is a sensitive employment termination matter.`,
    color: "bg-emerald-500/20 border-emerald-500/40 hover:bg-emerald-500/30",
  },
  {
    id: "email",
    label: "Draft Email",
    icon: "📧",
    prompt: "Help me draft a professional email for: ",
    color: "bg-blue-500/20 border-blue-500/40 hover:bg-blue-500/30",
  },
  {
    id: "meeting",
    label: "Meeting Notes",
    icon: "📝",
    prompt: "Create structured meeting notes for: ",
    color: "bg-green-500/20 border-green-500/40 hover:bg-green-500/30",
  },
  {
    id: "brief",
    label: "Legal Brief",
    icon: "⚖️",
    prompt: "Draft a legal brief outline for: ",
    color: "bg-purple-500/20 border-purple-500/40 hover:bg-purple-500/30",
  },
  {
    id: "letter",
    label: "Client Letter",
    icon: "✉️",
    prompt: "Write a professional client letter regarding: ",
    color: "bg-amber-500/20 border-amber-500/40 hover:bg-amber-500/30",
  },
  {
    id: "research",
    label: "Research Summary",
    icon: "🔍",
    prompt: "Summarize research findings on: ",
    color: "bg-cyan-500/20 border-cyan-500/40 hover:bg-cyan-500/30",
  },
  {
    id: "contract",
    label: "Contract Review",
    icon: "📄",
    prompt: "Review and analyze this contract: ",
    color: "bg-red-500/20 border-red-500/40 hover:bg-red-500/30",
  },
];

type Props = {
  onSelect: (prompt: string) => void;
  show: boolean;
};

export default function QuickActions({ onSelect, show }: Props) {
  if (!show) return null;

  return (
    <div className="w-full max-w-4xl mx-auto mb-6">
      <div className="text-center mb-3">
        <h3 className="text-sm font-semibold text-white/80">Quick Actions</h3>
        <p className="text-xs text-white/50 mt-1">Start with a common task template</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {actions.map((action) => (
          <button
            key={action.id}
            onClick={() => onSelect(action.prompt)}
            className={`p-4 rounded-lg border backdrop-blur-sm transition-all hover:scale-105 ${action.color}`}
          >
            <div className="text-2xl mb-2">{action.icon}</div>
            <div className="text-sm font-medium text-white">{action.label}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

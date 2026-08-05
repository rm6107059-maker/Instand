import { Lightbulb, Code2, FileText, Sparkles } from 'lucide-react';

const SUGGESTIONS = [
  { icon: Lightbulb, text: 'Explain quantum computing in simple terms' },
  { icon: Code2, text: 'Write a Python function to reverse a linked list' },
  { icon: FileText, text: 'Draft a professional email requesting a deadline extension' },
  { icon: Sparkles, text: 'Give me 5 creative names for a coffee brand' },
];

export default function PromptSuggestions({ onSelect }) {
  return (
    <div className="grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
      {SUGGESTIONS.map(({ icon: Icon, text }) => (
        <button
          key={text}
          onClick={() => onSelect(text)}
          className="glass group flex items-start gap-3 rounded-xl p-4 text-left transition-all duration-200 hover:border-white/20 hover:bg-white/[0.07]"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-gradient-soft">
            <Icon className="h-4 w-4 text-accent-cyan" />
          </div>
          <span className="text-sm text-slate-300 group-hover:text-white">{text}</span>
        </button>
      ))}
    </div>
  );
}

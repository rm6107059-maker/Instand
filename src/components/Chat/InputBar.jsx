import { useState } from 'react';
import { ArrowUp, Square, ChevronDown } from 'lucide-react';
import { useAutoResizeTextarea } from '../../hooks/useAutoResizeTextarea.js';
import { useChat } from '../../context/ChatContext.jsx';

const MODELS = [
  { id: 'gemini-1.5-flash', label: 'Gemini 1.5 Flash', hint: 'Fast' },
  { id: 'gemini-1.5-pro', label: 'Gemini 1.5 Pro', hint: 'Powerful' },
];

export default function InputBar({ initialValue = '', onFirstSend }) {
  const { sendMessage, isStreaming, stopGenerating } = useChat();
  const [value, setValue] = useState(initialValue);
  const [model, setModel] = useState(MODELS[0].id);
  const [modelMenuOpen, setModelMenuOpen] = useState(false);
  const textareaRef = useAutoResizeTextarea(value);

  function handleSubmit(e) {
    e?.preventDefault();
    if (!value.trim() || isStreaming) return;
    sendMessage(value, { model });
    setValue('');
    onFirstSend?.();
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  }

  const activeModel = MODELS.find((m) => m.id === model);

  return (
    <div className="sticky bottom-0 z-10 w-full bg-gradient-to-t from-base-950 via-base-950/95 to-transparent pb-4 pt-8">
      <form onSubmit={handleSubmit} className="mx-auto w-full max-w-3xl px-4">
        <div className="glass-strong flex flex-col gap-2 rounded-2xl p-2 shadow-2xl">
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
            placeholder="Message Instant AI…"
            className="max-h-[200px] w-full resize-none bg-transparent px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
          />

          <div className="flex items-center justify-between px-1">
            <div className="relative">
              <button
                type="button"
                onClick={() => setModelMenuOpen((o) => !o)}
                className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-slate-400 transition-colors hover:bg-white/5 hover:text-slate-200"
              >
                {activeModel.label}
                <ChevronDown className="h-3 w-3" />
              </button>

              {modelMenuOpen && (
                <div className="absolute bottom-full left-0 mb-2 w-48 overflow-hidden rounded-xl border border-white/10 bg-base-850 shadow-2xl animate-fade-in">
                  {MODELS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setModel(m.id);
                        setModelMenuOpen(false);
                      }}
                      className={`flex w-full items-center justify-between px-3 py-2.5 text-left text-xs transition-colors hover:bg-white/5 ${
                        m.id === model ? 'text-accent-cyan' : 'text-slate-300'
                      }`}
                    >
                      <span>{m.label}</span>
                      <span className="text-[10px] text-slate-500">{m.hint}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {isStreaming ? (
              <button
                type="button"
                onClick={stopGenerating}
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-200 transition-colors hover:bg-white/10"
                aria-label="Stop generating"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!value.trim()}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent-gradient text-white shadow-glow transition-all duration-200 hover:brightness-110 disabled:opacity-40 disabled:shadow-none"
                aria-label="Send message"
              >
                <ArrowUp className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
        <p className="mt-2 text-center text-[11px] text-slate-600">
          Instant AI can make mistakes. Verify important information.
        </p>
      </form>
    </div>
  );
}

import { useEffect, useRef } from 'react';
import { Sparkles, Menu } from 'lucide-react';
import { useChat } from '../../context/ChatContext.jsx';
import Message from './Message.jsx';
import InputBar from './InputBar.jsx';
import PromptSuggestions from './PromptSuggestions.jsx';

export default function ChatWindow({ onOpenSidebar }) {
  const { activeChat, sendMessage } = useChat();
  const scrollRef = useRef(null);
  const bottomRef = useRef(null);

  const messages = activeChat?.messages ?? [];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, messages[messages.length - 1]?.content]);

  return (
    <div className="flex h-full flex-1 flex-col">
      <header className="flex items-center gap-3 border-b border-white/5 px-4 py-3 lg:hidden">
        <button
          onClick={onOpenSidebar}
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-white/5 hover:text-white"
          aria-label="Open sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>
        <span className="font-display text-sm font-semibold text-white">Instant AI</span>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-6 px-4 py-12 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-gradient shadow-glow animate-fade-in">
              <Sparkles className="h-7 w-7 text-white" />
            </div>
            <div>
              <h2 className="font-display text-xl font-semibold text-white">How can I help you today?</h2>
              <p className="mt-1 text-sm text-slate-500">Ask anything — I stream answers instantly, with full Markdown support.</p>
            </div>
            <PromptSuggestions onSelect={(text) => sendMessage(text)} />
          </div>
        ) : (
          <div className="mx-auto max-w-3xl px-4 pb-6 pt-4">
            {messages.map((m) => (
              <Message key={m.id} message={m} />
            ))}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      <InputBar />
    </div>
  );
}

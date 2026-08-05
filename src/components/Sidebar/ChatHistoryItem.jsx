import { useState, useRef, useEffect } from 'react';
import { MessageSquare, Pencil, Trash2, Check, X } from 'lucide-react';

export default function ChatHistoryItem({ chat, isActive, onSelect, onRename, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(chat.title);
  const inputRef = useRef(null);

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  function commitRename() {
    const title = draft.trim() || 'Untitled chat';
    onRename(chat.id, title);
    setEditing(false);
  }

  if (editing) {
    return (
      <div className="flex items-center gap-1.5 rounded-xl bg-white/[0.06] px-2.5 py-2">
        <input
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commitRename();
            if (e.key === 'Escape') setEditing(false);
          }}
          className="min-w-0 flex-1 bg-transparent text-sm text-white focus:outline-none"
        />
        <button onClick={commitRename} className="text-emerald-400 hover:text-emerald-300" aria-label="Save name">
          <Check className="h-3.5 w-3.5" />
        </button>
        <button onClick={() => setEditing(false)} className="text-slate-500 hover:text-slate-300" aria-label="Cancel rename">
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div
      className={`group flex items-center gap-2 rounded-xl px-2.5 py-2 text-sm transition-colors cursor-pointer ${
        isActive ? 'bg-white/[0.08] text-white' : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
      }`}
      onClick={() => onSelect(chat.id)}
    >
      <MessageSquare className="h-3.5 w-3.5 shrink-0" />
      <span className="min-w-0 flex-1 truncate">{chat.title}</span>
      <div className="hidden shrink-0 items-center gap-1 group-hover:flex">
        <button
          onClick={(e) => {
            e.stopPropagation();
            setDraft(chat.title);
            setEditing(true);
          }}
          className="rounded p-1 text-slate-500 hover:bg-white/10 hover:text-white"
          aria-label="Rename chat"
        >
          <Pencil className="h-3 w-3" />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(chat.id);
          }}
          className="rounded p-1 text-slate-500 hover:bg-red-500/20 hover:text-red-400"
          aria-label="Delete chat"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Plus, Sparkles, Trash2, LogOut, X } from 'lucide-react';
import { useChat } from '../../context/ChatContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import ChatHistoryItem from './ChatHistoryItem.jsx';

export default function Sidebar({ open, onClose }) {
  const { chats, activeChatId, createChat, selectChat, renameChat, deleteChat, clearAllChats } = useChat();
  const { user, logOut } = useAuth();
  const [confirmClear, setConfirmClear] = useState(false);

  function handleNewChat() {
    createChat();
    onClose?.();
  }

  function handleSelect(id) {
    selectChat(id);
    onClose?.();
  }

  function handleClearAll() {
    if (confirmClear) {
      clearAllChats();
      setConfirmClear(false);
    } else {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 3000);
    }
  }

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden" onClick={onClose} />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-white/5 bg-base-900 transition-transform duration-300 lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent-gradient shadow-glow">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <span className="font-display text-sm font-semibold text-white">Instant AI</span>
          </div>
          <button onClick={onClose} className="rounded-lg p-1 text-slate-500 hover:bg-white/5 lg:hidden" aria-label="Close sidebar">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-3">
          <button onClick={handleNewChat} className="btn-primary w-full text-sm">
            <Plus className="h-4 w-4" />
            New chat
          </button>
        </div>

        <div className="mt-4 flex-1 space-y-1 overflow-y-auto px-3">
          {chats.length === 0 ? (
            <p className="px-2.5 py-6 text-center text-xs text-slate-600">No chats yet. Start a new one!</p>
          ) : (
            chats.map((chat) => (
              <ChatHistoryItem
                key={chat.id}
                chat={chat}
                isActive={chat.id === activeChatId}
                onSelect={handleSelect}
                onRename={renameChat}
                onDelete={deleteChat}
              />
            ))
          )}
        </div>

        {chats.length > 0 && (
          <div className="px-3 pb-2">
            <button
              onClick={handleClearAll}
              className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-xs text-slate-500 transition-colors hover:bg-red-500/10 hover:text-red-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
              {confirmClear ? 'Click again to confirm' : 'Clear all chats'}
            </button>
          </div>
        )}

        <div className="border-t border-white/5 px-3 py-3">
          <div className="flex items-center gap-2.5 rounded-xl px-2 py-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-gradient-soft text-xs font-semibold text-accent-cyan">
              {(user?.displayName || user?.email || '?').charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-slate-200">{user?.displayName || 'Instant AI user'}</p>
              <p className="truncate text-[11px] text-slate-500">{user?.email}</p>
            </div>
            <button
              onClick={logOut}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-white/5 hover:text-red-400"
              aria-label="Log out"
              title="Log out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

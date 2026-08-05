import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { v4 as uuid } from 'uuid';
import { useAuth } from './AuthContext.jsx';
import { streamGeminiReply } from '../lib/gemini.js';

const ChatContext = createContext(null);

function storageKey(uid) {
  return `instant-ai:chats:${uid}`;
}

function newChat() {
  const id = uuid();
  return {
    id,
    title: 'New chat',
    createdAt: Date.now(),
    messages: [],
  };
}

export function ChatProvider({ children }) {
  const { user } = useAuth();
  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const abortRef = useRef(null);

  // Load this user's chat history from localStorage on login.
  useEffect(() => {
    if (!user) {
      setChats([]);
      setActiveChatId(null);
      return;
    }
    try {
      const raw = localStorage.getItem(storageKey(user.uid));
      const saved = raw ? JSON.parse(raw) : [];
      setChats(saved);
      setActiveChatId(saved[0]?.id ?? null);
    } catch {
      setChats([]);
    }
  }, [user]);

  // Persist on every change.
  useEffect(() => {
    if (!user) return;
    localStorage.setItem(storageKey(user.uid), JSON.stringify(chats));
  }, [chats, user]);

  const activeChat = chats.find((c) => c.id === activeChatId) ?? null;

  const createChat = useCallback(() => {
    const chat = newChat();
    setChats((prev) => [chat, ...prev]);
    setActiveChatId(chat.id);
    return chat.id;
  }, []);

  const selectChat = useCallback((id) => setActiveChatId(id), []);

  const renameChat = useCallback((id, title) => {
    setChats((prev) => prev.map((c) => (c.id === id ? { ...c, title } : c)));
  }, []);

  const deleteChat = useCallback(
    (id) => {
      setChats((prev) => {
        const next = prev.filter((c) => c.id !== id);
        if (activeChatId === id) {
          setActiveChatId(next[0]?.id ?? null);
        }
        return next;
      });
    },
    [activeChatId]
  );

  const clearAllChats = useCallback(() => {
    setChats([]);
    setActiveChatId(null);
  }, []);

  const stopGenerating = useCallback(() => {
    abortRef.current?.abort();
    setIsStreaming(false);
  }, []);

  const sendMessage = useCallback(
    async (text, { model = 'gemini-1.5-flash' } = {}) => {
      if (!text.trim()) return;

      let chatId = activeChatId;
      if (!chatId) {
        chatId = newChat().id;
        setChats((prev) => [{ ...newChat(), id: chatId, messages: [] }, ...prev]);
        setActiveChatId(chatId);
      }

      const userMsg = { id: uuid(), role: 'user', content: text, createdAt: Date.now() };
      const assistantId = uuid();
      const assistantMsg = {
        id: assistantId,
        role: 'assistant',
        content: '',
        createdAt: Date.now(),
        streaming: true,
      };

      setChats((prev) =>
        prev.map((c) =>
          c.id === chatId
            ? {
                ...c,
                title: c.messages.length === 0 ? text.slice(0, 48) : c.title,
                messages: [...c.messages, userMsg, assistantMsg],
              }
            : c
        )
      );

      setIsStreaming(true);
      const controller = new AbortController();
      abortRef.current = controller;

      const priorMessages = (chats.find((c) => c.id === chatId)?.messages ?? []).concat(userMsg);

      try {
        await streamGeminiReply({
          model,
          history: priorMessages,
          signal: controller.signal,
          onToken: (delta) => {
            setChats((prev) =>
              prev.map((c) =>
                c.id === chatId
                  ? {
                      ...c,
                      messages: c.messages.map((m) =>
                        m.id === assistantId ? { ...m, content: m.content + delta } : m
                      ),
                    }
                  : c
              )
            );
          },
        });
      } catch (err) {
        const isAbort = err?.name === 'AbortError';
        setChats((prev) =>
          prev.map((c) =>
            c.id === chatId
              ? {
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === assistantId
                      ? {
                          ...m,
                          content:
                            m.content ||
                            (isAbort
                              ? '_Generation stopped._'
                              : `⚠️ ${err.message || 'Something went wrong reaching Gemini.'}`),
                          error: !isAbort,
                        }
                      : m
                  ),
                }
              : c
          )
        );
      } finally {
        setChats((prev) =>
          prev.map((c) =>
            c.id === chatId
              ? {
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === assistantId ? { ...m, streaming: false } : m
                  ),
                }
              : c
          )
        );
        setIsStreaming(false);
        abortRef.current = null;
      }
    },
    [activeChatId, chats]
  );

  return (
    <ChatContext.Provider
      value={{
        chats,
        activeChat,
        activeChatId,
        isStreaming,
        createChat,
        selectChat,
        renameChat,
        deleteChat,
        clearAllChats,
        sendMessage,
        stopGenerating,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be used within a ChatProvider');
  return ctx;
}

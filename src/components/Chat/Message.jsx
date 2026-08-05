import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Sparkles, User, AlertTriangle } from 'lucide-react';
import CopyButton from './CopyButton.jsx';
import CodeBlock from './CodeBlock.jsx';
import TypingIndicator from './TypingIndicator.jsx';

export default function Message({ message }) {
  const isUser = message.role === 'user';
  const isEmpty = !message.content && message.streaming;

  return (
    <div className={`group flex gap-3 px-1 py-4 ${isUser ? 'flex-row-reverse' : ''} animate-fade-in`}>
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
          isUser ? 'bg-white/10' : 'bg-accent-gradient shadow-glow'
        }`}
      >
        {isUser ? (
          <User className="h-4 w-4 text-slate-300" />
        ) : message.error ? (
          <AlertTriangle className="h-4 w-4 text-white" />
        ) : (
          <Sparkles className="h-4 w-4 text-white" />
        )}
      </div>

      <div className={`flex max-w-[85%] flex-col gap-1.5 sm:max-w-[75%] ${isUser ? 'items-end' : 'items-start'}`}>
        <span className="text-xs font-medium text-slate-500">{isUser ? 'You' : 'Instant AI'}</span>

        <div
          className={`relative rounded-2xl px-4 py-3 text-sm leading-relaxed ${
            isUser
              ? 'bg-accent-gradient text-white'
              : message.error
              ? 'border border-red-500/30 bg-red-500/10 text-red-200'
              : 'glass text-slate-100'
          }`}
        >
          {isEmpty ? (
            <TypingIndicator />
          ) : isUser ? (
            <p className="whitespace-pre-wrap break-words">{message.content}</p>
          ) : (
            <div className="prose-instant">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  code({ inline, className, children, ...props }) {
                    const match = /language-(\w+)/.exec(className || '');
                    const value = String(children).replace(/\n$/, '');
                    if (inline) {
                      return (
                        <code className={className} {...props}>
                          {children}
                        </code>
                      );
                    }
                    return <CodeBlock language={match?.[1]} value={value} />;
                  },
                }}
              >
                {message.content}
              </ReactMarkdown>
              {message.streaming && <span className="ml-0.5 inline-block h-4 w-1.5 animate-blink bg-accent-cyan align-middle" />}
            </div>
          )}
        </div>

        {!isUser && !isEmpty && (
          <div className="opacity-0 transition-opacity duration-200 group-hover:opacity-100">
            <CopyButton text={message.content} />
          </div>
        )}
      </div>
    </div>
  );
}

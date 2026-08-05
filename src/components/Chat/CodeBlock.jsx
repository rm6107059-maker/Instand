import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import CopyButton from './CopyButton.jsx';

export default function CodeBlock({ language, value }) {
  return (
    <div className="group relative my-3 overflow-hidden rounded-xl border border-white/10 bg-[#0d0f1a]">
      <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-3 py-1.5">
        <span className="text-xs font-medium text-slate-400">{language || 'text'}</span>
        <CopyButton text={value} className="opacity-80 group-hover:opacity-100" />
      </div>
      <SyntaxHighlighter
        language={language || 'text'}
        style={oneDark}
        customStyle={{
          margin: 0,
          padding: '1rem',
          background: 'transparent',
          fontSize: '0.85rem',
          lineHeight: 1.6,
        }}
        wrapLongLines
      >
        {value}
      </SyntaxHighlighter>
    </div>
  );
}

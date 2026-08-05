import { useState, useCallback } from 'react';
import { Copy, Check } from 'lucide-react';

/**
 * Copy button used on both full AI messages and individual code blocks.
 * Shows a checkmark + "Copied!" for 2 seconds after a successful copy.
 */
export default function CopyButton({ text, className = '', label = true, size = 'sm' }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback for browsers/contexts without Clipboard API permission.
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [text]);

  const iconSize = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04]
        px-2 py-1 text-xs font-medium text-slate-300 transition-all duration-200
        hover:bg-white/[0.1] hover:text-white active:scale-95 ${className}`}
      aria-label={copied ? 'Copied to clipboard' : 'Copy to clipboard'}
    >
      {copied ? (
        <>
          <Check className={`${iconSize} text-emerald-400`} />
          {label && <span className="text-emerald-400">Copied!</span>}
        </>
      ) : (
        <>
          <Copy className={iconSize} />
          {label && <span>Copy</span>}
        </>
      )}
    </button>
  );
}

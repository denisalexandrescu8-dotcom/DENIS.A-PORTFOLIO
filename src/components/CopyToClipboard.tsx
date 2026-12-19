import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function CopyToClipboard({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const { language } = useLanguage();

  const copyLabel = language === 'es' ? 'Copiar' : 'Copy';
  const copiedLabel = language === 'es' ? 'Copiado' : 'Copied';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be blocked in restricted contexts
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm bg-white text-xs font-mono text-[var(--muted)] hover:bg-white hover:text-[var(--ink)] transition-colors border border-[var(--line)] w-fit whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold"
      title={copyLabel}
    >
      {copied ? <Check size={12} className="text-premium-gold" /> : <Copy size={12} />}
      <span>{copied ? copiedLabel : copyLabel}</span>
    </button>
  );
}

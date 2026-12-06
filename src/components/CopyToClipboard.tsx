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
      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-sm bg-white/[0.04] text-[11px] font-mono text-white/75 hover:bg-white/[0.09] hover:text-[#F4F4F0] transition-colors border border-white/15 w-fit whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold"
      title={copyLabel}
    >
      {copied ? <Check size={12} className="text-premium-gold" /> : <Copy size={12} />}
      <span>{copied ? copiedLabel : copyLabel}</span>
    </button>
  );
}

import React, { useState } from 'react';
import { Copy, Check, Terminal } from 'lucide-react';

interface MarkdownRendererProps {
  content: string;
  isStreaming?: boolean;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, isStreaming }) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleCopyCode = async (code: string, index: number) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch {
      // Fallback
    }
  };

  // Parse lines and code blocks
  const parts: React.ReactNode[] = [];
  const lines = content.split('\n');
  let inCodeBlock = false;
  let codeBuffer: string[] = [];
  let codeLanguage = '';
  let blockIndex = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.startsWith('```')) {
      if (inCodeBlock) {
        // End of code block
        const fullCode = codeBuffer.join('\n');
        const currentIndex = blockIndex++;
        const lang = codeLanguage || 'código';

        parts.push(
          <div key={`code-${currentIndex}`} className="my-4 rounded-xl overflow-hidden border border-slate-700/80 bg-slate-900 shadow-xl">
            <div className="flex items-center justify-between px-4 py-2 bg-slate-800/90 border-b border-slate-700/60 text-xs text-slate-300 font-mono">
              <span className="flex items-center gap-1.5 font-semibold text-indigo-400">
                <Terminal className="w-3.5 h-3.5" />
                {lang}
              </span>
              <button
                onClick={() => handleCopyCode(fullCode, currentIndex)}
                className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-700/70 hover:bg-slate-600 text-slate-200 hover:text-white transition cursor-pointer text-xs"
                title="Copiar código"
                aria-label="Copiar bloco de código"
              >
                {copiedIndex === currentIndex ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-400" />
                    <span className="text-emerald-400 font-sans">Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span className="font-sans">Copiar</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-4 overflow-x-auto text-sm font-mono text-slate-200 leading-relaxed scrollbar-thin">
              <code>{fullCode}</code>
            </pre>
          </div>
        );

        codeBuffer = [];
        inCodeBlock = false;
        codeLanguage = '';
      } else {
        // Start of code block
        inCodeBlock = true;
        codeLanguage = line.replace('```', '').trim();
      }
      continue;
    }

    if (inCodeBlock) {
      codeBuffer.push(line);
      continue;
    }

    // Headers
    if (line.startsWith('### ')) {
      parts.push(
        <h4 key={`h4-${i}`} className="text-base font-bold text-indigo-300 mt-4 mb-2">
          {renderInlineStyles(line.replace('### ', ''))}
        </h4>
      );
      continue;
    }
    if (line.startsWith('## ')) {
      parts.push(
        <h3 key={`h3-${i}`} className="text-lg font-bold text-white mt-5 mb-2 border-b border-slate-800/80 pb-1">
          {renderInlineStyles(line.replace('## ', ''))}
        </h3>
      );
      continue;
    }
    if (line.startsWith('# ')) {
      parts.push(
        <h2 key={`h2-${i}`} className="text-xl font-extrabold text-white mt-6 mb-3">
          {renderInlineStyles(line.replace('# ', ''))}
        </h2>
      );
      continue;
    }

    // Bullet points
    if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
      const cleanBullet = line.trim().replace(/^[-*]\s+/, '');
      parts.push(
        <div key={`bullet-${i}`} className="flex items-start gap-2.5 my-1.5 ml-2 text-slate-200">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-2 shrink-0" />
          <div className="leading-relaxed">{renderInlineStyles(cleanBullet)}</div>
        </div>
      );
      continue;
    }

    // Numbered lists
    const numberedMatch = line.trim().match(/^(\d+)\.\s+(.*)$/);
    if (numberedMatch) {
      parts.push(
        <div key={`num-${i}`} className="flex items-start gap-2.5 my-1.5 ml-2 text-slate-200">
          <span className="font-semibold text-indigo-400 text-sm mt-0.5 shrink-0 font-mono">
            {numberedMatch[1]}.
          </span>
          <div className="leading-relaxed">{renderInlineStyles(numberedMatch[2])}</div>
        </div>
      );
      continue;
    }

    // Empty lines
    if (line.trim() === '') {
      parts.push(<div key={`empty-${i}`} className="h-2.5" />);
      continue;
    }

    // Regular paragraphs
    parts.push(
      <p key={`p-${i}`} className="my-1.5 text-slate-200 leading-relaxed text-sm sm:text-base">
        {renderInlineStyles(line)}
      </p>
    );
  }

  // Handle unclosed code block if streaming
  if (inCodeBlock && codeBuffer.length > 0) {
    parts.push(
      <div key="unclosed-code" className="my-4 rounded-xl overflow-hidden border border-slate-700 bg-slate-900">
        <div className="flex items-center justify-between px-4 py-2 bg-slate-800 text-xs text-slate-400 font-mono">
          <span>{codeLanguage || 'código'}</span>
          <span className="text-indigo-400 animate-pulse">gerando...</span>
        </div>
        <pre className="p-4 overflow-x-auto text-sm font-mono text-slate-200">
          <code>{codeBuffer.join('\n')}</code>
        </pre>
      </div>
    );
  }

  return (
    <div className="prose prose-invert max-w-none break-words">
      {parts}
      {isStreaming && (
        <span className="inline-block w-2 h-4 ml-1 bg-indigo-400 animate-pulse align-middle" />
      )}
    </div>
  );
};

// Helper for bold, italic and inline code
function renderInlineStyles(text: string): React.ReactNode {
  // Split on bold (**text**), inline code (`code`), and italics (*text*)
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);

  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-white">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('`') && token.endsWith('`')) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-indigo-300 font-mono text-xs"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    if (token.startsWith('*') && token.endsWith('*')) {
      return (
        <em key={idx} className="italic text-slate-300">
          {token.slice(1, -1)}
        </em>
      );
    }
    return token;
  });
}

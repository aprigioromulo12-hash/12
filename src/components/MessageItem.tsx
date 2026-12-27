import React, { useState } from 'react';
import {
  Copy,
  Check,
  Volume2,
  ChevronDown,
  ChevronUp,
  Code as CodeIcon,
  FileText,
  FileCode,
  Image as ImageIcon,
  Maximize2,
  ExternalLink,
  Globe,
} from 'lucide-react';
import { Message, FileAttachment } from '../types';
import { speakText, VoiceOptions } from '../utils/audio';
import { getBrainModeOption } from '../utils/noct-brain';
import { InlineMissionCard } from './InlineMissionCard';

interface MessageItemProps {
  message: Message;
  autoExpandCot: boolean;
  voiceOptions?: VoiceOptions;
  onOpenLargeTextBox?: (content: string, title?: string) => void;
  onStopMission?: () => void;
  onSaveMissionMemory?: (summary: string) => void;
  onOpenMissionModal?: () => void;
}

function formatShortTime(raw: string): string {
  const match = raw.match(/(\d{2}:\d{2})/);
  return match ? match[1] : raw;
}

function CodeSnippet({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-2 rounded-xl border border-cyan-500/30 bg-[#030914] overflow-hidden text-xs font-mono">
      <div className="flex items-center justify-between px-3 py-1.5 bg-[#091830] border-b border-cyan-500/20 text-slate-300">
        <span className="flex items-center gap-1.5 text-[11px] font-semibold text-[#38bdf8]">
          <CodeIcon className="w-3.5 h-3.5" />
          {language}
        </span>
        <button
          onClick={handleCopyCode}
          className="flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] bg-sky-500/15 hover:bg-sky-500/30 text-cyan-100 transition-colors cursor-pointer"
        >
          {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
          <span>{copied ? 'Copiado' : 'Copiar'}</span>
        </button>
      </div>
      <pre className="p-2.5 overflow-x-auto text-slate-100 leading-relaxed font-mono text-[12px]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function FilePill({ file }: { file: FileAttachment }) {
  const isImage = file.type.startsWith('image/');
  const isCode =
    file.name.endsWith('.js') ||
    file.name.endsWith('.ts') ||
    file.name.endsWith('.tsx') ||
    file.name.endsWith('.py') ||
    file.name.endsWith('.html') ||
    file.name.endsWith('.css') ||
    file.name.endsWith('.json');

  return (
    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-black/25 border border-white/20 text-white text-xs my-1 max-w-full">
      {isImage ? (
        <ImageIcon className="w-3.5 h-3.5 text-cyan-200 shrink-0" />
      ) : isCode ? (
        <FileCode className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
      ) : (
        <FileText className="w-3.5 h-3.5 text-amber-300 shrink-0" />
      )}
      <span className="font-semibold truncate max-w-[160px]">{file.name}</span>
      <span className="text-[10px] opacity-75 shrink-0">({(file.size / 1024).toFixed(1)}k)</span>
      {isImage && file.dataUrl && (
        <img
          src={file.dataUrl}
          alt={file.name}
          className="w-5 h-5 object-cover rounded border border-white/30 ml-0.5 shrink-0"
        />
      )}
    </div>
  );
}

function FormattedContent({ text }: { text: string }) {
  const codeBlockRegex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = codeBlockRegex.exec(text)) !== null) {
    const textBefore = text.slice(lastIndex, match.index);
    if (textBefore) {
      parts.push(
        <span key={`txt_${lastIndex}`} className="whitespace-pre-wrap break-words">
          {textBefore}
        </span>
      );
    }

    const language = match[1] || 'code';
    const codeContent = match[2];
    parts.push(
      <CodeSnippet key={`code_${match.index}`} language={language} code={codeContent} />
    );

    lastIndex = match.index + match[0].length;
  }

  const remainingText = text.slice(lastIndex);
  if (remainingText) {
    parts.push(
      <span key={`txt_${lastIndex}`} className="whitespace-pre-wrap break-words">
        {remainingText}
      </span>
    );
  }

  return <div>{parts}</div>;
}

export const MessageItem: React.FC<MessageItemProps> = ({
  message,
  autoExpandCot,
  voiceOptions,
  onOpenLargeTextBox,
  onStopMission,
  onSaveMissionMemory,
  onOpenMissionModal,
}) => {
  const [copied, setCopied] = useState(false);
  const [isCotOpen, setIsCotOpen] = useState(autoExpandCot);
  const shortTime = formatShortTime(message.data);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSpeak = () => {
    speakText(message.text, voiceOptions);
  };

  // User message (right-aligned electric-blue bubble matching reference photo)
  if (message.type === 'faixa') {
    return (
      <div className="my-2.5 flex justify-end pl-10 sm:pl-16">
        <div className="max-w-full sm:max-w-[78%] px-3.5 py-2.5 rounded-2xl rounded-tr-sm bg-gradient-to-br from-[#1d5bd6] to-[#0ea5e9] border border-cyan-300/45 text-white shadow-[0_6px_20px_rgba(14,165,233,0.22)]">
          {message.files && message.files.length > 0 && (
            <div className="flex flex-wrap justify-end gap-1.5 mb-1.5">
              {message.files.map((f) => (
                <FilePill key={f.id} file={f} />
              ))}
            </div>
          )}
          <div className="text-[14px] leading-snug whitespace-pre-wrap break-words">
            {message.text}
          </div>
          <div className="mt-1 text-right text-[10px] text-sky-100/80">
            {shortTime}
          </div>
        </div>
      </div>
    );
  }

  // Error message
  if (message.type === 'err') {
    return (
      <div className="my-2.5 flex justify-start pr-6 sm:pr-14">
        <div className="max-w-full sm:max-w-[82%] px-3.5 py-2.5 rounded-2xl bg-[#2a1220]/90 border border-rose-500/50 text-rose-100 text-xs shadow-md backdrop-blur-sm">
          <div className="text-[10px] font-bold text-rose-300 mb-1">
            Aviso • {shortTime}
          </div>
          <div className="whitespace-pre-wrap break-words leading-relaxed">{message.text}</div>
        </div>
      </div>
    );
  }

  // System note message
  if (message.type === 'system') {
    return (
      <div className="my-2 flex justify-center">
        <div className="max-w-[92%] px-3 py-1.5 rounded-xl bg-[#07162d]/85 border border-cyan-500/35 text-cyan-100 text-[11px] text-center backdrop-blur-sm">
          {message.text}
        </div>
      </div>
    );
  }

  // Inline 5-phase autonomous terminal mission message
  if (message.mission) {
    return (
      <div className="my-2.5 w-full">
        <InlineMissionCard
          mission={message.mission}
          voiceOptions={voiceOptions}
          onStopMission={onStopMission}
          onSaveMissionMemory={onSaveMissionMemory}
          onOpenLargeTextBox={onOpenLargeTextBox}
          onOpenMissionModal={onOpenMissionModal}
        />
      </div>
    );
  }

  // AI message (left-aligned translucent dark-navy card with glowing Phoenix avatar)
  return (
    <div className="my-2.5 flex items-start gap-2 pr-4 sm:pr-14">
      <div className="w-8 h-8 rounded-full shrink-0 p-[1.5px] bg-gradient-to-br from-[#00e5ff] to-[#0ea5e9] shadow-[0_0_10px_rgba(0,229,255,0.4)] mt-0.5">
        <img
          src="/images/phoenix_emblem.jpg"
          alt="Fênix Azul"
          className="w-full h-full rounded-full object-cover"
        />
      </div>

      <div className="min-w-0 max-w-full sm:max-w-[82%] px-3.5 py-2.5 rounded-2xl rounded-tl-sm bg-[#0c1b33]/88 backdrop-blur-md border border-sky-400/35 text-slate-100 shadow-[0_6px_22px_rgba(2,8,23,0.45)]">
        {/* Optional CoT accordion */}
        {message.cot && message.cot.length > 0 && (
          <div className="mb-2 bg-[#061124]/80 border border-cyan-500/25 rounded-xl overflow-hidden">
            <button
              onClick={() => setIsCotOpen(!isCotOpen)}
              className="w-full flex items-center justify-between px-2.5 py-1.5 text-[11px] text-cyan-200 hover:bg-sky-500/10 transition-colors cursor-pointer select-none"
            >
              <span className="font-semibold">Raciocínio (3 passos)</span>
              <span className="flex items-center gap-0.5 text-[10px] text-cyan-300/80">
                <span>{isCotOpen ? 'Ocultar' : 'Ver'}</span>
                {isCotOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              </span>
            </button>

            {isCotOpen && (
              <div className="px-2.5 py-2 text-[11px] text-slate-200 border-t border-cyan-500/20 space-y-1">
                {message.cot.map((step, idx) => (
                  <div key={idx} className="flex gap-1.5 leading-relaxed">
                    <span className="text-[#00e5ff] font-bold select-none">▸</span>
                    <span className="break-words">{step}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Main response text */}
        <div className="text-[14px] leading-relaxed">
          <FormattedContent text={message.text} />
        </div>

        {/* Verified web source links */}
        {message.links && message.links.length > 0 && (
          <div className="mt-2.5 pt-2 border-t border-cyan-500/20">
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#38bdf8] mb-1.5">
              <Globe className="w-3 h-3" />
              <span>Fontes verificadas ({message.links.length})</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {message.links.map((link, idx) => {
                let host = link.title;
                try {
                  host = link.title || new URL(link.url).hostname.replace(/^www\./, '');
                } catch {
                  host = link.title || link.url;
                }
                return (
                  <a
                    key={`${link.url}_${idx}`}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#08203c] hover:bg-[#0e325c] border border-cyan-400/35 text-cyan-100 text-[10px] transition-colors max-w-[240px]"
                    title={link.url}
                  >
                    <span className="truncate">{host}</span>
                    <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                  </a>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer row matching reference: timestamp • Fênix Azul + compact action icons */}
        <div className="mt-1.5 pt-1 flex flex-wrap items-center justify-between gap-2 text-[10px] text-sky-200/65">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span>{shortTime} • Fênix Azul</span>
            {message.webGrounded && (
              <span className="px-1.5 py-0.5 rounded bg-sky-500/20 text-[#38bdf8] font-bold text-[9px]">
                WEB
              </span>
            )}
            {message.brainMode && message.brainMode !== 'direto' && (
              <span className="px-1.5 py-0.5 rounded bg-indigo-500/25 text-indigo-200 font-semibold text-[9px] uppercase">
                {getBrainModeOption(message.brainMode).shortLabel}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1">
            {onOpenLargeTextBox && message.text.length > 140 && (
              <button
                onClick={() => onOpenLargeTextBox(message.text, 'Despacho Fênix Azul')}
                title="Abrir na Caixa Grande"
                aria-label="Abrir na caixa de texto grande"
                className="p-1 text-sky-200/75 hover:text-[#00e5ff] rounded transition-colors cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              onClick={handleSpeak}
              title="Ouvir em voz neural"
              aria-label="Ouvir resposta de voz"
              className="p-1 text-sky-200/75 hover:text-[#00e5ff] rounded transition-colors cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleCopy}
              title="Copiar texto"
              aria-label="Copiar texto"
              className="p-1 text-sky-200/75 hover:text-[#00e5ff] rounded transition-colors cursor-pointer"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

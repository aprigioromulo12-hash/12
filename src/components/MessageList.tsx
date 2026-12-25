import React, { useEffect, useRef } from 'react';
import { Volume2, Terminal, Cpu, Trash2, Globe, ExternalLink, Brain } from 'lucide-react';
import { UIMessage } from '../types/noct.ts';
import { speakNoct } from '../utils/speechAndAudio.ts';
import { CHAVES_AVATAR_URL } from './NoctHeader.tsx';

interface MessageListProps {
  messages: UIMessage[];
  isThinking: boolean;
  personaName: string;
  onQuickCommand: (cmd: string) => void;
  onOpenTermux: () => void;
  onOpenLocal: () => void;
  onDeleteMessage: (id: string) => void;
}

const QUICK_CMDS = [
  { label: '!ajuda', desc: 'Ver comandos' },
  { label: '!web ', desc: 'Busca ao vivo', prefill: true },
  { label: '!bussola ', desc: 'Direção clara', prefill: true },
  { label: '!pedagogo ', desc: 'Ensino em passos', prefill: true },
  { label: '!codigo ', desc: 'Código pronto', prefill: true },
  { label: '!local', desc: 'IA Local Offline' },
];

export const MessageList: React.FC<MessageListProps> = ({
  messages,
  isThinking,
  personaName,
  onQuickCommand,
  onOpenTermux,
  onOpenLocal,
  onDeleteMessage,
}) => {
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  const cleanName = (personaName || 'Faixa').toUpperCase();

  return (
    <main className="relative z-10 flex-1 overflow-y-auto px-3 py-3.5 flex flex-col gap-3">
      {messages.length === 0 ? (
        <div className="mt-auto mb-2 mx-auto w-full max-w-md rounded-[14px] bg-[#041009]/82 backdrop-blur-md border border-[#00ff66]/45 shadow-[0_0_24px_rgba(0,255,102,0.18)] p-4 text-center text-[#c7f2d6] text-[12px] leading-relaxed">
          <div className="flex items-center justify-center gap-2 mb-2">
            <img
              src={CHAVES_AVATAR_URL}
              alt="Chaves Futurista"
              className="w-9 h-9 rounded-full object-cover border border-[#00ff66] shadow-[0_0_10px_rgba(0,255,102,0.55)]"
            />
            <div className="text-left">
              <h2 className="text-[#00ff66] text-[14px] font-bold tracking-wide leading-tight">
                CHAVES • NOCT V12
              </h2>
              <p className="text-[10px] text-[#9de6b5]">
                Cérebro Real 00_40 conectado
              </p>
            </div>
          </div>

          <p className="mb-3 text-[#d7f7e2]">
            Use os comandos rápidos abaixo, digite{' '}
            <strong className="text-[#00ff66]">!ajuda</strong> ou fale direto na caixa verde.
          </p>

          <div className="flex flex-wrap justify-center gap-1.5 mb-3">
            {QUICK_CMDS.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  if (item.label === '!termux') {
                    onOpenTermux();
                  } else if (item.label === '!local') {
                    onOpenLocal();
                  } else {
                    onQuickCommand(item.label);
                  }
                }}
                className="px-2.5 py-1 text-[11px] bg-[#071a10]/90 hover:bg-[#0e2e1d] text-[#e0f8e9] border border-[#00ff66]/35 hover:border-[#00ff66] rounded-[6px] cursor-pointer transition"
              >
                <span className="text-[#00ff66] font-bold">{item.label.trim()}</span>{' '}
                <span className="text-[#95c9a7]">({item.desc})</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={onOpenTermux}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold bg-[#092115] hover:bg-[#0f3422] text-[#00ff66] border border-[#00ff66]/55 rounded-[6px] cursor-pointer transition"
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>TERMUX</span>
            </button>
            <button
              type="button"
              onClick={onOpenLocal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold bg-[#1c1507] hover:bg-[#2b200a] text-[#ffaa00] border border-[#ffaa00]/55 rounded-[6px] cursor-pointer transition"
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>IA LOCAL</span>
            </button>
          </div>
        </div>
      ) : (
        messages.map((msg) => {
          const isUser = msg.role === 'faixa';
          const isBot = msg.role === 'luna';
          const isSystem = msg.role === 'sistema';

          return (
            <div
              key={msg.id}
              data-testid="chat-message"
              className={`flex w-full items-end gap-2 ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {isBot && (
                <img
                  src={CHAVES_AVATAR_URL}
                  alt="Avatar NOCT Chaves"
                  className="w-8 h-8 rounded-full object-cover border border-[#00ff66] shadow-[0_0_8px_rgba(0,255,102,0.5)] shrink-0 mb-0.5"
                />
              )}

              <div
                className={`max-w-[85%] sm:max-w-[82%] px-3 py-2 rounded-[10px] border text-[13px] leading-[1.45] whitespace-pre-wrap break-words backdrop-blur-sm shadow-md ${
                  isUser
                    ? 'border-[#ff007f]/85 bg-[#1a0714]/88 text-[#ffeaf5] shadow-[0_0_12px_rgba(255,0,127,0.18)]'
                    : isBot
                    ? 'border-[#00ff66]/85 bg-[#04120a]/88 text-[#e5ffef] shadow-[0_0_14px_rgba(0,255,102,0.18)]'
                    : 'border-[#ffaa00]/85 bg-[#171005]/90 text-[#fff3d6] shadow-[0_0_12px_rgba(255,170,0,0.16)]'
                }`}
              >
                <div className="flex items-center gap-2 mb-1 pb-1 border-b border-dashed border-white/15 text-[10px]">
                  <span
                    className="font-bold tracking-wide"
                    style={{
                      color: isUser
                        ? '#ff4da6'
                        : isBot
                        ? '#00ff66'
                        : '#ffaa00',
                    }}
                  >
                    {isUser ? cleanName : isBot ? 'CHAVES • NOCT' : 'SISTEMA'}
                  </span>
                  <span className="text-[#9fc7ad]">{msg.data}</span>

                  <div className="ml-auto flex items-center gap-1">
                    {isBot && (
                      <button
                        type="button"
                        onClick={() => speakNoct(msg.text)}
                        aria-label="Ouvir resposta em voz cibernética"
                        title="Ouvir resposta"
                        className="text-[#d7f7e2] hover:text-[#00ff66] cursor-pointer p-0.5 rounded transition"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onDeleteMessage(msg.id)}
                      aria-label="Apagar mensagem"
                      title="Apagar mensagem"
                      className="text-[#9fc7ad] hover:text-[#ff4d6d] cursor-pointer p-0.5 rounded transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {msg.imageUrl && (
                  <img
                    src={msg.imageUrl}
                    alt="Imagem gerada ou anexada"
                    className="w-full max-h-[300px] object-contain mb-2 rounded-[6px] border border-[#00ff66]/35 bg-black/40"
                  />
                )}

                {msg.thought && (
                  <details className="mb-2 rounded-[6px] border border-[#00ff66]/25 bg-black/35 px-2.5 py-1.5 text-[11px] text-[#9de6b5]">
                    <summary className="cursor-pointer select-none font-semibold flex items-center gap-1.5 text-[#00ff66]">
                      <Brain className="w-3 h-3" />
                      <span>Raciocínio do NOCT</span>
                    </summary>
                    <div className="mt-1.5 text-[#b9e6c9] whitespace-pre-wrap leading-snug">
                      {msg.thought}
                    </div>
                  </details>
                )}

                <div>
                  {msg.text}
                  {msg.isStreaming && (
                    <span
                      className="inline-block w-2 h-3.5 ml-1 bg-[#00ff66] align-middle animate-pulse"
                      aria-hidden="true"
                    />
                  )}
                </div>

                {msg.sources && msg.sources.length > 0 && (
                  <div className="mt-2 pt-1.5 border-t border-dashed border-[#00e5ff]/30">
                    <div className="flex items-center gap-1 text-[10px] font-bold text-[#00e5ff] mb-1">
                      <Globe className="w-3 h-3" />
                      <span>Fontes da Web</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {msg.sources.map((src, i) => (
                        <a
                          key={`${src.url}-${i}`}
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] bg-[#041d26] hover:bg-[#083342] text-[#8ef0ff] border border-[#00e5ff]/45 rounded-[4px] max-w-[220px] truncate transition"
                        >
                          <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                          <span className="truncate">
                            {src.title || src.url.replace(/^https?:\/\//, '')}
                          </span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {msg.model && (
                  <div className="text-[9px] text-[#8bc29f] mt-1.5">
                    [{msg.model}] {msg.fallback ? '(fallback LUNA)' : ''}
                  </div>
                )}

                {isSystem && (msg.text.includes('!termux') || msg.text.includes('!local')) && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {msg.text.includes('!termux') && (
                      <button
                        type="button"
                        onClick={onOpenTermux}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] bg-[#082013] hover:bg-[#103622] text-[#00ff66] border border-[#00ff66]/55 rounded-[5px] cursor-pointer"
                      >
                        <Terminal className="w-3 h-3" />
                        <span>Abrir Kit Termux</span>
                      </button>
                    )}
                    {msg.text.includes('!local') && (
                      <button
                        type="button"
                        onClick={onOpenLocal}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] bg-[#211706] hover:bg-[#332409] text-[#ffaa00] border border-[#ffaa00]/55 rounded-[5px] cursor-pointer"
                      >
                        <Cpu className="w-3 h-3" />
                        <span>Abrir Kit IA Local</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })
      )}

      {isThinking && (
        <div className="flex w-full justify-start items-end gap-2">
          <img
            src={CHAVES_AVATAR_URL}
            alt="Avatar NOCT Chaves"
            className="w-8 h-8 rounded-full object-cover border border-[#00ff66]/70 shrink-0"
          />
          <div className="px-3 py-2 rounded-[10px] border border-[#00ff66]/65 bg-[#04120a]/88 backdrop-blur-sm text-[12px] text-[#00ff66] animate-pulse">
            NOCT pensando no silêncio... (00_40)
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </main>
  );
};

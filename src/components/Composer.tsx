import React, { useRef, useState, useEffect } from 'react';
import { Paperclip, Camera, Smile, Send, X } from 'lucide-react';
import { NoctAttachment } from '../types/noct.ts';

interface ComposerProps {
  input: string;
  isThinking: boolean;
  attachments: NoctAttachment[];
  onInputChange: (val: string) => void;
  onSend: () => void;
  onAddFiles: (files: FileList) => void;
  onRemoveAttachment: (id: string) => void;
}

const QUICK_EMOJIS = ['😊', '🔥', '👍', '🙏', '🤖', '⚡'];
const QUICK_COMMANDS = [
  { label: '!ajuda', value: '!ajuda' },
  { label: '!bussola', value: '!bussola ' },
  { label: '!pedagogo', value: '!pedagogo ' },
  { label: '!codigo', value: '!codigo ' },
  { label: '!local', value: '!local' },
  { label: '!termux', value: '!termux' },
];

export const Composer: React.FC<ComposerProps> = ({
  input,
  isThinking,
  attachments,
  onInputChange,
  onSend,
  onAddFiles,
  onRemoveAttachment,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const [emojiOpen, setEmojiOpen] = useState(false);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setEmojiOpen(false);
      }
    };
    if (emojiOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [emojiOpen]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  return (
    <div className="relative z-20 px-2.5 pb-2.5 pt-1.5 shrink-0">
      {attachments.length > 0 && (
        <div className="flex gap-1.5 mb-2 overflow-x-auto pb-1">
          {attachments.map((att) => (
            <div
              key={att.id}
              className="text-[11px] bg-[#05150c]/92 border border-[#00ff66]/45 px-2 py-1 rounded-[8px] flex items-center gap-1.5 shrink-0 backdrop-blur-sm"
            >
              <span className="truncate max-w-[160px] text-[#e0f8e9]">
                {att.isImage ? '🖼️ ' : '📄 '}
                {att.name}
              </span>
              <button
                type="button"
                onClick={() => onRemoveAttachment(att.id)}
                aria-label={`Remover anexo ${att.name}`}
                className="text-[#ff4da6] hover:text-white cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Hidden inputs for file attach & camera capture */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*,.txt,.csv,.json,.md"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            onAddFiles(e.target.files);
            e.target.value = '';
          }
        }}
        aria-label="Selecionar arquivos para anexar"
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            onAddFiles(e.target.files);
            e.target.value = '';
          }
        }}
        aria-label="Abrir câmera ou selecionar foto"
      />

      <div className="flex items-center gap-1.5">
        {/* Neon-green rounded input pill */}
        <div className="cyber-bar flex-1 min-w-0 rounded-[26px] pl-2 pr-2 py-1.5 flex items-center gap-1.5 relative">
          <div className="relative shrink-0" ref={popoverRef}>
            <button
              type="button"
              onClick={() => setEmojiOpen((prev) => !prev)}
              aria-label="Inserir emoji ou comando rápido"
              title="Emojis e comandos rápidos"
              className="w-8 h-8 rounded-full flex items-center justify-center text-[#e0f8e9] hover:text-[#00ff66] hover:bg-[#00ff66]/10 cursor-pointer transition"
            >
              <Smile className="w-5 h-5" />
            </button>

            {emojiOpen && (
              <div
                className="absolute bottom-11 left-0 w-60 rounded-[10px] bg-[#04120a]/96 border border-[#00ff66] shadow-[0_0_22px_rgba(0,255,102,0.35)] p-2.5 z-50 backdrop-blur-md"
                role="dialog"
                aria-label="Emojis e comandos rápidos"
              >
                <div className="flex justify-between gap-1 mb-2 pb-2 border-b border-[#163624]">
                  {QUICK_EMOJIS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => {
                        onInputChange(`${input}${emoji}`);
                        setEmojiOpen(false);
                      }}
                      className="w-8 h-8 text-[17px] rounded-[6px] hover:bg-[#0e2e1d] cursor-pointer flex items-center justify-center transition"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
                <div className="text-[10px] text-[#8bc29f] mb-1.5 font-semibold">
                  COMANDOS RÁPIDOS
                </div>
                <div className="grid grid-cols-2 gap-1">
                  {QUICK_COMMANDS.map((cmd) => (
                    <button
                      key={cmd.label}
                      type="button"
                      onClick={() => {
                        onInputChange(cmd.value);
                        setEmojiOpen(false);
                      }}
                      className="px-2 py-1 text-left text-[11px] font-bold text-[#00ff66] bg-[#092115] hover:bg-[#113824] border border-[#00ff66]/35 rounded-[5px] cursor-pointer transition"
                    >
                      {cmd.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <textarea
            rows={1}
            value={input}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isThinking}
            placeholder="Digite uma mensagem..."
            aria-label="Digite uma mensagem"
            className="flex-1 min-w-0 bg-transparent text-[#e9fff0] border-none focus:outline-none text-[13.5px] leading-snug py-1 resize-none placeholder-[#9ec7ad]/85 font-sans"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Anexar arquivo ou imagem"
            aria-label="Anexar arquivo ou imagem"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#e0f8e9] hover:text-[#00ff66] hover:bg-[#00ff66]/10 cursor-pointer transition shrink-0"
          >
            <Paperclip className="w-[19px] h-[19px] -rotate-45" />
          </button>

          <button
            type="button"
            onClick={() => cameraInputRef.current?.click()}
            title="Enviar foto da câmera"
            aria-label="Abrir câmera para enviar foto"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#e0f8e9] hover:text-[#00ff66] hover:bg-[#00ff66]/10 cursor-pointer transition shrink-0"
          >
            <Camera className="w-[19px] h-[19px]" />
          </button>
        </div>

        {/* Circular neon-green Send button */}
        <button
          type="button"
          onClick={onSend}
          disabled={isThinking || (!input.trim() && attachments.length === 0)}
          aria-label="Enviar mensagem"
          title="Enviar mensagem"
          className="w-12 h-12 rounded-full bg-gradient-to-b from-[#28ff7a] to-[#00b044] hover:from-[#42ff8c] hover:to-[#00cc50] disabled:opacity-55 text-[#021207] border-[1.5px] border-[#b2ffcc] shadow-[0_0_18px_rgba(0,255,102,0.7)] flex items-center justify-center cursor-pointer transition active:scale-95 shrink-0"
        >
          <Send className="w-5 h-5 fill-current -translate-x-[1px] translate-y-[0.5px]" />
        </button>
      </div>
    </div>
  );
};

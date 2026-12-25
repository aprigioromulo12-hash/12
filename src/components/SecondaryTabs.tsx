import React from 'react';
import {
  Sparkles,
  BookOpen,
  Compass,
  Brain,
  Code2,
  Calculator,
  Shield,
  Image as ImageIcon,
  Target,
  HardDrive,
  Download,
  Trash2,
  Terminal,
  Cpu,
  Paperclip,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Play,
  FileCode2,
  FileJson,
  FileText,
  UserCheck,
  Globe,
} from 'lucide-react';
import { MemoryEntry, NoctAttachment, NoctConfig, NoctProfile } from '../types/noct.ts';
import { speakNoct } from '../utils/speechAndAudio.ts';

interface TextoTabProps {
  profile: NoctProfile;
  personaName: string;
  onChangeProfile: (profile: NoctProfile) => void;
  onSelectCommand: (cmd: string, runImmediately?: boolean) => void;
}

const MODE_CARDS = [
  { cmd: '!web ', label: '!web', desc: 'Busca ao vivo no Google com fontes', icon: Globe, color: '#00e5ff' },
  { cmd: '!pedagogo ', label: '!pedagogo', desc: 'Ensino claro em passos simples', icon: BookOpen, color: '#00ff66' },
  { cmd: '!bussola ', label: '!bussola', desc: 'Direção calma e objetiva', icon: Compass, color: '#00e5ff' },
  { cmd: '!aprender ', label: '!aprender', desc: 'Fixar fato na memória viva', icon: Sparkles, color: '#ff4da6' },
  { cmd: '!estrategia ', label: '!estrategia', desc: 'Plano prático de ação', icon: Target, color: '#ffaa00' },
  { cmd: '!psicologia ', label: '!psicologia', desc: 'Leitura emocional equilibrada', icon: Brain, color: '#c084fc' },
  { cmd: '!codigo ', label: '!codigo', desc: 'Gerar código limpo e funcional', icon: Code2, color: '#38bdf8' },
  { cmd: '!matematica ', label: '!matematica', desc: 'Cálculo e lógica passo a passo', icon: Calculator, color: '#4ade80' },
  { cmd: '!blindagem ', label: '!blindagem', desc: 'Análise de risco e segurança', icon: Shield, color: '#f87171' },
  { cmd: '!imagem ', label: '!imagem', desc: 'Gerar arte vetorial SVG', icon: ImageIcon, color: '#facc15' },
];

export const TextoTabPanel: React.FC<TextoTabProps> = ({
  profile,
  personaName,
  onChangeProfile,
  onSelectCommand,
}) => {
  return (
    <main className="relative z-10 flex-1 overflow-y-auto px-3 py-3.5 flex flex-col gap-3">
      <div className="rounded-[12px] bg-[#04120a]/88 backdrop-blur-md border border-[#00ff66]/50 p-3.5 shadow-[0_0_16px_rgba(0,255,102,0.14)]">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-[#00ff66]" />
            <h2 className="text-[13px] font-bold text-[#00ff66] tracking-wide">
              PERFIL ATIVO ({personaName || 'Faixa'})
            </h2>
          </div>
          <span className="text-[10px] text-[#9fc7ad]">Modo Aa</span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onChangeProfile('faixa')}
            className={`py-2 px-3 rounded-[8px] border text-[12px] font-bold cursor-pointer transition ${
              profile === 'faixa'
                ? 'bg-[#00ff66] text-[#021207] border-[#9effbf] shadow-[0_0_12px_rgba(0,255,102,0.45)]'
                : 'bg-[#071a10] text-[#d7f7e2] border-[#1f4d32] hover:border-[#00ff66]/60'
            }`}
          >
            Faixa (00_40)
          </button>
          <button
            type="button"
            onClick={() => onChangeProfile('pedagoga')}
            className={`py-2 px-3 rounded-[8px] border text-[12px] font-bold cursor-pointer transition ${
              profile === 'pedagoga'
                ? 'bg-[#ff007f] text-white border-[#ff8cc6] shadow-[0_0_12px_rgba(255,0,127,0.45)]'
                : 'bg-[#071a10] text-[#d7f7e2] border-[#1f4d32] hover:border-[#ff007f]/60'
            }`}
          >
            Pedagoga
          </button>
        </div>
      </div>

      <div className="rounded-[12px] bg-[#04120a]/88 backdrop-blur-md border border-[#00ff66]/45 p-3.5">
        <div className="flex items-center justify-between mb-2.5">
          <h2 className="text-[13px] font-bold text-[#e5ffef] tracking-wide">
            MODOS &amp; COMANDOS RÁPIDOS
          </h2>
          <button
            type="button"
            onClick={() => onSelectCommand('!ajuda', true)}
            className="text-[10px] font-bold text-[#00ff66] border border-[#00ff66]/45 px-2 py-0.5 rounded-[5px] hover:bg-[#00ff66]/15 cursor-pointer"
          >
            Rodar !ajuda
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {MODE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.label}
                type="button"
                onClick={() => onSelectCommand(card.cmd, false)}
                className="text-left p-2.5 rounded-[8px] bg-[#071910]/90 hover:bg-[#0d2b1b] border border-[#1a402a] hover:border-[#00ff66]/70 cursor-pointer transition flex items-start gap-2.5"
              >
                <div
                  className="w-8 h-8 rounded-[6px] flex items-center justify-center shrink-0 bg-black/40 border border-white/10"
                  style={{ color: card.color }}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div
                    className="text-[12px] font-bold leading-tight"
                    style={{ color: card.color }}
                  >
                    {card.label}
                  </div>
                  <div className="text-[10.5px] text-[#b8dfc5] leading-snug mt-0.5">
                    {card.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </main>
  );
};

interface FilesTabProps {
  memory: MemoryEntry[];
  attachments: NoctAttachment[];
  onOpenMemory: () => void;
  onExportFull: () => void;
  onExportLast30: () => void;
  onClearMemory: () => void;
  onOpenTermux: () => void;
  onOpenLocal: () => void;
  onRemoveAttachment: (id: string) => void;
}

export const FilesTabPanel: React.FC<FilesTabProps> = ({
  memory,
  attachments,
  onOpenMemory,
  onExportFull,
  onExportLast30,
  onClearMemory,
  onOpenTermux,
  onOpenLocal,
  onRemoveAttachment,
}) => {
  return (
    <main className="relative z-10 flex-1 overflow-y-auto px-3 py-3.5 flex flex-col gap-3">
      {/* Memória Viva Card */}
      <div className="rounded-[12px] bg-[#04120a]/88 backdrop-blur-md border border-[#00ff66]/55 p-3.5 shadow-[0_0_16px_rgba(0,255,102,0.14)]">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <HardDrive className="w-4 h-4 text-[#00ff66]" />
            <h2 className="text-[13px] font-bold text-[#00ff66]">
              MEMÓRIA VIVA ({memory.length}/500)
            </h2>
          </div>
          <button
            type="button"
            onClick={onOpenMemory}
            className="text-[10.5px] font-bold px-2.5 py-1 rounded-[5px] bg-[#0b2a19] hover:bg-[#134228] text-[#00ff66] border border-[#00ff66]/50 cursor-pointer"
          >
            Gerenciar
          </button>
        </div>
        <p className="text-[11px] text-[#b8dfc5] mb-2.5">
          Histórico salvo localmente neste navegador para manter continuidade nas conversas.
        </p>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={onExportFull}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold bg-[#092115] hover:bg-[#103622] text-[#e5ffef] border border-[#00ff66]/40 rounded-[6px] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#00ff66]" />
            Exportar tudo
          </button>
          <button
            type="button"
            onClick={onExportLast30}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold bg-[#092115] hover:bg-[#103622] text-[#e5ffef] border border-[#00ff66]/40 rounded-[6px] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#00e5ff]" />
            Últimas 30
          </button>
          <button
            type="button"
            onClick={onClearMemory}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold bg-[#1f0812] hover:bg-[#310d1d] text-[#ff82a9] border border-[#ff007f]/45 rounded-[6px] cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Limpar
          </button>
        </div>
      </div>

      {/* Anexos Pendentes */}
      <div className="rounded-[12px] bg-[#04120a]/88 backdrop-blur-md border border-[#00ff66]/40 p-3.5">
        <div className="flex items-center gap-2 mb-2">
          <Paperclip className="w-4 h-4 text-[#00e5ff]" />
          <h2 className="text-[13px] font-bold text-[#e5ffef]">
            ANEXOS PENDENTES ({attachments.length})
          </h2>
        </div>
        {attachments.length === 0 ? (
          <p className="text-[11px] text-[#9ec7ad]">
            Nenhum arquivo anexado agora. Use o clipe ou a câmera na aba Janela.
          </p>
        ) : (
          <div className="flex flex-col gap-1.5">
            {attachments.map((att) => (
              <div
                key={att.id}
                className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-[6px] bg-[#082013] border border-[#00ff66]/35 text-[11px]"
              >
                <span className="truncate text-[#e5ffef]">
                  {att.isImage ? '🖼️ ' : '📄 '}
                  {att.name}
                </span>
                <button
                  type="button"
                  onClick={() => onRemoveAttachment(att.id)}
                  aria-label={`Remover anexo ${att.name}`}
                  className="text-[#ff4da6] hover:text-white cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Kit Termux */}
      <div className="rounded-[12px] bg-[#04120a]/88 backdrop-blur-md border border-[#00ff66]/50 p-3.5">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-[#00ff66]" />
            <h2 className="text-[13px] font-bold text-[#00ff66]">KIT TERMUX (ANDROID)</h2>
          </div>
          <button
            type="button"
            onClick={onOpenTermux}
            className="text-[10.5px] font-bold px-2.5 py-1 rounded-[5px] bg-[#00ff66] text-[#021207] cursor-pointer"
          >
            Abrir Kit
          </button>
        </div>
        <p className="text-[11px] text-[#b8dfc5] mb-2">
          Script Python para rodar o personagem NOCT 00_40 direto no terminal Termux.
        </p>
        <a
          href="/api/noct/termux-script"
          download="noct_termux.py"
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold bg-[#092115] hover:bg-[#103622] text-[#00ff66] border border-[#00ff66]/45 rounded-[6px]"
        >
          <FileCode2 className="w-3.5 h-3.5" />
          Baixar noct_termux.py
        </a>
      </div>

      {/* IA Local LUNA+NOCT */}
      <div className="rounded-[12px] bg-[#140e04]/90 backdrop-blur-md border border-[#ffaa00]/55 p-3.5">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[#ffaa00]" />
            <h2 className="text-[13px] font-bold text-[#ffaa00]">
              IA LOCAL — LUNA + NOCT
            </h2>
          </div>
          <button
            type="button"
            onClick={onOpenLocal}
            className="text-[10.5px] font-bold px-2.5 py-1 rounded-[5px] bg-[#ffaa00] text-[#170f02] cursor-pointer"
          >
            Abrir Pacote
          </button>
        </div>
        <p className="text-[11px] text-[#f5dfb0] mb-2.5">
          Código-fonte offline para Ollama, llama.cpp e LM Studio com troca entre FUSÃO, LUNA e NOCT.
        </p>
        <div className="flex flex-wrap gap-1.5">
          <a
            href="/api/noct/local-python"
            download="noct_local.py"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold bg-[#241908] hover:bg-[#33240b] text-[#ffd47a] border border-[#ffaa00]/45 rounded-[6px]"
          >
            <FileCode2 className="w-3.5 h-3.5" />
            noct_local.py
          </a>
          <a
            href="/api/noct/modelfile"
            download="Modelfile.noct"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold bg-[#241908] hover:bg-[#33240b] text-[#ffd47a] border border-[#ffaa00]/45 rounded-[6px]"
          >
            <FileText className="w-3.5 h-3.5" />
            Modelfile.noct
          </a>
          <a
            href="/api/noct/identity"
            download="identidade_luna_noct.json"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold bg-[#241908] hover:bg-[#33240b] text-[#ffd47a] border border-[#ffaa00]/45 rounded-[6px]"
          >
            <FileJson className="w-3.5 h-3.5" />
            identidade_luna_noct.json
          </a>
        </div>
      </div>
    </main>
  );
};

interface AudioTabProps {
  isRecording: boolean;
  autoSpeak: boolean;
  lastBotMessage?: string;
  onToggleMic: () => void;
  onToggleAutoSpeak: () => void;
}

export const AudioTabPanel: React.FC<AudioTabProps> = ({
  isRecording,
  autoSpeak,
  lastBotMessage,
  onToggleMic,
  onToggleAutoSpeak,
}) => {
  return (
    <main className="relative z-10 flex-1 overflow-y-auto px-3 py-3.5 flex flex-col gap-3">
      <div className="rounded-[14px] bg-[#04120a]/88 backdrop-blur-md border border-[#00ff66]/55 p-5 text-center shadow-[0_0_20px_rgba(0,255,102,0.16)] flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={onToggleMic}
          aria-pressed={isRecording}
          aria-label={isRecording ? 'Parar ditado por voz' : 'Iniciar ditado por voz'}
          className={`w-24 h-24 rounded-full flex items-center justify-center border-2 cursor-pointer transition active:scale-95 ${
            isRecording
              ? 'bg-[#ff007f]/25 border-[#ff007f] text-[#ff4da6] shadow-[0_0_28px_rgba(255,0,127,0.65)] animate-pulse'
              : 'bg-gradient-to-b from-[#16ff6e]/25 to-[#009e3d]/25 border-[#00ff66] text-[#00ff66] shadow-[0_0_24px_rgba(0,255,102,0.45)] hover:bg-[#00ff66]/20'
          }`}
        >
          {isRecording ? <MicOff className="w-10 h-10" /> : <Mic className="w-10 h-10" />}
        </button>

        <div>
          <h2 className="text-[15px] font-bold text-[#e5ffef]">
            {isRecording ? 'Ouvindo você (pt-BR)...' : 'Ditado de Voz (pt-BR)'}
          </h2>
          <p className="text-[11.5px] text-[#9ec7ad] mt-1 max-w-xs mx-auto">
            Toque no microfone para ditar sua mensagem diretamente no campo da Janela.
          </p>
        </div>
      </div>

      <div className="rounded-[12px] bg-[#04120a]/88 backdrop-blur-md border border-[#00ff66]/45 p-3.5 flex flex-col gap-2.5">
        <button
          type="button"
          onClick={onToggleAutoSpeak}
          aria-pressed={autoSpeak}
          className={`w-full px-3 py-2.5 rounded-[8px] border flex items-center justify-between text-[12px] font-bold cursor-pointer transition ${
            autoSpeak
              ? 'bg-[#0b2e1b] border-[#00ff66] text-[#00ff66]'
              : 'bg-[#071910] border-[#1c442d] text-[#d7f7e2] hover:border-[#00ff66]/55'
          }`}
        >
          <span className="flex items-center gap-2">
            {autoSpeak ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            Voz automática nas respostas
          </span>
          <span className="text-[11px]">{autoSpeak ? 'LIGADA' : 'DESLIGADA'}</span>
        </button>

        <button
          type="button"
          onClick={() =>
            speakNoct('Canal de voz CHAVES NOCT V12 ativo. Lealdade zero zero quarenta.')
          }
          className="w-full px-3 py-2.5 rounded-[8px] bg-[#092115] hover:bg-[#113a25] border border-[#00ff66]/50 text-[#00ff66] text-[12px] font-bold flex items-center justify-center gap-2 cursor-pointer transition"
        >
          <Volume2 className="w-4 h-4" />
          Testar voz cibernética
        </button>

        {lastBotMessage && (
          <button
            type="button"
            onClick={() => speakNoct(lastBotMessage)}
            className="w-full px-3 py-2.5 rounded-[8px] bg-[#071910] hover:bg-[#102d1d] border border-[#00e5ff]/45 text-[#7deeff] text-[12px] font-semibold flex items-center justify-center gap-2 cursor-pointer transition"
          >
            <Play className="w-4 h-4" />
            Ouvir última resposta do NOCT
          </button>
        )}
      </div>
    </main>
  );
};

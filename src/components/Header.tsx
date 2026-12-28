import React, { useEffect, useRef, useState } from 'react';
import {
  Database,
  Trash2,
  Settings,
  Volume2,
  VolumeX,
  Radio,
  Zap,
  Sparkles,
  FileText,
  ShieldAlert,
  HardDrive,
  KeyRound,
  LogOut,
  MoreVertical,
  Download,
  BookOpen,
  HelpCircle,
  ExternalLink,
} from 'lucide-react';
import { TerminalSettings } from '../types';

interface HeaderProps {
  memoryCount: number;
  settings: TerminalSettings;
  onUpdateSettings: (newSettings: Partial<TerminalSettings>) => void;
  onOpenMemoryModal: () => void;
  onOpenSettingsModal: () => void;
  onOpenGgufSettings: () => void;
  onOpenNucleoModal: () => void;
  onOpenLargeTextBox: () => void;
  onOpenMissionModal: () => void;
  onOpenKeyModal?: () => void;
  onOpenManualModal?: () => void;
  onOpenLibrary?: () => void;
  onOpenGuide?: () => void;
  onLogout?: () => void;
  onClearMemory: () => void;
  isThinking: boolean;
  isListening?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  memoryCount,
  settings,
  onUpdateSettings,
  onOpenMemoryModal,
  onOpenSettingsModal,
  onOpenGgufSettings,
  onOpenNucleoModal,
  onOpenLargeTextBox,
  onOpenMissionModal,
  onOpenKeyModal,
  onOpenManualModal,
  onOpenLibrary,
  onOpenGuide,
  onLogout,
  onClearMemory,
  isThinking,
  isListening,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const runAction = (fn?: () => void) => {
    setMenuOpen(false);
    fn?.();
  };

  return (
    <header className="relative z-30 shrink-0 h-14 px-3 sm:px-4 bg-[#071224]/92 backdrop-blur-md border-b border-cyan-400/45 shadow-[0_4px_20px_rgba(14,165,233,0.16)] flex items-center justify-between gap-2 w-full">
      {/* Left: Glowing Phoenix Emblem + Title */}
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="relative w-9 h-9 rounded-full shrink-0 p-[1.5px] bg-gradient-to-br from-[#00e5ff] via-[#0ea5e9] to-[#1d4ed8] shadow-[0_0_14px_rgba(0,229,255,0.45)]">
          <img
            src="/images/phoenix_emblem.jpg"
            alt="Fênix Azul"
            className="w-full h-full rounded-full object-cover"
          />
          <span
            className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[#071224] ${
              isListening
                ? 'bg-rose-400 animate-ping'
                : isThinking
                ? 'bg-amber-400 animate-pulse'
                : 'bg-[#00e5ff]'
            }`}
          />
        </div>

        <div className="min-w-0 leading-tight">
          <h1 className="text-[13.5px] sm:text-base font-extrabold tracking-wide text-[#38bdf8] glow-cyan truncate">
            NOCT • FÊNIX AZUL
          </h1>
          <p className="text-[10px] text-cyan-200/75 truncate">
            {isListening
              ? 'Ouvindo você...'
              : isThinking
              ? 'Processando...'
              : `Online • Memória: ${memoryCount}`}
          </p>
        </div>
      </div>

      {/* Right: Sleek Minimal Action Icons (matches reference bar, zero overflow) */}
      <div className="flex items-center gap-0.5 sm:gap-1.5 shrink-0">
        {/* Voice toggle */}
        <button
          type="button"
          onClick={() => onUpdateSettings({ speechEnabled: !settings.speechEnabled })}
          title={settings.speechEnabled ? 'Voz neural ligada' : 'Voz neural desligada'}
          aria-label={settings.speechEnabled ? 'Desligar voz' : 'Ligar voz'}
          className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
            settings.speechEnabled
              ? 'text-[#00e5ff] bg-sky-500/15 hover:bg-sky-500/25'
              : 'text-slate-400 hover:text-cyan-200 hover:bg-white/5'
          }`}
        >
          <Radio className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" />
        </button>

        {/* Download ZIP + Manual */}
        {onOpenManualModal && (
          <button
            type="button"
            onClick={onOpenManualModal}
            title="Baixar pacote completo (.ZIP) e Manual"
            aria-label="Baixar pacote e manual"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-sky-200 hover:text-[#00e5ff] hover:bg-sky-500/15 transition-colors cursor-pointer"
          >
            <Download className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" />
          </button>
        )}

        {/* Owner Key Manager */}
        {onOpenKeyModal && (
          <button
            type="button"
            onClick={onOpenKeyModal}
            title="Conexão de Chaves Key (Dono)"
            aria-label="Gerenciar Chaves Key"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center text-sky-200 hover:text-[#00e5ff] hover:bg-sky-500/15 transition-colors cursor-pointer"
          >
            <KeyRound className="w-[17px] h-[17px] sm:w-[18px] sm:h-[18px]" />
          </button>
        )}

        {/* Compact Tools Menu (holds all mechanisms cleanly with zero header overflow) */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            title="Abrir ferramentas e menu"
            aria-label="Menu de ferramentas"
            aria-expanded={menuOpen}
            className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              menuOpen
                ? 'bg-sky-500/25 text-[#00e5ff]'
                : 'text-sky-200 hover:text-[#00e5ff] hover:bg-sky-500/15'
            }`}
          >
            <MoreVertical className="w-5 h-5" />
          </button>

          {menuOpen && (
            <div className="fixed sm:absolute right-3 sm:right-0 top-14 sm:top-11 w-[260px] max-w-[calc(100vw-24px)] bg-[#071326]/98 border border-cyan-400/50 rounded-2xl shadow-[0_12px_40px_rgba(0,0,0,0.65)] backdrop-blur-xl p-1.5 text-xs text-slate-100 z-50 max-h-[78vh] overflow-y-auto">
              <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-cyan-300/80 border-b border-cyan-500/15 mb-1">
                Ferramentas &amp; Mecanismos
              </div>

              <button
                onClick={() => runAction(onOpenNucleoModal)}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-sky-500/15 text-left cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-fuchsia-400 shrink-0" />
                <span>Núcleo Novo</span>
              </button>

              <button
                onClick={() => runAction(onOpenMissionModal)}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-sky-500/15 text-left cursor-pointer"
              >
                <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Autonomia (5 Fases)</span>
              </button>

              <button
                onClick={() => runAction(onOpenLargeTextBox)}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-sky-500/15 text-left cursor-pointer"
              >
                <FileText className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>Caixa de Texto Grande</span>
              </button>

              <button
                onClick={() => runAction(onOpenGgufSettings)}
                className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl hover:bg-sky-500/15 text-left cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <HardDrive className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>GGUF Local</span>
                </span>
                <span className="text-[10px] text-cyan-300 uppercase">
                  {settings.gguf.engineMode}
                </span>
              </button>

              <button
                onClick={() => runAction(onOpenMemoryModal)}
                className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl hover:bg-sky-500/15 text-left cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Database className="w-4 h-4 text-sky-400 shrink-0" />
                  <span>Memória Viva</span>
                </span>
                <span className="text-[10px] text-cyan-200 font-bold">{memoryCount}</span>
              </button>

              {onOpenLibrary && (
                <button
                  onClick={() => runAction(onOpenLibrary)}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-sky-500/15 text-left cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>Dicas Prontas</span>
                </button>
              )}

              {onOpenGuide && (
                <button
                  onClick={() => runAction(onOpenGuide)}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-sky-500/15 text-left cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4 text-cyan-300 shrink-0" />
                  <span>Como Usar</span>
                </button>
              )}

              {onOpenManualModal && (
                <button
                  onClick={() => runAction(onOpenManualModal)}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-sky-500/15 text-left cursor-pointer text-[#38bdf8] font-semibold"
                >
                  <Download className="w-4 h-4 text-[#00e5ff] shrink-0" />
                  <span>Baixar ZIP + Manual</span>
                </button>
              )}

              <div className="my-1 border-t border-cyan-500/15" />

              <button
                onClick={() => onUpdateSettings({ aiAlwaysOn: !settings.aiAlwaysOn })}
                className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl hover:bg-sky-500/15 text-left cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Zap
                    className={`w-4 h-4 shrink-0 ${
                      settings.aiAlwaysOn ? 'text-[#00e5ff]' : 'text-slate-400'
                    }`}
                  />
                  <span>Modo Liga IA</span>
                </span>
                <span
                  className={`text-[10px] font-bold ${
                    settings.aiAlwaysOn ? 'text-[#00e5ff]' : 'text-slate-400'
                  }`}
                >
                  {settings.aiAlwaysOn ? 'ON' : 'OFF'}
                </span>
              </button>

              <button
                onClick={() => onUpdateSettings({ soundEnabled: !settings.soundEnabled })}
                className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl hover:bg-sky-500/15 text-left cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  {settings.soundEnabled ? (
                    <Volume2 className="w-4 h-4 text-sky-400 shrink-0" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                  <span>Efeitos de Som</span>
                </span>
                <span className="text-[10px] text-slate-300">
                  {settings.soundEnabled ? 'ON' : 'OFF'}
                </span>
              </button>

              <button
                onClick={() => runAction(onOpenSettingsModal)}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-sky-500/15 text-left cursor-pointer"
              >
                <Settings className="w-4 h-4 text-slate-300 shrink-0" />
                <span>Configurações</span>
              </button>

              <button
                onClick={() => {
                  setMenuOpen(false);
                  window.open(window.location.href, '_blank', 'noopener,noreferrer');
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-sky-500/15 text-left cursor-pointer"
              >
                <ExternalLink className="w-4 h-4 text-slate-300 shrink-0" />
                <span>Abrir em Nova Janela</span>
              </button>

              <div className="my-1 border-t border-cyan-500/15" />

              <button
                onClick={() => runAction(onClearMemory)}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-rose-950/60 text-rose-300 text-left cursor-pointer"
              >
                <Trash2 className="w-4 h-4 shrink-0" />
                <span>Limpar Memória</span>
              </button>

              {onLogout && (
                <button
                  onClick={() => runAction(onLogout)}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-rose-950/60 text-rose-300 text-left cursor-pointer"
                >
                  <LogOut className="w-4 h-4 shrink-0" />
                  <span>Bloquear Chave Key</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

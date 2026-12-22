import React from 'react';
import {
  Sparkles,
  MessageSquare,
  PenTool,
  Code2,
  Eye,
  Wand2,
  Bookmark,
  Cpu,
  Layers,
} from 'lucide-react';
import { AppMode } from '../types/index.ts';

interface HeaderProps {
  currentMode: AppMode;
  onSelectMode: (mode: AppMode) => void;
  savedCount: number;
  onOpenHistory: () => void;
  hasApiKey: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentMode,
  onSelectMode,
  savedCount,
  onOpenHistory,
  hasApiKey,
}) => {
  const modes: { id: AppMode; label: string; icon: React.ReactNode; badge?: string }[] = [
    {
      id: 'chat',
      label: 'Chat & Raciocínio',
      icon: <MessageSquare className="w-4 h-4" />,
    },
    {
      id: 'writer',
      label: 'Gerador de Conteúdo',
      icon: <PenTool className="w-4 h-4" />,
    },
    {
      id: 'coder',
      label: 'Código & Arquitetura',
      icon: <Code2 className="w-4 h-4" />,
    },
    {
      id: 'vision',
      label: 'Visão Multimodal',
      icon: <Eye className="w-4 h-4" />,
    },
    {
      id: 'enhancer',
      label: 'Engenharia de Prompt',
      icon: <Wand2 className="w-4 h-4" />,
    },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-cyan-400 p-[1.5px] shadow-lg shadow-indigo-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-indigo-400 animate-pulse" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-transparent">
                  Nexus AI Studio
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/30">
                  <Cpu className="w-3 h-3 text-indigo-400" />
                  Gemini 3.8 Flash
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Plataforma de Criação & Inteligência Artificial
              </p>
            </div>
          </div>

          {/* Quick Actions (History, API Status) */}
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs text-slate-300">
              <span className={`w-2 h-2 rounded-full ${hasApiKey ? 'bg-emerald-400 animate-ping' : 'bg-emerald-400'}`} />
              <span className="text-[11px] font-medium text-slate-300">Motor IA Ativo</span>
            </div>

            <button
              onClick={onOpenHistory}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-200 text-xs font-medium transition cursor-pointer"
              aria-label="Abrir histórico de gerações salvas"
            >
              <Bookmark className="w-3.5 h-3.5 text-indigo-400" />
              <span>Salvos</span>
              {savedCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-indigo-600 text-[10px] font-bold text-white">
                  {savedCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <nav className="flex items-center gap-1 sm:gap-2 overflow-x-auto pb-2.5 pt-1 scrollbar-none" aria-label="Modos do estúdio">
          {modes.map((mode) => {
            const isActive = currentMode === mode.id;
            return (
              <button
                key={mode.id}
                onClick={() => onSelectMode(mode.id)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 font-semibold border border-indigo-400/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/80 border border-transparent'
                }`}
                aria-pressed={isActive}
              >
                {mode.icon}
                <span>{mode.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};

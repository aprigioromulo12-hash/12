import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  MoreVertical,
  MessageCircle,
  Folder,
  Music,
  BookOpen,
  Zap,
  HardDrive,
  Terminal,
  Cpu,
  Settings,
  Globe,
} from 'lucide-react';
import { AppTab, NoctProfile } from '../types/noct.ts';

export const CHAVES_AVATAR_URL = '/assets/aistudio/IMG-20261221-WA0027_dfda8377.jpg';
export const CHAVES_HERO_URL = '/assets/chaves_hero_crop.jpg';
export const CHAVES_WALLPAPER_URL = '/assets/chaves_vila_crop.jpg';

interface NoctHeaderProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  memoryCount: number;
  learnMode: boolean;
  directMode: boolean;
  webSearch: boolean;
  profile: NoctProfile;
  crtEnabled: boolean;
  onToggleLearn: () => void;
  onToggleDirect: () => void;
  onToggleWebSearch: () => void;
  onOpenMemory: () => void;
  onOpenTermux: () => void;
  onOpenLocal: () => void;
  onOpenSettings: () => void;
}

export const NoctHeader: React.FC<NoctHeaderProps> = ({
  activeTab,
  onTabChange,
  memoryCount,
  learnMode,
  directMode,
  webSearch,
  profile,
  onToggleLearn,
  onToggleDirect,
  onToggleWebSearch,
  onOpenMemory,
  onOpenTermux,
  onOpenLocal,
  onOpenSettings,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  const tabs: Array<{ id: AppTab; label: string; icon: React.ReactNode }> = [
    { id: 'janela', label: 'Janela', icon: <MessageCircle className="w-5 h-5" /> },
    {
      id: 'texto',
      label: 'Texto',
      icon: <span className="text-[17px] font-bold leading-none font-sans">Aa</span>,
    },
    { id: 'files', label: 'Files', icon: <Folder className="w-5 h-5" /> },
    { id: 'audio', label: 'Áudio', icon: <Music className="w-5 h-5" /> },
  ];

  return (
    <header className="relative z-30 shrink-0 border-b border-[#00ff66]/40 overflow-visible">
      {/* Subtle hero backdrop using attached artwork */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-50 pointer-events-none"
        style={{ backgroundImage: `url("${CHAVES_HERO_URL}")` }}
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-b from-[#040c08]/70 via-[#040c08]/80 to-[#040c08]/95 pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative px-3 pt-2.5 pb-2 flex flex-col gap-2.5">
        {/* Top Row: Back button, Avatar + CHAVES logo, Menu button */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onTabChange('janela')}
            aria-label="Voltar para Janela principal"
            className="cyber-circle-btn w-10 h-10 rounded-full flex items-center justify-center text-[#00ff66] cursor-pointer transition active:scale-95 shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-12 h-12 rounded-full p-[2px] bg-gradient-to-tr from-[#00ff66] via-[#00e5ff] to-[#00ff66] shadow-[0_0_14px_rgba(0,255,102,0.6)] shrink-0">
              <img
                src={CHAVES_AVATAR_URL}
                alt="Avatar Chaves Futurista"
                className="w-full h-full rounded-full object-cover"
              />
            </div>

            <div className="flex flex-col min-w-0">
              <h1 className="chaves-logo-text text-[22px] sm:text-[25px] font-extrabold leading-none font-sans truncate">
                CHAVES
              </h1>
              <div className="flex items-center gap-1.5 mt-0.5 text-[10px] text-[#b9f7ce]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00ff66] shadow-[0_0_6px_#00ff66]" />
                <span className="truncate">
                  NOCT V12 • {profile === 'pedagoga' ? 'PEDAGOGA' : '00_40'}
                </span>
                <span
                  className="text-[#00ff66] font-bold"
                  data-testid="mem-count"
                  aria-label={`Memória viva: ${memoryCount} de 500 mensagens`}
                >
                  {memoryCount}/500
                </span>
              </div>
            </div>
          </div>

          {/* Menu Button + Dropdown */}
          <div className="relative shrink-0" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Abrir menu de opções"
              aria-expanded={menuOpen}
              className="cyber-circle-btn w-10 h-10 rounded-full flex items-center justify-center text-[#00ff66] cursor-pointer transition active:scale-95"
            >
              <MoreVertical className="w-5 h-5" />
            </button>

            {menuOpen && (
              <div
                className="absolute right-0 mt-2 w-56 rounded-[6px] bg-[#06120c]/95 border border-[#00ff66] shadow-[0_0_24px_rgba(0,255,102,0.3)] p-1.5 flex flex-col gap-1 z-50 backdrop-blur-md"
                role="menu"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onToggleLearn();
                    setMenuOpen(false);
                  }}
                  className={`w-full px-2.5 py-2 text-[11px] font-bold rounded-[4px] flex items-center justify-between cursor-pointer ${
                    learnMode
                      ? 'bg-[#ff007f] text-white'
                      : 'text-[#e0f8e9] hover:bg-[#13261b]'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <BookOpen className="w-3.5 h-3.5" />
                    APRENDER
                  </span>
                  <span className="text-[10px]">{learnMode ? 'ON' : 'OFF'}</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onToggleDirect();
                    setMenuOpen(false);
                  }}
                  className={`w-full px-2.5 py-2 text-[11px] font-bold rounded-[4px] flex items-center justify-between cursor-pointer ${
                    directMode
                      ? 'bg-[#00ff66] text-black'
                      : 'text-[#e0f8e9] hover:bg-[#13261b]'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Zap className="w-3.5 h-3.5" />
                    DIRETO
                  </span>
                  <span className="text-[10px]">{directMode ? 'ON' : 'OFF'}</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onToggleWebSearch();
                    setMenuOpen(false);
                  }}
                  className={`w-full px-2.5 py-2 text-[11px] font-bold rounded-[4px] flex items-center justify-between cursor-pointer ${
                    webSearch
                      ? 'bg-[#00d4ff] text-[#021218]'
                      : 'text-[#e0f8e9] hover:bg-[#13261b]'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Globe className="w-3.5 h-3.5" />
                    BUSCA WEB
                  </span>
                  <span className="text-[10px]">{webSearch ? 'ON' : 'OFF'}</span>
                </button>

                <div className="h-[1px] bg-[#1a3324] my-0.5" />

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onOpenMemory();
                    setMenuOpen(false);
                  }}
                  className="w-full px-2.5 py-2 text-[11px] text-[#e0f8e9] hover:bg-[#13261b] rounded-[4px] flex items-center gap-2 cursor-pointer"
                >
                  <HardDrive className="w-3.5 h-3.5 text-[#00ff66]" />
                  <span>MEMÓRIA ({memoryCount}/500)</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onOpenTermux();
                    setMenuOpen(false);
                  }}
                  className="w-full px-2.5 py-2 text-[11px] text-[#00ff66] hover:bg-[#13261b] rounded-[4px] flex items-center gap-2 cursor-pointer"
                >
                  <Terminal className="w-3.5 h-3.5" />
                  <span>TERMUX</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onOpenLocal();
                    setMenuOpen(false);
                  }}
                  className="w-full px-2.5 py-2 text-[11px] text-[#ffaa00] hover:bg-[#13261b] rounded-[4px] flex items-center gap-2 cursor-pointer"
                >
                  <Cpu className="w-3.5 h-3.5" />
                  <span>IA LOCAL (LUNA+NOCT)</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onOpenSettings();
                    setMenuOpen(false);
                  }}
                  className="w-full px-2.5 py-2 text-[11px] text-[#e0f8e9] hover:bg-[#13261b] rounded-[4px] flex items-center gap-2 cursor-pointer"
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>CONFIG</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 4-Tab Neon-Green Cyber Navigation Bar (Janela, Texto, Files, Áudio) */}
        <nav
          className="cyber-bar rounded-[10px] p-1 grid grid-cols-4 gap-1"
          aria-label="Abas principais CHAVES"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onTabChange(tab.id)}
                className={`cyber-tab py-1.5 px-1 flex flex-col items-center justify-center gap-0.5 cursor-pointer font-sans ${
                  isActive
                    ? 'cyber-tab-active font-extrabold'
                    : 'text-[#e0f8e9] font-semibold'
                }`}
              >
                {tab.icon}
                <span className="text-[11px] leading-tight">{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};

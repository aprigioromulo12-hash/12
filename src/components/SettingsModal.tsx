import React, { useState, useEffect } from 'react';
import { X, Settings, Cpu } from 'lucide-react';
import { NoctConfig, NoctProfile, ThinkingLevel } from '../types/noct.ts';
import { DEFAULT_MODELS_STRING } from '../utils/noctEngine.ts';

interface SettingsModalProps {
  isOpen: boolean;
  config: NoctConfig;
  serverReady: boolean;
  onClose: () => void;
  onSave: (nextConfig: NoctConfig) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  config,
  serverReady,
  onClose,
  onSave,
}) => {
  const [models, setModels] = useState(config.models);
  const [profile, setProfile] = useState<NoctProfile>(config.profile);
  const [personaName, setPersonaName] = useState(config.personaName);
  const [fast3s, setFast3s] = useState(config.fast3s);
  const [crt, setCrt] = useState(config.crt);
  const [autoSpeak, setAutoSpeak] = useState(config.autoSpeak);
  const [thinkingLevel, setThinkingLevel] = useState<ThinkingLevel>(config.thinkingLevel);
  const [webSearch, setWebSearch] = useState(config.webSearch);
  const [stream, setStream] = useState(config.stream);

  useEffect(() => {
    if (isOpen) {
      setModels(config.models);
      setProfile(config.profile);
      setPersonaName(config.personaName);
      setFast3s(config.fast3s);
      setCrt(config.crt);
      setAutoSpeak(config.autoSpeak);
      setThinkingLevel(config.thinkingLevel);
      setWebSearch(config.webSearch);
      setStream(config.stream);
    }
  }, [isOpen, config]);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...config,
      models: models.trim() || DEFAULT_MODELS_STRING,
      profile,
      personaName: personaName.trim() || 'Faixa',
      fast3s,
      crt,
      autoSpeak,
      thinkingLevel,
      webSearch,
      stream,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 bg-black/85 z-[9000] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cfg-modal-title"
    >
      <form
        onSubmit={handleSave}
        className="bg-[#0d131a] border border-[#00ff66] rounded-[4px] w-full max-w-[500px] max-h-[90vh] flex flex-col shadow-2xl"
      >
        <div className="px-4 py-3 border-b border-[#1a2c22] flex justify-between items-center text-[#00ff66]">
          <h3 id="cfg-modal-title" className="font-bold text-sm flex items-center gap-2">
            <Settings className="w-4 h-4" />
            <span>CONFIGURAÇÕES NOCT V12</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar configurações"
            className="text-[#e0f8e9] hover:text-[#00ff66] p-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto flex flex-col gap-3 text-[12px]">
          <div className="p-2.5 rounded-[3px] bg-[#070a0e] border border-[#1a2c22] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-[#00ff66]" />
              <span className="text-[#e0f8e9] font-semibold">Motor Gemini (Servidor)</span>
            </div>
            <span
              className={`text-[11px] font-bold ${
                serverReady ? 'text-[#00ff66]' : 'text-[#ffaa00]'
              }`}
            >
              {serverReady ? 'CONECTADO' : 'VERIFICAR SECRETS'}
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="cfg-models" className="text-[#7da58d]">
              MODELOS DE TEXTO (tentados em ordem)
            </label>
            <input
              id="cfg-models"
              type="text"
              value={models}
              onChange={(e) => setModels(e.target.value)}
              className="bg-[#070a0e] border border-[#1a2c22] focus:border-[#00ff66] focus:outline-none text-[#e0f8e9] p-2 text-[12px] rounded-[3px]"
            />
            <span className="text-[10px] text-[#7da58d]">
              Padrão LLM 4.0: gemini-3.5-flash-lite, gemini-helium, gemini-4-hydrogen
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="cfg-thinking" className="text-[#7da58d]">
              NÍVEL DE RACIOCÍNIO (THINKING)
            </label>
            <select
              id="cfg-thinking"
              value={thinkingLevel}
              onChange={(e) => setThinkingLevel(e.target.value as ThinkingLevel)}
              className="bg-[#070a0e] border border-[#1a2c22] focus:border-[#00ff66] focus:outline-none text-[#e0f8e9] p-2 text-[12px] rounded-[3px]"
            >
              <option value="minimal">Mínimo (mais rápido)</option>
              <option value="low">Baixo (leve e ágil)</option>
              <option value="medium">Médio (equilibrado — recomendado)</option>
              <option value="high">Alto (raciocínio profundo)</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="cfg-profile" className="text-[#7da58d]">
              PERFIL DE RESPOSTA
            </label>
            <select
              id="cfg-profile"
              value={profile}
              onChange={(e) => setProfile(e.target.value as NoctProfile)}
              className="bg-[#070a0e] border border-[#1a2c22] focus:border-[#00ff66] focus:outline-none text-[#e0f8e9] p-2 text-[12px] rounded-[3px]"
            >
              <option value="faixa">Faixa (Padrão RJ / Família)</option>
              <option value="pedagoga">Pedagoga (Aulas / Igreja / Reforço)</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="cfg-name" className="text-[#7da58d]">
              SEU NOME / PERSONA
            </label>
            <input
              id="cfg-name"
              type="text"
              value={personaName}
              onChange={(e) => setPersonaName(e.target.value)}
              className="bg-[#070a0e] border border-[#1a2c22] focus:border-[#00ff66] focus:outline-none text-[#e0f8e9] p-2 text-[12px] rounded-[3px]"
            />
          </div>

          <label className="flex items-center gap-2 mt-1 cursor-pointer text-[#e0f8e9]">
            <input
              type="checkbox"
              checked={stream}
              onChange={(e) => setStream(e.target.checked)}
              className="accent-[#00ff66]"
            />
            <span>Streaming em tempo real (resposta ao vivo)</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer text-[#e0f8e9]">
            <input
              type="checkbox"
              checked={webSearch}
              onChange={(e) => setWebSearch(e.target.checked)}
              className="accent-[#00e5ff]"
            />
            <span>Busca na Web sempre ativa (Google Search + fontes)</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer text-[#e0f8e9]">
            <input
              type="checkbox"
              checked={fast3s}
              onChange={(e) => setFast3s(e.target.checked)}
              className="accent-[#00ff66]"
            />
            <span>Modo 3s (fallback paralelo se o primeiro demorar)</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer text-[#e0f8e9]">
            <input
              type="checkbox"
              checked={crt}
              onChange={(e) => setCrt(e.target.checked)}
              className="accent-[#00ff66]"
            />
            <span>Efeito CRT (linhas de varredura retrô)</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer text-[#e0f8e9]">
            <input
              type="checkbox"
              checked={autoSpeak}
              onChange={(e) => setAutoSpeak(e.target.checked)}
              className="accent-[#00ff66]"
            />
            <span>Voz automática nas respostas do NOCT</span>
          </label>
        </div>

        <div className="px-4 py-3 border-t border-[#1a2c22] flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 text-[12px] bg-[#131d27] text-[#e0f8e9] border border-[#1a2c22] rounded-[3px] cursor-pointer"
          >
            CANCELAR
          </button>
          <button
            type="submit"
            className="px-4 py-2 text-[12px] bg-[#00ff66] hover:bg-[#00cc52] text-black font-bold rounded-[3px] cursor-pointer"
          >
            SALVAR
          </button>
        </div>
      </form>
    </div>
  );
};

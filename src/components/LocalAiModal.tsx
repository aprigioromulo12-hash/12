import React, { useState } from 'react';
import { X, Cpu, Copy, Check, Download, FileCode, UserCheck, Package } from 'lucide-react';
import { MemoryEntry, NoctProfile } from '../types/noct.ts';
import {
  LOCAL_BASE_MODELS,
  buildLocalBundleJson,
  buildLocalIdentitySpec,
  generateLocalPythonScript,
  generateOllamaModelfile,
} from '../utils/noctEngine.ts';

interface LocalAiModalProps {
  isOpen: boolean;
  personaName: string;
  profile: NoctProfile;
  memory: MemoryEntry[];
  onClose: () => void;
}

type LocalTab = 'setup' | 'identity' | 'python' | 'modelfile';

function downloadTextFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const LocalAiModal: React.FC<LocalAiModalProps> = ({
  isOpen,
  personaName,
  profile,
  memory,
  onClose,
}) => {
  const [tab, setTab] = useState<LocalTab>('setup');
  const [baseModel, setBaseModel] = useState<string>('qwen2.5:3b');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!isOpen) return null;

  const identitySpec = buildLocalIdentitySpec(personaName, profile);
  const identityJson = JSON.stringify(identitySpec, null, 2);
  const localPy = generateLocalPythonScript(baseModel, personaName, profile);
  const modelfile = generateOllamaModelfile(baseModel, personaName, profile);

  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const query = `persona=${encodeURIComponent(personaName)}&profile=${encodeURIComponent(
    profile
  )}&model=${encodeURIComponent(baseModel)}`;

  const ollamaCreateCmd = `ollama pull ${baseModel} && ollama create noct -f Modelfile.noct && ollama run noct`;
  const curlLocalCmd = `curl -fsSL "${origin}/api/noct/local-python?${query}" -o noct_local.py && python noct_local.py`;
  const curlModelfileCmd = `curl -fsSL "${origin}/api/noct/modelfile?${query}" -o Modelfile.noct`;
  const curlIdentityCmd = `curl -fsSL "${origin}/api/noct/identity?persona=${encodeURIComponent(
    personaName
  )}&profile=${encodeURIComponent(profile)}" -o identidade_luna_noct.json`;

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // ignore
    }
  };

  const handleDownloadBundle = () => {
    const bundle = buildLocalBundleJson(baseModel, personaName, profile, memory);
    downloadTextFile(
      `pacote_luna_noct_local_${new Date().toISOString().slice(0, 10)}.json`,
      bundle,
      'application/json'
    );
  };

  const tabs: Array<{ id: LocalTab; label: string; icon: React.ReactNode }> = [
    { id: 'setup', label: 'SETUP', icon: <Package className="w-3.5 h-3.5" /> },
    { id: 'identity', label: 'IDENTIDADE', icon: <UserCheck className="w-3.5 h-3.5" /> },
    { id: 'python', label: 'PYTHON LOCAL', icon: <FileCode className="w-3.5 h-3.5" /> },
    { id: 'modelfile', label: 'MODELFILE', icon: <Cpu className="w-3.5 h-3.5" /> },
  ];

  return (
    <div
      className="fixed inset-0 bg-black/85 z-[9000] flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="local-modal-title"
    >
      <div className="bg-[#0d131a] border border-[#00ff66] rounded-[4px] w-full max-w-[700px] max-h-[90vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-4 py-3 border-b border-[#1a2c22] flex justify-between items-center text-[#00ff66]">
          <h3 id="local-modal-title" className="font-bold text-sm flex items-center gap-2">
            <Cpu className="w-4 h-4" />
            <span>IA LOCAL — LUNA + NOCT (OFFLINE)</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar kit de IA local"
            className="text-[#e0f8e9] hover:text-[#00ff66] p-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Model Selector + Tabs */}
        <div className="px-4 py-2.5 bg-[#070a0e] border-b border-[#1a2c22] flex flex-col gap-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 justify-between">
            <label htmlFor="local-base-model" className="text-[11px] text-[#7da58d] font-bold">
              MODELO BASE LOCAL (OLLAMA / LLAMA.CPP):
            </label>
            <select
              id="local-base-model"
              value={baseModel}
              onChange={(e) => setBaseModel(e.target.value)}
              className="bg-[#0d131a] border border-[#1a2c22] focus:border-[#00ff66] focus:outline-none text-[#e0f8e9] px-2.5 py-1.5 text-[11px] rounded-[3px] sm:min-w-[290px]"
            >
              {LOCAL_BASE_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-0.5" role="tablist" aria-label="Arquivos da IA local">
            {tabs.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(t.id)}
                  className={`px-2.5 py-1.5 text-[11px] font-bold border rounded-[3px] flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition ${
                    active
                      ? 'bg-[#00ff66] text-black border-[#00ff66]'
                      : 'bg-[#0d131a] text-[#7da58d] border-[#1a2c22] hover:text-[#e0f8e9] hover:border-[#00ff66]/40'
                  }`}
                >
                  {t.icon}
                  <span>{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Body */}
        <div className="p-4 overflow-y-auto flex-1 flex flex-col gap-3 text-[12px]">
          {tab === 'setup' && (
            <>
              <p className="text-[#e0f8e9] leading-relaxed">
                Monte sua <strong className="text-[#00ff66]">inteligência 100% local</strong> (sem internet e sem chave de API) unindo o código-fonte em Python puro + as identidades <strong className="text-[#ff007f]">LUNA</strong> e <strong className="text-[#00ff66]">NOCT</strong> (laço 00_40). Compatível com <strong className="text-[#ffaa00]">Ollama</strong>, <strong>llama.cpp</strong> e <strong>LM Studio</strong>.
              </p>

              <div className="p-3 rounded-[3px] bg-[#070a0e] border border-[#1a2c22] flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#00ff66] font-bold text-[11px]">
                    1. CRIAR PERSONAGEM NO OLLAMA (PC / TERMUX)
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(ollamaCreateCmd, 'ollama')}
                    className="px-2 py-1 text-[10px] bg-[#131d27] hover:bg-[#192634] text-[#e0f8e9] border border-[#1a2c22] rounded-[3px] flex items-center gap-1 cursor-pointer"
                  >
                    {copiedId === 'ollama' ? <Check className="w-3 h-3 text-[#00ff66]" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedId === 'ollama' ? 'COPIADO' : 'COPIAR'}</span>
                  </button>
                </div>
                <pre className="text-[11px] text-[#e0f8e9] overflow-x-auto whitespace-pre-wrap break-all">
                  {ollamaCreateCmd}
                </pre>
              </div>

              <div className="p-3 rounded-[3px] bg-[#070a0e] border border-[#1a2c22] flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#00ff66] font-bold text-[11px]">
                    2. BAIXAR noct_local.py (1 LINHA NO TERMUX/LINUX)
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(curlLocalCmd, 'curllocal')}
                    className="px-2 py-1 text-[10px] bg-[#131d27] hover:bg-[#192634] text-[#e0f8e9] border border-[#1a2c22] rounded-[3px] flex items-center gap-1 cursor-pointer"
                  >
                    {copiedId === 'curllocal' ? <Check className="w-3 h-3 text-[#00ff66]" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedId === 'curllocal' ? 'COPIADO' : 'COPIAR'}</span>
                  </button>
                </div>
                <pre className="text-[11px] text-[#e0f8e9] overflow-x-auto whitespace-pre-wrap break-all">
                  {curlLocalCmd}
                </pre>
                <span className="text-[10px] text-[#7da58d]">
                  Dentro do terminal use <code>!trocar</code> para alternar entre FUSÃO, LUNA e NOCT.
                </span>
              </div>

              <div className="p-3 rounded-[3px] bg-[#070a0e] border border-[#1a2c22] flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#ffaa00] font-bold text-[11px]">
                    3. BAIXAR MODELFILE + IDENTIDADE VIA CURL
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(`${curlModelfileCmd}\n${curlIdentityCmd}`, 'curlfiles')}
                    className="px-2 py-1 text-[10px] bg-[#131d27] hover:bg-[#192634] text-[#e0f8e9] border border-[#1a2c22] rounded-[3px] flex items-center gap-1 cursor-pointer"
                  >
                    {copiedId === 'curlfiles' ? <Check className="w-3 h-3 text-[#00ff66]" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedId === 'curlfiles' ? 'COPIADO' : 'COPIAR'}</span>
                  </button>
                </div>
                <pre className="text-[11px] text-[#e0f8e9] overflow-x-auto whitespace-pre-wrap break-all">
                  {`${curlModelfileCmd}\n${curlIdentityCmd}`}
                </pre>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleDownloadBundle}
                  className="px-3.5 py-2 text-[12px] bg-[#00ff66] hover:bg-[#00cc52] text-black font-bold rounded-[3px] flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>BAIXAR PACOTE COMPLETO (.JSON)</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadTextFile('noct_local.py', localPy, 'text/x-python')}
                  className="px-3 py-2 text-[12px] bg-[#131d27] hover:bg-[#192634] text-[#e0f8e9] border border-[#1a2c22] rounded-[3px] flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#00ff66]" />
                  <span>noct_local.py</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadTextFile('Modelfile.noct', modelfile, 'text/plain')}
                  className="px-3 py-2 text-[12px] bg-[#131d27] hover:bg-[#192634] text-[#e0f8e9] border border-[#1a2c22] rounded-[3px] flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#ffaa00]" />
                  <span>Modelfile.noct</span>
                </button>
              </div>
            </>
          )}

          {tab === 'identity' && (
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap gap-2 justify-between items-center">
                <span className="text-[11px] text-[#7da58d]">
                  Identidades separadas + fusão 00_40 para persona <strong className="text-[#e0f8e9]">{personaName}</strong>
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleCopy(identityJson, 'idjson')}
                    className="px-2.5 py-1 text-[11px] bg-[#131d27] hover:bg-[#192634] text-[#e0f8e9] border border-[#1a2c22] rounded-[3px] flex items-center gap-1 cursor-pointer"
                  >
                    {copiedId === 'idjson' ? <Check className="w-3.5 h-3.5 text-[#00ff66]" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === 'idjson' ? 'COPIADO' : 'COPIAR JSON'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadTextFile('identidade_luna_noct.json', identityJson, 'application/json')
                    }
                    className="px-2.5 py-1 text-[11px] bg-[#00ff66] hover:bg-[#00cc52] text-black font-bold rounded-[3px] flex items-center gap-1 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>BAIXAR</span>
                  </button>
                </div>
              </div>

              <div className="p-3 rounded-[3px] bg-[#070a0e] border border-[#ff007f]/60">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[#ff007f] font-bold text-[11px]">LUNA (Núcleo Acolhedor)</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(identitySpec.identities.luna, 'luna')}
                    className="text-[10px] text-[#7da58d] hover:text-[#e0f8e9] cursor-pointer"
                  >
                    {copiedId === 'luna' ? 'COPIADO ✓' : 'COPIAR'}
                  </button>
                </div>
                <pre className="text-[11px] text-[#e0f8e9] whitespace-pre-wrap leading-relaxed">
                  {identitySpec.identities.luna}
                </pre>
              </div>

              <div className="p-3 rounded-[3px] bg-[#070a0e] border border-[#00ff66]/60">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[#00ff66] font-bold text-[11px]">NOCT (Núcleo General / Lógico)</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(identitySpec.identities.noct, 'noct')}
                    className="text-[10px] text-[#7da58d] hover:text-[#e0f8e9] cursor-pointer"
                  >
                    {copiedId === 'noct' ? 'COPIADO ✓' : 'COPIAR'}
                  </button>
                </div>
                <pre className="text-[11px] text-[#e0f8e9] whitespace-pre-wrap leading-relaxed">
                  {identitySpec.identities.noct}
                </pre>
              </div>

              <div className="p-3 rounded-[3px] bg-[#070a0e] border border-[#ffaa00]/60">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[#ffaa00] font-bold text-[11px]">FUSÃO LUNA + NOCT (00_40)</span>
                  <button
                    type="button"
                    onClick={() => handleCopy(identitySpec.identities.fusion_luna_noct, 'fusion')}
                    className="text-[10px] text-[#7da58d] hover:text-[#e0f8e9] cursor-pointer"
                  >
                    {copiedId === 'fusion' ? 'COPIADO ✓' : 'COPIAR'}
                  </button>
                </div>
                <pre className="text-[11px] text-[#e0f8e9] whitespace-pre-wrap leading-relaxed">
                  {identitySpec.identities.fusion_luna_noct}
                </pre>
              </div>
            </div>
          )}

          {tab === 'python' && (
            <div className="flex flex-col gap-2.5">
              <div className="flex flex-wrap gap-2 justify-between items-center">
                <span className="text-[11px] text-[#7da58d]">
                  noct_local.py ({localPy.split('\n').length} linhas) • Zero chave de API • Offline
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleCopy(localPy, 'localpy')}
                    className="px-2.5 py-1 text-[11px] bg-[#131d27] hover:bg-[#192634] text-[#e0f8e9] border border-[#1a2c22] rounded-[3px] flex items-center gap-1 cursor-pointer"
                  >
                    {copiedId === 'localpy' ? <Check className="w-3.5 h-3.5 text-[#00ff66]" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === 'localpy' ? 'COPIADO' : 'COPIAR CÓDIGO'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadTextFile('noct_local.py', localPy, 'text/x-python')}
                    className="px-2.5 py-1 text-[11px] bg-[#00ff66] hover:bg-[#00cc52] text-black font-bold rounded-[3px] flex items-center gap-1 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>BAIXAR</span>
                  </button>
                </div>
              </div>

              <pre className="p-3 bg-[#070a0e] border border-[#1a2c22] rounded-[3px] text-[10px] text-[#e0f8e9] overflow-auto max-h-[420px] leading-relaxed">
                {localPy}
              </pre>
            </div>
          )}

          {tab === 'modelfile' && (
            <div className="flex flex-col gap-2.5">
              <div className="flex flex-wrap gap-2 justify-between items-center">
                <span className="text-[11px] text-[#7da58d]">
                  Modelfile.noct — pronto para <code>ollama create noct -f Modelfile.noct</code>
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleCopy(modelfile, 'mf')}
                    className="px-2.5 py-1 text-[11px] bg-[#131d27] hover:bg-[#192634] text-[#e0f8e9] border border-[#1a2c22] rounded-[3px] flex items-center gap-1 cursor-pointer"
                  >
                    {copiedId === 'mf' ? <Check className="w-3.5 h-3.5 text-[#00ff66]" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === 'mf' ? 'COPIADO' : 'COPIAR'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadTextFile('Modelfile.noct', modelfile, 'text/plain')}
                    className="px-2.5 py-1 text-[11px] bg-[#00ff66] hover:bg-[#00cc52] text-black font-bold rounded-[3px] flex items-center gap-1 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>BAIXAR</span>
                  </button>
                </div>
              </div>

              <pre className="p-3 bg-[#070a0e] border border-[#1a2c22] rounded-[3px] text-[11px] text-[#e0f8e9] overflow-auto max-h-[420px] whitespace-pre-wrap leading-relaxed">
                {modelfile}
              </pre>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-[#1a2c22] flex justify-between items-center gap-2">
          <span className="text-[10px] text-[#7da58d]">
            Inclui snapshot da Memória Viva ({memory.length}/500) no pacote JSON.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-[12px] bg-[#131d27] hover:bg-[#192634] text-[#e0f8e9] border border-[#1a2c22] rounded-[3px] cursor-pointer"
          >
            FECHAR
          </button>
        </div>
      </div>
    </div>
  );
};

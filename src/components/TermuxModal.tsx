import React, { useState } from 'react';
import { X, Terminal, Copy, Check, Download } from 'lucide-react';
import { NoctProfile } from '../types/noct.ts';
import { generateTermuxPythonScript } from '../utils/noctEngine.ts';

interface TermuxModalProps {
  isOpen: boolean;
  personaName: string;
  profile: NoctProfile;
  onClose: () => void;
}

export const TermuxModal: React.FC<TermuxModalProps> = ({
  isOpen,
  personaName,
  profile,
  onClose,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!isOpen) return null;

  const pythonCode = generateTermuxPythonScript(personaName, profile);
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const pkgSetupCmd = `pkg update -y && pkg install -y python curl`;
  const curlInstallCmd = `curl -fsSL "${origin}/api/noct/termux-script?persona=${encodeURIComponent(
    personaName
  )}&profile=${encodeURIComponent(profile)}" -o noct.py && python noct.py`;
  const voicePkgCmd = `pkg install -y termux-api`;

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // ignore
    }
  };

  const handleDownloadPy = () => {
    const blob = new Blob([pythonCode], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'noct_termux.py';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 bg-black/85 z-[9000] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="termux-modal-title"
    >
      <div className="bg-[#0d131a] border border-[#00ff66] rounded-[4px] w-full max-w-[640px] max-h-[88vh] flex flex-col shadow-2xl">
        <div className="px-4 py-3 border-b border-[#1a2c22] flex justify-between items-center text-[#00ff66]">
          <h3 id="termux-modal-title" className="font-bold text-sm flex items-center gap-2">
            <Terminal className="w-4 h-4" />
            <span>TERMUX PRO PERSONAGEM (NOCT V12 CLI)</span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela do Termux"
            className="text-[#e0f8e9] hover:text-[#00ff66] p-1 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto flex flex-col gap-3.5 text-[12px]">
          <p className="text-[#e0f8e9] leading-relaxed">
            Instale e rode o personagem <strong className="text-[#00ff66]">NOCT (00_40)</strong> direto no seu{' '}
            <strong className="text-[#ffaa00]">Termux (Android)</strong> com todos os comandos (
            <code>!pedagogo</code>, <code>!bussola</code>, <code>!codigo</code>, <code>!blindagem</code>,{' '}
            <code>!backup</code>), Memória Viva em <code>~/.noct_v12_memoria.json</code> e voz opcional via{' '}
            <code>termux-tts-speak</code>.
          </p>

          {/* Step 1 */}
          <div className="p-3 rounded-[3px] bg-[#070a0e] border border-[#1a2c22] flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[#00ff66] font-bold text-[11px]">
                1. PREPARAR TERMUX (só na primeira vez)
              </span>
              <button
                type="button"
                onClick={() => handleCopy(pkgSetupCmd, 'pkg')}
                className="px-2 py-1 text-[10px] bg-[#131d27] hover:bg-[#192634] text-[#e0f8e9] border border-[#1a2c22] rounded-[3px] flex items-center gap-1 cursor-pointer"
              >
                {copiedId === 'pkg' ? <Check className="w-3 h-3 text-[#00ff66]" /> : <Copy className="w-3 h-3" />}
                <span>{copiedId === 'pkg' ? 'COPIADO' : 'COPIAR'}</span>
              </button>
            </div>
            <pre className="text-[11px] text-[#e0f8e9] overflow-x-auto">{pkgSetupCmd}</pre>
          </div>

          {/* Step 2 */}
          <div className="p-3 rounded-[3px] bg-[#070a0e] border border-[#1a2c22] flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[#00ff66] font-bold text-[11px]">
                2. BAIXAR E RODAR NOCT NO TERMUX (1 linha)
              </span>
              <button
                type="button"
                onClick={() => handleCopy(curlInstallCmd, 'curl')}
                className="px-2 py-1 text-[10px] bg-[#131d27] hover:bg-[#192634] text-[#e0f8e9] border border-[#1a2c22] rounded-[3px] flex items-center gap-1 cursor-pointer"
              >
                {copiedId === 'curl' ? <Check className="w-3 h-3 text-[#00ff66]" /> : <Copy className="w-3 h-3" />}
                <span>{copiedId === 'curl' ? 'COPIADO' : 'COPIAR'}</span>
              </button>
            </div>
            <pre className="text-[11px] text-[#e0f8e9] overflow-x-auto whitespace-pre-wrap break-all">
              {curlInstallCmd}
            </pre>
            <span className="text-[10px] text-[#7da58d]">
              Zero dependências pip pesadas: usa Python puro + urllib direto nos modelos Gemini!
            </span>
          </div>

          {/* Step 3 Optional Voice */}
          <div className="p-3 rounded-[3px] bg-[#070a0e] border border-[#1a2c22] flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[#ffaa00] font-bold text-[11px]">
                3. VOZ NO ANDROID (opcional - comando !voz dentro do script)
              </span>
              <button
                type="button"
                onClick={() => handleCopy(voicePkgCmd, 'voice')}
                className="px-2 py-1 text-[10px] bg-[#131d27] hover:bg-[#192634] text-[#e0f8e9] border border-[#1a2c22] rounded-[3px] flex items-center gap-1 cursor-pointer"
              >
                {copiedId === 'voice' ? <Check className="w-3 h-3 text-[#00ff66]" /> : <Copy className="w-3 h-3" />}
                <span>{copiedId === 'voice' ? 'COPIADO' : 'COPIAR'}</span>
              </button>
            </div>
            <pre className="text-[11px] text-[#e0f8e9] overflow-x-auto">{voicePkgCmd}</pre>
          </div>

          {/* Direct Download / Script Copy */}
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={handleDownloadPy}
              className="px-3.5 py-2 text-[12px] bg-[#00ff66] hover:bg-[#00cc52] text-black font-bold rounded-[3px] flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>BAIXAR noct_termux.py</span>
            </button>

            <button
              type="button"
              onClick={() => handleCopy(pythonCode, 'py')}
              className="px-3.5 py-2 text-[12px] bg-[#131d27] hover:bg-[#192634] text-[#e0f8e9] border border-[#1a2c22] rounded-[3px] flex items-center gap-1.5 cursor-pointer"
            >
              {copiedId === 'py' ? <Check className="w-4 h-4 text-[#00ff66]" /> : <Copy className="w-4 h-4" />}
              <span>{copiedId === 'py' ? 'CÓDIGO COPIADO!' : 'COPIAR CÓDIGO PYTHON'}</span>
            </button>
          </div>

          <details className="bg-[#070a0e] border border-[#1a2c22] rounded-[3px] p-2.5">
            <summary className="cursor-pointer text-[#7da58d] hover:text-[#e0f8e9] text-[11px] font-bold">
              Ver prévia do script noct_termux.py ({pythonCode.split('\n').length} linhas)
            </summary>
            <pre className="mt-2 max-h-48 overflow-auto text-[10px] text-[#7da58d] leading-relaxed">
              {pythonCode}
            </pre>
          </details>
        </div>

        <div className="px-4 py-3 border-t border-[#1a2c22] text-right">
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

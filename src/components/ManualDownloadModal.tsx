import React, { useState } from 'react';
import {
  X,
  Download,
  BookOpen,
  Terminal,
  Copy,
  Check,
  Loader2,
  AlertCircle,
  Package,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';

interface ManualDownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
  authToken: string;
  onAuthExpired: () => void;
}

const TERMUX_CMD = `pkg update -y && pkg install -y unzip nodejs-lts git
unzip NOCT-FENIX-AZUL-COMPLETO.zip -d noct-fenix-azul
cd noct-fenix-azul
chmod +x instalar_termux.sh
./instalar_termux.sh
npm run dev`;

const GITHUB_PUSH_CMD = `cd noct-fenix-azul
git init
git add .
git commit -m "NOCT Fenix Azul completo"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/SEU_REPOSITORIO.git
git push -u origin main`;

const GITHUB_CLONE_CMD = `git clone https://github.com/SEU_USUARIO/SEU_REPOSITORIO.git
cd SEU_REPOSITORIO
chmod +x instalar_termux.sh
./instalar_termux.sh
npm run dev`;

export const ManualDownloadModal: React.FC<ManualDownloadModalProps> = ({
  isOpen,
  onClose,
  authToken,
  onAuthExpired,
}) => {
  const [downloading, setDownloading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'pacote' | 'termux' | 'github'>('pacote');

  if (!isOpen) return null;

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(id);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleDownloadZip = async () => {
    if (downloading) return;
    setDownloading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const resp = await fetch('/api/export/bundle', {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });

      if (resp.status === 401) {
        onAuthExpired();
        return;
      }

      if (!resp.ok) {
        const errData = await resp.json().catch(() => null);
        throw new Error(errData?.error || 'Falha ao gerar o pacote ZIP.');
      }

      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'NOCT-FENIX-AZUL-COMPLETO.zip';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setSuccessMsg('Pacote completo baixado com sucesso (inclui manual e script Termux)!');
    } catch (err: unknown) {
      setErrorMsg((err as Error)?.message || 'Erro ao baixar o pacote.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Baixar Pacote Completo e Manual"
    >
      <div className="w-full max-w-lg bg-[#071122] border border-cyan-400/60 rounded-2xl shadow-[0_0_36px_rgba(14,165,233,0.28)] overflow-hidden text-slate-100 flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#0a1830] border-b border-cyan-500/30 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-sky-500/20 border border-cyan-400/60 flex items-center justify-center shrink-0">
              <Package className="w-4 h-4 text-[#00e5ff]" />
            </div>
            <div className="min-w-0">
              <h2 className="font-bold text-sm text-white truncate">
                Pacote Completo &amp; Manual
              </h2>
              <p className="text-[11px] text-cyan-200/80 truncate">
                Tudo junto para Termux, GitHub e Android
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Fechar"
            className="p-1.5 text-slate-400 hover:text-white rounded-full hover:bg-white/10 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-3 bg-[#050d1b] border-b border-cyan-500/20 text-xs font-semibold shrink-0">
          {[
            { id: 'pacote', label: 'Pacote ZIP' },
            { id: 'termux', label: 'Termux' },
            { id: 'github', label: 'GitHub' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as 'pacote' | 'termux' | 'github')}
              className={`py-2.5 px-2 border-b-2 transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'border-[#00e5ff] text-[#00e5ff] bg-sky-500/10'
                  : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="p-4 space-y-3.5 overflow-y-auto text-xs leading-relaxed">
          {activeTab === 'pacote' && (
            <>
              <div className="p-3 rounded-xl bg-[#0a1a34] border border-cyan-500/30 space-y-2">
                <div className="font-bold text-cyan-200 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-[#00e5ff]" />
                  <span>O que vem dentro do arquivo único (.ZIP):</span>
                </div>
                <ul className="space-y-1 text-slate-200 text-[11px] pl-1">
                  <li className="flex items-start gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#00e5ff] shrink-0 mt-0.5" />
                    <span>Interface completa <strong>Fênix Azul</strong> + imagens + servidor Node/Express</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#00e5ff] shrink-0 mt-0.5" />
                    <span>Chave Key real (<code>FNX-...</code>), Voz Neural 24kHz, Memória, Web e Autonomia 5 Fases</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Smartphone className="w-3.5 h-3.5 text-[#00e5ff] shrink-0 mt-0.5" />
                    <span>Pasta <code>noct-android/</code> + automação APK para GitHub Actions</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Terminal className="w-3.5 h-3.5 text-[#00e5ff] shrink-0 mt-0.5" />
                    <span>Script <code>instalar_termux.sh</code> + <code>MANUAL_DE_INSTRUCOES.md</code></span>
                  </li>
                </ul>
              </div>

              <div className="p-2.5 rounded-xl bg-[#050d1b] border border-sky-500/20 text-[11px] text-slate-300">
                Por segurança, o pacote <strong>não inclui</strong> <code>.env</code> nem senhas reais — apenas o modelo <code>.env.example</code> pronto para você preencher no local.
              </div>

              {errorMsg && (
                <div className="p-2.5 rounded-xl bg-rose-950/80 border border-rose-500/60 text-rose-200 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {successMsg && (
                <div className="p-2.5 rounded-xl bg-emerald-950/70 border border-emerald-400/60 text-emerald-200 text-xs flex items-center gap-2">
                  <Check className="w-4 h-4 shrink-0 text-emerald-400" />
                  <span>{successMsg}</span>
                </div>
              )}

              <button
                onClick={handleDownloadZip}
                disabled={downloading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#0ea5e9] to-[#00e5ff] hover:from-[#38bdf8] hover:to-[#22d3ee] text-[#04111f] font-extrabold text-sm flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(0,229,255,0.3)] cursor-pointer disabled:opacity-60 transition-all"
              >
                {downloading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>MONTANDO PACOTE...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>BAIXAR TUDO (.ZIP + MANUAL)</span>
                  </>
                )}
              </button>
            </>
          )}

          {activeTab === 'termux' && (
            <div className="space-y-3">
              <p className="text-[11px] text-slate-300">
                Depois de baixar o ZIP para a pasta de Downloads do celular, rode no <strong>Termux</strong>:
              </p>
              <div className="rounded-xl bg-[#040a14] border border-cyan-500/35 overflow-hidden">
                <div className="flex items-center justify-between px-3 py-1.5 bg-[#0a1830] border-b border-cyan-500/20">
                  <span className="text-[10px] font-bold text-cyan-200">Instalar e rodar no Termux</span>
                  <button
                    onClick={() => handleCopy(TERMUX_CMD, 'termux')}
                    className="flex items-center gap-1 text-[10px] text-cyan-200 hover:text-white cursor-pointer"
                  >
                    {copiedKey === 'termux' ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span>Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copiar</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-3 text-[11px] font-mono text-cyan-100 overflow-x-auto leading-relaxed">
                  <code>{TERMUX_CMD}</code>
                </pre>
              </div>
              <p className="text-[11px] text-slate-400">
                Depois abra <code className="text-cyan-300">http://localhost:3000</code> no navegador do celular. Edite <code>.env</code> se quiser ativar <code>GEMINI_API_KEY</code> ou definir <code>OWNER_PIN</code> fixo.
              </p>
            </div>
          )}

          {activeTab === 'github' && (
            <div className="space-y-3">
              <div className="rounded-xl bg-[#040a14] border border-cyan-500/35 overflow-hidden">
                <div className="flex items-center justify-between px-3 py-1.5 bg-[#0a1830] border-b border-cyan-500/20">
                  <span className="text-[10px] font-bold text-cyan-200">1. Subir para o GitHub</span>
                  <button
                    onClick={() => handleCopy(GITHUB_PUSH_CMD, 'push')}
                    className="flex items-center gap-1 text-[10px] text-cyan-200 hover:text-white cursor-pointer"
                  >
                    {copiedKey === 'push' ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span>Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copiar</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-3 text-[11px] font-mono text-cyan-100 overflow-x-auto leading-relaxed">
                  <code>{GITHUB_PUSH_CMD}</code>
                </pre>
              </div>

              <div className="rounded-xl bg-[#040a14] border border-cyan-500/35 overflow-hidden">
                <div className="flex items-center justify-between px-3 py-1.5 bg-[#0a1830] border-b border-cyan-500/20">
                  <span className="text-[10px] font-bold text-cyan-200">2. Baixar de volta (clone)</span>
                  <button
                    onClick={() => handleCopy(GITHUB_CLONE_CMD, 'clone')}
                    className="flex items-center gap-1 text-[10px] text-cyan-200 hover:text-white cursor-pointer"
                  >
                    {copiedKey === 'clone' ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span>Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copiar</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-3 text-[11px] font-mono text-cyan-100 overflow-x-auto leading-relaxed">
                  <code>{GITHUB_CLONE_CMD}</code>
                </pre>
              </div>

              <p className="text-[11px] text-slate-400">
                O arquivo <code>.gitignore</code> já impede o envio acidental de <code>.env</code> e <code>.noct_data/</code> para o repositório.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

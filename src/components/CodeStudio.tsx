import React, { useState } from 'react';
import {
  Code2,
  Sparkles,
  Copy,
  Check,
  Bookmark,
  Download,
  Terminal,
  Cpu,
  ShieldCheck,
  FileCode,
  Zap,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { MarkdownRenderer } from './MarkdownRenderer.tsx';
import { parseCodeBlocks } from '../utils/aiHelpers.ts';

interface CodeStudioProps {
  onSaveToHistory: (title: string, prompt: string, content: string, mode: 'coder') => void;
}

const LANGUAGES = [
  'TypeScript',
  'JavaScript',
  'Python',
  'Go',
  'Rust',
  'SQL (PostgreSQL)',
  'C#',
  'Java',
];

const CODE_PRESETS = [
  {
    title: 'Autenticação JWT com Refresh Token',
    desc: 'Arquitetura com cookies HTTP-only, rotação de tokens e middleware de validação',
    lang: 'TypeScript',
    framework: 'Express / Node.js',
    prompt: 'Implemente um sistema completo e seguro de autenticação JWT com Refresh Tokens em cookies HttpOnly, rotação de chaves e middleware de proteção de rotas em TypeScript.',
  },
  {
    title: 'Algoritmo de Rate Limiter (Token Bucket)',
    desc: 'Controle de taxa distribuído de alta performance com testes unitários',
    lang: 'TypeScript',
    framework: 'Node.js / Redis',
    prompt: 'Implemente um algoritmo de Rate Limiting baseado em Token Bucket com suporte a Redis ou memória local, com testes unitários demonstrando o comportamento sob carga.',
  },
  {
    title: 'Custom Hook React useDebounce & Cache',
    desc: 'Hook tipado com debounce ajustável, abort controller e cache de requisições',
    lang: 'TypeScript',
    framework: 'React 19',
    prompt: 'Escreva um custom hook React 19 completo chamado useDebounceQuery que gerencia chamadas de busca, com debounce configurável, cancelamento de requisições pendentes via AbortController e cache simples em memória.',
  },
  {
    title: 'Pipeline de Dados & Validação com Zod',
    desc: 'Validação de payloads complexos com tratamento de erros robusto',
    lang: 'TypeScript',
    framework: 'Zod & Node.js',
    prompt: 'Crie um validador de esquema completo para uma API de e-commerce usando Zod ou TypeScript puro, convertendo entradas inseguras em dados tipados com mensagens de erro humanizadas.',
  },
];

export const CodeStudio: React.FC<CodeStudioProps> = ({ onSaveToHistory }) => {
  const [prompt, setPrompt] = useState(CODE_PRESETS[0].prompt);
  const [language, setLanguage] = useState('TypeScript');
  const [framework, setFramework] = useState('React / Node.js');
  const [output, setOutput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim() || isLoading) return;
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/ai/code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          language,
          framework,
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Erro ao gerar código');
      }

      setOutput(data.codeOutput);

      try {
        confetti({
          particleCount: 25,
          spread: 60,
          origin: { y: 0.7 },
        });
      } catch {
        // ignore
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Falha ao conectar com o motor de código.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!output) return;
    try {
      // If code blocks exist, copy the first code block, else the whole text
      const blocks = parseCodeBlocks(output);
      const textToCopy = blocks.length > 0 ? blocks[0].code : output;
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  const handleDownload = () => {
    if (!output) return;
    const blocks = parseCodeBlocks(output);
    const code = blocks.length > 0 ? blocks[0].code : output;
    const ext = language.toLowerCase().includes('typescript')
      ? 'ts'
      : language.toLowerCase().includes('python')
      ? 'py'
      : 'txt';
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nexus-code-${Date.now()}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-6xl mx-auto px-2 sm:px-4 py-2">
      {/* Presets */}
      <div className="mb-4">
        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-indigo-400" />
          Receitas de Arquitetura & Código
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {CODE_PRESETS.map((preset, idx) => (
            <button
              key={idx}
              onClick={() => {
                setPrompt(preset.prompt);
                setLanguage(preset.lang);
                setFramework(preset.framework);
              }}
              className="p-3 rounded-xl bg-slate-900/80 hover:bg-slate-850 border border-slate-800 hover:border-indigo-500/50 text-left transition cursor-pointer group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                    {preset.lang}
                  </span>
                  <Code2 className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-400" />
                </div>
                <h4 className="text-xs font-bold text-slate-200 group-hover:text-white line-clamp-1">
                  {preset.title}
                </h4>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                  {preset.desc}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Input parameters */}
        <div className="lg:col-span-5 space-y-4 bg-slate-900/70 p-5 rounded-2xl border border-slate-800">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5 flex items-center gap-1">
              <Terminal className="w-3.5 h-3.5 text-indigo-400" />
              O que você precisa implementar?
            </label>
            <textarea
              rows={5}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Descreva a função, classe, algoritmo ou arquitetura que deseja gerar..."
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 leading-relaxed font-mono text-xs sm:text-sm"
              aria-label="Descrição do código para gerar"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Linguagem
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer"
                aria-label="Selecionar linguagem de programação"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Framework / Ambiente
              </label>
              <input
                type="text"
                value={framework}
                onChange={(e) => setFramework(e.target.value)}
                placeholder="Ex: React, FastAPI, Node.js..."
                className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs space-y-2 text-slate-400">
            <div className="flex items-center gap-2 text-indigo-300 font-semibold">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Garantias do Arquiteto Nexus
            </div>
            <p className="text-[11px] leading-relaxed">
              O modelo gera tipagem estrita, modularidade, tratamento defensivo de exceções e exemplos de testes unitários.
            </p>
          </div>

          <button
            onClick={handleGenerate}
            disabled={isLoading || !prompt.trim()}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-600 via-indigo-600 to-violet-600 hover:from-cyan-500 hover:to-violet-500 disabled:opacity-40 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition cursor-pointer"
            aria-label="Gerar código com inteligência artificial"
          >
            {isLoading ? (
              <>
                <Sparkles className="w-4 h-4 animate-spin text-cyan-200" />
                <span>Compilando arquitetura com Gemini...</span>
              </>
            ) : (
              <>
                <Code2 className="w-4 h-4" />
                <span>Gerar Código & Arquitetura</span>
              </>
            )}
          </button>

          {error && (
            <p className="text-xs text-rose-400 bg-rose-500/10 p-2.5 rounded-lg border border-rose-500/20">
              {error}
            </p>
          )}
        </div>

        {/* Code Output Viewer */}
        <div className="lg:col-span-7 bg-slate-900/70 p-5 rounded-2xl border border-slate-800 flex flex-col min-h-[460px]">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                <FileCode className="w-4 h-4 text-cyan-400" />
                Código Gerado
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                {language}
              </span>
            </div>

            {output && (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs transition cursor-pointer"
                  aria-label="Copiar código gerado"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Código Copiado' : 'Copiar Código'}</span>
                </button>
                <button
                  onClick={() => onSaveToHistory(prompt.slice(0, 35) + '...', prompt, output, 'coder')}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-amber-300 transition cursor-pointer"
                  title="Salvar nos Favoritos"
                  aria-label="Salvar nos Favoritos"
                >
                  <Bookmark className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={handleDownload}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition cursor-pointer"
                  title="Baixar arquivo de código"
                  aria-label="Baixar arquivo de código"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto max-h-[550px] pr-2 scrollbar-thin">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center h-64 text-center">
                <div className="w-12 h-12 rounded-2xl bg-cyan-600/20 flex items-center justify-center text-cyan-400 mb-3 animate-pulse">
                  <Code2 className="w-6 h-6 animate-spin" />
                </div>
                <h4 className="text-sm font-semibold text-slate-200">
                  Gerando implementação limpa e testes unitários...
                </h4>
                <p className="text-xs text-slate-400 mt-1">
                  O Gemini 3.8 Flash está sintetizando código robusto e tipado.
                </p>
              </div>
            ) : output ? (
              <MarkdownRenderer content={output} />
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-center text-slate-500">
                <Terminal className="w-8 h-8 mb-2 opacity-40" />
                <p className="text-sm">Selecione uma receita acima ou descreva o que deseja programar.</p>
                <p className="text-xs mt-1">Gera código completo, padrões de design e testes.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

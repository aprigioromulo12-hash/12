import React, { useState } from 'react';
import {
  Wand2,
  Sparkles,
  Copy,
  Check,
  Send,
  Bookmark,
  ArrowRight,
  Brain,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { MarkdownRenderer } from './MarkdownRenderer.tsx';
import { enhancePromptLogic } from '../utils/aiHelpers.ts';

interface PromptLabProps {
  onSendToChat: (enhancedPrompt: string) => void;
  onSaveToHistory: (title: string, prompt: string, content: string, mode: 'enhancer') => void;
}

const RAW_EXAMPLES = [
  'como criar um saas de sucesso',
  'escrever um post para o linkedin sobre inteligência artificial',
  'fazer um código de busca binária',
  'resumo do livro hábitos atômicos',
  'planejar um roteiro de viagem de 7 dias para o japão',
];

export const PromptLab: React.FC<PromptLabProps> = ({ onSendToChat, onSaveToHistory }) => {
  const [rawPrompt, setRawPrompt] = useState(RAW_EXAMPLES[0]);
  const [goal, setGoal] = useState('Máxima profundidade prática, clareza e autoridade');
  const [enhancedResult, setEnhancedResult] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleEnhance = async () => {
    if (!rawPrompt.trim() || isLoading) return;
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/ai/enhance-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userPrompt: rawPrompt,
          targetGoal: goal,
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        // Fallback to local heuristic algorithmic enhancer
        const fallback = enhancePromptLogic(rawPrompt, 'detailed');
        setEnhancedResult(fallback);
      } else {
        setEnhancedResult(data.enhanced);
      }

      try {
        confetti({
          particleCount: 25,
          spread: 60,
          origin: { y: 0.7 },
        });
      } catch {
        // ignore
      }
    } catch {
      // Local algorithmic fallback
      const fallback = enhancePromptLogic(rawPrompt, 'detailed');
      setEnhancedResult(fallback);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!enhancedResult) return;
    try {
      await navigator.clipboard.writeText(enhancedResult);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-2 sm:px-4 py-2">
      {/* Introduction Banner */}
      <div className="mb-4 p-4 rounded-2xl bg-gradient-to-r from-indigo-900/40 via-violet-900/30 to-slate-900 border border-indigo-500/30 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-600/30 text-indigo-300">
            <Wand2 className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">
              Laboratório de Engenharia de Prompts (Prompt Enhancer)
            </h3>
            <p className="text-xs text-slate-300">
              Transforme comandos simples em Mega-Prompts estruturados para extrair o potencial máximo de qualquer IA.
            </p>
          </div>
        </div>
      </div>

      {/* Raw examples pill */}
      <div className="mb-4">
        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-indigo-400" />
          Prompts Básicos para Testar:
        </label>
        <div className="flex flex-wrap gap-2">
          {RAW_EXAMPLES.map((ex, i) => (
            <button
              key={i}
              onClick={() => setRawPrompt(ex)}
              className="text-xs px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-indigo-500/40 text-slate-300 hover:text-white transition cursor-pointer"
            >
              "{ex}"
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Input */}
        <div className="lg:col-span-5 space-y-4 bg-slate-900/70 p-5 rounded-2xl border border-slate-800">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">
              Seu Prompt Atual (Simples ou Rascunho)
            </label>
            <textarea
              rows={4}
              value={rawPrompt}
              onChange={(e) => setRawPrompt(e.target.value)}
              placeholder="Ex: Como escrever um bom currículo..."
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 leading-relaxed"
              aria-label="Prompt original para aprimorar"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">
              Objetivo Principal da Resposta
            </label>
            <input
              type="text"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="Ex: Resposta técnica, persuasiva, com plano de ação..."
              className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Quick Guide */}
          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-xs text-slate-400 space-y-1.5">
            <span className="font-semibold text-indigo-300 flex items-center gap-1">
              <Brain className="w-3.5 h-3.5" />
              O que a IA vai adicionar ao seu prompt:
            </span>
            <ul className="list-disc list-inside text-[11px] space-y-1 text-slate-400">
              <li>Persona e Papel Especialista (Role Prompting)</li>
              <li>Contexto delimitado e critérios de qualidade</li>
              <li>Formatação de saída requerida (Markdown / Tabelas)</li>
              <li>Instruções para evitar alucinações e respostas genéricas</li>
            </ul>
          </div>

          <button
            onClick={handleEnhance}
            disabled={isLoading || !rawPrompt.trim()}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 disabled:opacity-40 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition cursor-pointer"
            aria-label="Aprimorar prompt com inteligência artificial"
          >
            {isLoading ? (
              <>
                <Sparkles className="w-4 h-4 animate-spin text-indigo-200" />
                <span>Otimizando Prompt com Gemini...</span>
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4" />
                <span>Gerar Mega-Prompt Otimizado</span>
              </>
            )}
          </button>

          {error && (
            <p className="text-xs text-rose-400 bg-rose-500/10 p-2.5 rounded-lg border border-rose-500/20">
              {error}
            </p>
          )}
        </div>

        {/* Right: Output */}
        <div className="lg:col-span-7 bg-slate-900/70 p-5 rounded-2xl border border-slate-800 flex flex-col min-h-[460px]">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
            <span className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              Prompt de Alta Performance
            </span>

            {enhancedResult && (
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs transition cursor-pointer"
                  aria-label="Copiar prompt otimizado"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copiado' : 'Copiar'}</span>
                </button>
                <button
                  onClick={() =>
                    onSaveToHistory(
                      `Prompt Refinado: ${rawPrompt.slice(0, 30)}...`,
                      rawPrompt,
                      enhancedResult,
                      'enhancer'
                    )
                  }
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-amber-300 transition cursor-pointer"
                  title="Salvar nos Favoritos"
                  aria-label="Salvar nos Favoritos"
                >
                  <Bookmark className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onSendToChat(enhancedResult)}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs shadow-md transition cursor-pointer"
                  title="Executar no Chat"
                  aria-label="Executar prompt otimizado no chat"
                >
                  <span>Executar no Chat</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto max-h-[550px] pr-2 scrollbar-thin">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center h-64 text-center">
                <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 flex items-center justify-center text-indigo-400 mb-3 animate-pulse">
                  <Wand2 className="w-6 h-6 animate-spin" />
                </div>
                <h4 className="text-sm font-semibold text-slate-200">
                  Aplicando princípios de Engenharia de Prompts...
                </h4>
                <p className="text-xs text-slate-400 mt-1">
                  Enriquecendo com persona, restrições e estrutura de resposta ideal.
                </p>
              </div>
            ) : enhancedResult ? (
              <MarkdownRenderer content={enhancedResult} />
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-center text-slate-500">
                <Wand2 className="w-8 h-8 mb-2 opacity-40" />
                <p className="text-sm">Digite uma ideia no lado esquerdo para receber a versão profissional.</p>
                <p className="text-xs mt-1">Garante respostas 5x mais ricas de qualquer modelo de IA.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

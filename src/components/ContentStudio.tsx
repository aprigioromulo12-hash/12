import React, { useState } from 'react';
import {
  PenTool,
  Sparkles,
  Copy,
  Check,
  Bookmark,
  Download,
  RotateCcw,
  BookOpen,
  Briefcase,
  Video,
  Mail,
  Zap,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { MarkdownRenderer } from './MarkdownRenderer.tsx';
import { formatTokenEstimate } from '../utils/aiHelpers.ts';

interface ContentStudioProps {
  onSaveToHistory: (title: string, prompt: string, content: string, mode: 'writer') => void;
}

const TEMPLATES = [
  {
    id: 'article',
    title: 'Artigo / Newsletter',
    icon: <BookOpen className="w-4 h-4 text-indigo-400" />,
    defaultTopic: 'O impacto dos agentes autônomos de IA no futuro do trabalho e na produtividade corporativa',
    tone: 'Analítico e provocativo',
    length: 'Aprofundado (~1000 palavras)',
  },
  {
    id: 'business',
    title: 'Plano de Negócios & Pitch',
    icon: <Briefcase className="w-4 h-4 text-emerald-400" />,
    defaultTopic: 'Plano de negócio para uma plataforma de IA para otimização de logística reversa e sustentabilidade',
    tone: 'Corporativo e persuasivo',
    length: 'Estruturado com métricas e projeções',
  },
  {
    id: 'video',
    title: 'Roteiro de Vídeo / Podcast',
    icon: <Video className="w-4 h-4 text-amber-400" />,
    defaultTopic: 'Roteiro dinâmico de 5 minutos explicando como funcionam os Modelos Fundamentais de IA',
    tone: 'Envolvente, rítmico e didático',
    length: 'Com gancho inicial, tópicos e chamada para ação',
  },
  {
    id: 'copy',
    title: 'Email & Copywriting de Alta Conversão',
    icon: <Mail className="w-4 h-4 text-rose-400" />,
    defaultTopic: 'Sequência de e-mails de lançamento de um novo curso avançado de Engenharia de Prompts',
    tone: 'Direto, focado em benefícios e com gatilhos de urgência',
    length: '3 variações de emails com linhas de assunto',
  },
];

export const ContentStudio: React.FC<ContentStudioProps> = ({ onSaveToHistory }) => {
  const [topic, setTopic] = useState(TEMPLATES[0].defaultTopic);
  const [tone, setTone] = useState(TEMPLATES[0].tone);
  const [length, setLength] = useState('Completo e aprofundado');
  const [targetAudience, setTargetAudience] = useState('Profissionais, executivos e entusiastas de tecnologia');
  const [output, setOutput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const applyTemplate = (tmpl: typeof TEMPLATES[0]) => {
    setTopic(tmpl.defaultTopic);
    setTone(tmpl.tone);
    setLength(tmpl.length);
  };

  const handleGenerate = async () => {
    if (!topic.trim() || isLoading) return;
    setIsLoading(true);
    setError(null);

    const fullPrompt = `Crie um conteúdo completo e de alto padrão sobre o seguinte tema:
Tema / Objetivo: ${topic}
Público-alvo: ${targetAudience}
Tom de voz: ${tone}
Extensão / Formato esperado: ${length}

Diretrizes:
- Crie um título memorável e cativante.
- Divida o texto com subtítulos claros (Markdown ## e ###).
- Use bullet points nos pontos de destaque para leitura rápida.
- Entregue um texto 100% pronto para publicação, sem comentários preliminares.`;

    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: fullPrompt,
          systemInstruction: 'Você é um redator sênior, autor premiado e estrategista de comunicação.',
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Erro ao gerar conteúdo');
      }

      setOutput(data.result);

      try {
        confetti({
          particleCount: 30,
          spread: 60,
          origin: { y: 0.7 },
        });
      } catch {
        // ignore
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Falha ao conectar com o motor de geração.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  const handleDownload = () => {
    if (!output) return;
    const blob = new Blob([output], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `artigo-nexus-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-6xl mx-auto px-2 sm:px-4 py-2">
      {/* Templates Selector */}
      <div className="mb-4">
        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-indigo-400" />
          Modelos Prontos de Criação
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {TEMPLATES.map((tmpl) => (
            <button
              key={tmpl.id}
              onClick={() => applyTemplate(tmpl)}
              className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-900/80 hover:bg-slate-850 border border-slate-800 hover:border-indigo-500/50 text-left transition cursor-pointer group"
            >
              <div className="p-2 rounded-lg bg-slate-800 group-hover:bg-indigo-600/20 transition">
                {tmpl.icon}
              </div>
              <div className="overflow-hidden">
                <h4 className="text-xs font-bold text-slate-200 group-hover:text-white truncate">
                  {tmpl.title}
                </h4>
                <p className="text-[11px] text-slate-400 truncate">{tmpl.tone}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Form Left, Output Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Form: Configuration */}
        <div className="lg:col-span-5 space-y-4 bg-slate-900/70 p-5 rounded-2xl border border-slate-800">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5 flex items-center gap-1">
              <PenTool className="w-3.5 h-3.5 text-indigo-400" />
              Tema ou Assunto do Conteúdo
            </label>
            <textarea
              rows={4}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Descreva sobre o que deseja escrever..."
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 leading-relaxed"
              aria-label="Tema ou assunto para gerar conteúdo"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Tom de Voz
              </label>
              <input
                type="text"
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                placeholder="Ex: Persuasivo, Acadêmico..."
                className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Público-Alvo
              </label>
              <input
                type="text"
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                placeholder="Ex: Desenvolvedores, C-levels..."
                className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1">
              Extensão & Formato
            </label>
            <input
              type="text"
              value={length}
              onChange={(e) => setLength(e.target.value)}
              placeholder="Ex: Artigo detalhado com 800 palavras..."
              className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <button
            onClick={handleGenerate}
            disabled={isLoading || !topic.trim()}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-40 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition cursor-pointer"
            aria-label="Gerar conteúdo com inteligência artificial"
          >
            {isLoading ? (
              <>
                <Sparkles className="w-4 h-4 animate-spin text-indigo-200" />
                <span>Gerando com Gemini 3.8 Flash...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Gerar Conteúdo com Inteligência Artificial</span>
              </>
            )}
          </button>

          {error && (
            <p className="text-xs text-rose-400 bg-rose-500/10 p-2.5 rounded-lg border border-rose-500/20">
              {error}
            </p>
          )}
        </div>

        {/* Right Output: Rendered Article */}
        <div className="lg:col-span-7 bg-slate-900/70 p-5 rounded-2xl border border-slate-800 flex flex-col min-h-[460px]">
          {/* Header Actions */}
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-200 uppercase tracking-wider">
                Conteúdo Gerado
              </span>
              {output && (
                <span className="text-[11px] text-slate-500 font-mono">
                  ~{formatTokenEstimate(output)} tokens
                </span>
              )}
            </div>

            {output && (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs transition cursor-pointer"
                  aria-label="Copiar conteúdo gerado"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copiado' : 'Copiar'}</span>
                </button>
                <button
                  onClick={() => onSaveToHistory(topic.slice(0, 35) + '...', topic, output, 'writer')}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-amber-300 transition cursor-pointer"
                  title="Salvar nos Favoritos"
                  aria-label="Salvar nos Favoritos"
                >
                  <Bookmark className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={handleDownload}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition cursor-pointer"
                  title="Baixar em Markdown (.md)"
                  aria-label="Baixar artigo em Markdown"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Content Body */}
          <div className="flex-1 overflow-y-auto max-h-[550px] pr-2 scrollbar-thin">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center h-64 text-center">
                <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 flex items-center justify-center text-indigo-400 mb-3 animate-pulse">
                  <PenTool className="w-6 h-6 animate-bounce" />
                </div>
                <h4 className="text-sm font-semibold text-slate-200">
                  Estruturando conteúdo com alta densidade intelectual...
                </h4>
                <p className="text-xs text-slate-400 mt-1">
                  O Gemini 3.8 Flash está redigindo os parágrafos com títulos e formatação.
                </p>
              </div>
            ) : output ? (
              <MarkdownRenderer content={output} />
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-center text-slate-500">
                <PenTool className="w-8 h-8 mb-2 opacity-40" />
                <p className="text-sm">Preencha o tema à esquerda e clique em "Gerar Conteúdo".</p>
                <p className="text-xs mt-1">Ou clique em um dos modelos prontos acima.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

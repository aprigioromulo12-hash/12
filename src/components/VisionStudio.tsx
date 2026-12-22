import React, { useState } from 'react';
import {
  Eye,
  Upload,
  Sparkles,
  Copy,
  Check,
  Bookmark,
  Image as ImageIcon,
  ScanText,
  Palette,
  Layers,
  Zap,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { MarkdownRenderer } from './MarkdownRenderer.tsx';

interface VisionStudioProps {
  onSaveToHistory: (title: string, prompt: string, content: string, mode: 'vision') => void;
}

// Pre-defined sample SVG/Canvas images so users can test immediately without searching their hard drive!
const SAMPLE_IMAGES = [
  {
    title: 'Gráfico & Métricas de Negócios',
    desc: 'Demonstrativo de crescimento trimestral e retenção',
    dataUrl:
      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="%230f172a"/><text x="40" y="50" fill="%2338bdf8" font-size="22" font-family="sans-serif" font-weight="bold">Relatorio Trimestral - ARR $2.4M</text><rect x="60" y="220" width="80" height="120" rx="8" fill="%236366f1"/><text x="80" y="210" fill="%23ffffff" font-size="14" font-family="sans-serif">Q1: $400k</text><rect x="180" y="160" width="80" height="180" rx="8" fill="%238b5cf6"/><text x="200" y="150" fill="%23ffffff" font-size="14" font-family="sans-serif">Q2: $650k</text><rect x="300" y="100" width="80" height="240" rx="8" fill="%23ec4899"/><text x="320" y="90" fill="%23ffffff" font-size="14" font-family="sans-serif">Q3: $950k</text><rect x="420" y="60" width="80" height="280" rx="8" fill="%2310b981"/><text x="435" y="50" fill="%23ffffff" font-size="14" font-family="sans-serif">Q4: $1.25M</text><line x1="40" y1="340" x2="560" y2="340" stroke="%23334155" stroke-width="2"/><text x="40" y="375" fill="%2394a3b8" font-size="13" font-family="sans-serif">Taxa de Churn: 1.2% | Retencao Liquida: 128%</text></svg>',
  },
  {
    title: 'Diagrama de Arquitetura em Nuvem',
    desc: 'Load Balancer, API Gateway, Clusters de IA e PostgreSQL',
    dataUrl:
      'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><rect width="600" height="400" fill="%23090d16"/><text x="50" y="50" fill="%23a855f7" font-size="20" font-family="sans-serif" font-weight="bold">Arquitetura Nexus AI Cloud</text><rect x="50" y="100" width="120" height="70" rx="10" fill="%231e293b" stroke="%2338bdf8" stroke-width="2"/><text x="65" y="140" fill="%23ffffff" font-size="13" font-family="sans-serif">CloudFront CDN</text><rect x="240" y="100" width="120" height="70" rx="10" fill="%231e293b" stroke="%236366f1" stroke-width="2"/><text x="255" y="140" fill="%23ffffff" font-size="13" font-family="sans-serif">API Gateway</text><rect x="430" y="100" width="130" height="70" rx="10" fill="%231e293b" stroke="%23ec4899" stroke-width="2"/><text x="440" y="140" fill="%23ffffff" font-size="13" font-family="sans-serif">Gemini 3.8 Flash</text><rect x="240" y="240" width="120" height="70" rx="10" fill="%231e293b" stroke="%2310b981" stroke-width="2"/><text x="250" y="280" fill="%23ffffff" font-size="13" font-family="sans-serif">PostgreSQL DB</text><line x1="170" y1="135" x2="240" y2="135" stroke="%2394a3b8" stroke-width="2"/><line x1="360" y1="135" x2="430" y2="135" stroke="%2394a3b8" stroke-width="2"/><line x1="300" y1="170" x2="300" y2="240" stroke="%2394a3b8" stroke-width="2"/></svg>',
  },
];

export const VisionStudio: React.FC<VisionStudioProps> = ({ onSaveToHistory }) => {
  const [selectedImage, setSelectedImage] = useState<string>(SAMPLE_IMAGES[0].dataUrl);
  const [imageName, setImageName] = useState<string>('Gráfico_Métricas.svg');
  const [prompt, setPrompt] = useState(
    'Analise esta imagem em detalhes: identifique as principais informações, tendências dos dados, interpretação do contexto e conclusões estratégicas.'
  );
  const [analysis, setAnalysis] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Por favor selecione um arquivo de imagem válido (PNG, JPEG, WebP, SVG).');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setSelectedImage(reader.result as string);
      setImageName(file.name);
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async () => {
    if (!selectedImage || isLoading) return;
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/ai/vision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: selectedImage,
          prompt,
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Falha ao analisar a imagem.');
      }

      setAnalysis(data.analysis);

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
      setError(err.message || 'Erro ao processar imagem com Gemini Vision.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!analysis) return;
    try {
      await navigator.clipboard.writeText(analysis);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-2 sm:px-4 py-2">
      {/* Sample Image selector */}
      <div className="mb-4">
        <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 block flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-indigo-400" />
          Imagens de Amostra para Teste Imediato
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SAMPLE_IMAGES.map((sample, idx) => (
            <button
              key={idx}
              onClick={() => {
                setSelectedImage(sample.dataUrl);
                setImageName(sample.title + '.svg');
              }}
              className="flex items-center gap-3 p-3 rounded-xl bg-slate-900/80 hover:bg-slate-850 border border-slate-800 hover:border-indigo-500/50 text-left transition cursor-pointer group"
            >
              <div className="w-12 h-10 rounded-lg overflow-hidden bg-slate-950 border border-slate-700/60 shrink-0">
                <img
                  src={sample.dataUrl}
                  alt={sample.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="overflow-hidden">
                <h4 className="text-xs font-bold text-slate-200 group-hover:text-white truncate">
                  {sample.title}
                </h4>
                <p className="text-[11px] text-slate-400 truncate">{sample.desc}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Image preview & Upload */}
        <div className="lg:col-span-5 space-y-4 bg-slate-900/70 p-5 rounded-2xl border border-slate-800">
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5 flex items-center justify-between">
              <span className="flex items-center gap-1">
                <ImageIcon className="w-3.5 h-3.5 text-indigo-400" />
                Imagem para Análise Visual
              </span>
              <span className="text-[11px] text-slate-400 font-mono truncate max-w-[150px]">
                {imageName}
              </span>
            </label>

            {/* Image Preview Box */}
            <div className="relative rounded-xl overflow-hidden bg-slate-950 border border-slate-800 min-h-[200px] flex items-center justify-center p-2 group">
              {selectedImage ? (
                <img
                  src={selectedImage}
                  alt="Visualização"
                  className="max-h-56 max-w-full rounded-lg object-contain shadow-lg"
                />
              ) : (
                <div className="text-center text-slate-500 p-4">
                  <Upload className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-xs">Nenhuma imagem selecionada</p>
                </div>
              )}

              {/* Upload Overlay Button */}
              <label className="absolute bottom-3 right-3 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg transition cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>Trocar Imagem</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                  aria-label="Fazer upload de imagem para análise"
                />
              </label>
            </div>
          </div>

          {/* Quick Prompts */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">
              Objetivo da Análise por IA
            </label>
            <div className="space-y-1.5 mb-2">
              <button
                type="button"
                onClick={() =>
                  setPrompt(
                    'Analise e descreva detalhadamente todos os elementos, contexto, cores, estética e mensagens desta imagem.'
                  )
                }
                className="w-full text-left px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-[11px] text-slate-300 hover:text-white border border-slate-800 transition cursor-pointer flex items-center gap-1.5"
              >
                <Eye className="w-3 h-3 text-cyan-400 shrink-0" />
                <span className="truncate">Descrição minuciosa da cena & objetos</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setPrompt(
                    'Faça OCR completo: extraia todo o texto legível desta imagem, números, rótulos e organize em tabela Markdown.'
                  )
                }
                className="w-full text-left px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-[11px] text-slate-300 hover:text-white border border-slate-800 transition cursor-pointer flex items-center gap-1.5"
              >
                <ScanText className="w-3 h-3 text-indigo-400 shrink-0" />
                <span className="truncate">OCR: Extrair textos e dados tabulares</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  setPrompt(
                    'Avalie o design desta imagem: contraste, paleta cromática, tipografia, alinhamento visual e recomendações de UX/UI.'
                  )
                }
                className="w-full text-left px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-[11px] text-slate-300 hover:text-white border border-slate-800 transition cursor-pointer flex items-center gap-1.5"
              >
                <Palette className="w-3 h-3 text-pink-400 shrink-0" />
                <span className="truncate">Crítica de Design, Cores & Estética</span>
              </button>
            </div>

            <textarea
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Digite o que deseja analisar nesta imagem..."
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 leading-relaxed"
              aria-label="Pergunta ou instrução para a análise da imagem"
            />
          </div>

          <button
            onClick={handleAnalyze}
            disabled={isLoading || !selectedImage}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 disabled:opacity-40 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition cursor-pointer"
            aria-label="Analisar imagem com inteligência artificial multimodal"
          >
            {isLoading ? (
              <>
                <Sparkles className="w-4 h-4 animate-spin text-violet-200" />
                <span>Processando visão com Gemini 3.8 Flash...</span>
              </>
            ) : (
              <>
                <Eye className="w-4 h-4" />
                <span>Analisar com IA Multimodal</span>
              </>
            )}
          </button>

          {error && (
            <p className="text-xs text-rose-400 bg-rose-500/10 p-2.5 rounded-lg border border-rose-500/20">
              {error}
            </p>
          )}
        </div>

        {/* Right: Analysis Results */}
        <div className="lg:col-span-7 bg-slate-900/70 p-5 rounded-2xl border border-slate-800 flex flex-col min-h-[460px]">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
            <span className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-violet-400" />
              Relatório de Visão Computacional
            </span>

            {analysis && (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs transition cursor-pointer"
                  aria-label="Copiar relatório visual"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copiado' : 'Copiar'}</span>
                </button>
                <button
                  onClick={() => onSaveToHistory(`Análise Visual: ${imageName}`, prompt, analysis, 'vision')}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-amber-300 transition cursor-pointer"
                  title="Salvar nos Favoritos"
                  aria-label="Salvar nos Favoritos"
                >
                  <Bookmark className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto max-h-[550px] pr-2 scrollbar-thin">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center h-64 text-center">
                <div className="w-12 h-12 rounded-2xl bg-violet-600/20 flex items-center justify-center text-violet-400 mb-3 animate-pulse">
                  <Eye className="w-6 h-6 animate-pulse" />
                </div>
                <h4 className="text-sm font-semibold text-slate-200">
                  Examinando padrões visuais, texto e elementos...
                </h4>
                <p className="text-xs text-slate-400 mt-1">
                  A IA multimodal está gerando um diagnóstico rico e estruturado.
                </p>
              </div>
            ) : analysis ? (
              <MarkdownRenderer content={analysis} />
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-center text-slate-500">
                <Layers className="w-8 h-8 mb-2 opacity-40" />
                <p className="text-sm">Selecione uma imagem à esquerda e clique em "Analisar com IA Multimodal".</p>
                <p className="text-xs mt-1">Detecta dados em gráficos, diagramas, fotos e interfaces.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

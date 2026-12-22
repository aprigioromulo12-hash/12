import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Sparkles,
  Bot,
  User,
  Copy,
  Check,
  RotateCcw,
  Sliders,
  Bookmark,
  Download,
  AlertCircle,
  HelpCircle,
  BrainCircuit,
  Zap,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ChatMessage, ThinkingLevelType, PersonaTone } from '../types/index.ts';
import { MarkdownRenderer } from './MarkdownRenderer.tsx';
import { buildSystemInstruction, formatTokenEstimate } from '../utils/aiHelpers.ts';

interface ChatStudioProps {
  onSaveToHistory: (title: string, prompt: string, content: string, mode: 'chat') => void;
}

const DEFAULT_SUGGESTIONS = [
  'Explique como redes neurais artificiais aprendem usando retropropagação com analogias didáticas',
  'Crie um plano estratégico de 90 dias para transformar uma empresa tradicional em IA-first',
  'Escreva uma arquitetura de software escalável com microsserviços e cache Redis em TypeScript',
  'Destaque os principais dilemas éticos e salvaguardas necessárias no avanço da IAG (Inteligência Artificial Geral)',
];

export const ChatStudio: React.FC<ChatStudioProps> = ({ onSaveToHistory }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Olá! Eu sou o **Nexus AI**, seu motor de inteligência artificial de última geração.\n\nComo posso ajudar você hoje? Você pode pedir análises aprofundadas, arquitetura de sistemas, raciocínio lógico, criação de textos e muito mais.',
      timestamp: Date.now(),
      tokensEstimate: 42,
    },
  ]);
  const [input, setInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [thinkingLevel, setThinkingLevel] = useState<ThinkingLevelType>('MEDIUM');
  const [tone, setTone] = useState<PersonaTone>('professional');
  const [customSystemPrompt, setCustomSystemPrompt] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (textToSend?: string) => {
    const prompt = (textToSend || input).trim();
    if (!prompt || isGenerating) return;

    setErrorMessage(null);
    setInput('');

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: prompt,
      timestamp: Date.now(),
      tokensEstimate: formatTokenEstimate(prompt),
    };

    const assistantMessageId = `asst-${Date.now()}`;
    const initialAssistantMessage: ChatMessage = {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
      thinkingLevel,
    };

    const updatedMessages = [...messages, userMessage];
    setMessages([...updatedMessages, initialAssistantMessage]);
    setIsGenerating(true);

    try {
      abortControllerRef.current = new AbortController();

      const systemInstruction = buildSystemInstruction('chat', tone, customSystemPrompt);

      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: updatedMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          systemInstruction,
          thinkingLevel,
        }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        throw new Error(`Erro no servidor: status ${response.status}`);
      }

      if (!response.body) {
        throw new Error('Resposta de streaming vazia');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let accumulatedText = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.replace('data: ', ''));
              if (data.error) {
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantMessageId
                      ? {
                          ...m,
                          content: `⚠️ **Aviso do Sistema**: ${data.error}`,
                        }
                      : m
                  )
                );
                throw new Error(data.error);
              }
              if (data.text) {
                accumulatedText += data.text;
                setMessages((prev) =>
                  prev.map((m) =>
                    m.id === assistantMessageId
                      ? {
                          ...m,
                          content: accumulatedText,
                          tokensEstimate: formatTokenEstimate(accumulatedText),
                        }
                      : m
                  )
                );
              }
            } catch (err: any) {
              if (err.message && !line.includes('done')) {
                console.error('SSE JSON parse error:', err);
              }
            }
          }
        }
      }

      // Small celebration confetti if meaningful generation
      if (accumulatedText.length > 200) {
        try {
          confetti({
            particleCount: 25,
            spread: 50,
            origin: { y: 0.9 },
          });
        } catch {
          // ignore
        }
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        console.error('Chat generation error:', err);
        setErrorMessage(err.message || 'Falha ao se conectar com o motor de IA.');
      }
    } finally {
      setIsGenerating(false);
      abortControllerRef.current = null;
    }
  };

  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsGenerating(false);
    }
  };

  const handleClear = () => {
    setMessages([
      {
        id: 'welcome-reset',
        role: 'assistant',
        content: 'Conversa reiniciada. Qual novo tema você gostaria de explorar?',
        timestamp: Date.now(),
      },
    ]);
  };

  const handleCopyMessage = async (content: string, id: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // fallback
    }
  };

  const handleExportMarkdown = () => {
    const md = messages
      .map((m) => `### ${m.role === 'user' ? '👤 Usuário' : '✨ Nexus AI'}\n\n${m.content}\n\n---`)
      .join('\n\n');
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nexus-ai-conversa-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const totalTokens = messages.reduce((acc, m) => acc + (m.tokensEstimate || 0), 0);

  return (
    <div className="flex flex-col h-[calc(100vh-8.5rem)] max-w-6xl mx-auto px-2 sm:px-4">
      {/* Top Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 py-2 px-3 rounded-xl bg-slate-900/60 border border-slate-800/80 mb-3">
        <div className="flex items-center gap-2">
          {/* Tone Selector */}
          <div className="flex items-center gap-1.5 text-xs text-slate-400">
            <span>Tom:</span>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value as PersonaTone)}
              className="bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-slate-200 text-xs focus:outline-none focus:border-indigo-500 cursor-pointer"
              aria-label="Selecionar tom da resposta"
            >
              <option value="professional">Profissional & Analítico</option>
              <option value="creative">Criativo & Inovador</option>
              <option value="concise">Conciso & Direto</option>
              <option value="pedagogical">Didático & Passo a Passo</option>
              <option value="hacker">Engenheiro Sênior / Hacker</option>
            </select>
          </div>

          {/* Thinking Level */}
          <div className="flex items-center gap-1.5 text-xs text-slate-400 ml-2">
            <BrainCircuit className="w-3.5 h-3.5 text-indigo-400" />
            <span className="hidden sm:inline">Raciocínio:</span>
            <div className="inline-flex rounded-lg bg-slate-800 p-0.5 border border-slate-700/80" role="group">
              {(['LOW', 'MEDIUM', 'HIGH'] as ThinkingLevelType[]).map((level) => (
                <button
                  key={level}
                  onClick={() => setThinkingLevel(level)}
                  className={`px-2 py-0.5 text-[11px] rounded font-medium transition cursor-pointer ${
                    thinkingLevel === level
                      ? 'bg-indigo-600 text-white font-semibold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  aria-pressed={thinkingLevel === level}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] text-slate-500 font-mono hidden md:inline">
            ~{totalTokens} tokens
          </span>

          <button
            onClick={() => setShowSettings(!showSettings)}
            className={`p-1.5 rounded-lg border text-xs transition cursor-pointer flex items-center gap-1 ${
              showSettings
                ? 'bg-indigo-500/20 border-indigo-500 text-indigo-300'
                : 'bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-700'
            }`}
            title="Ajustar instruções do sistema"
            aria-label="Ajustar instruções do sistema"
          >
            <Sliders className="w-3.5 h-3.5" />
            <span className="text-[11px] hidden sm:inline">Instruções</span>
          </button>

          <button
            onClick={handleExportMarkdown}
            className="p-1.5 rounded-lg bg-slate-800/80 border border-slate-700 text-slate-300 hover:bg-slate-700 transition cursor-pointer"
            title="Exportar conversa para Markdown"
            aria-label="Exportar conversa para Markdown"
          >
            <Download className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={handleClear}
            className="p-1.5 rounded-lg bg-slate-800/80 border border-slate-700 text-slate-400 hover:text-rose-300 hover:border-rose-500/40 transition cursor-pointer"
            title="Limpar conversa"
            aria-label="Limpar conversa"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Expandable Custom System Prompt Box */}
      {showSettings && (
        <div className="mb-3 p-3 rounded-xl bg-slate-900 border border-indigo-500/40 shadow-xl animate-fadeIn">
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-indigo-300 flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5" />
              Instrução Customizada de Sistema (Persona)
            </label>
            <button
              onClick={() => setCustomSystemPrompt('')}
              className="text-[10px] text-slate-400 hover:text-slate-200"
            >
              Restaurar padrão
            </button>
          </div>
          <input
            type="text"
            value={customSystemPrompt}
            onChange={(e) => setCustomSystemPrompt(e.target.value)}
            placeholder="Ex: 'Responda como um consultor financeiro de Wall Street com foco em startups de IA'..."
            className="w-full px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
      )}

      {/* Error alert if any */}
      {errorMessage && (
        <div className="mb-3 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMessage}</span>
          </div>
          <button
            onClick={() => setErrorMessage(null)}
            className="text-rose-400 hover:text-rose-200 text-xs font-semibold ml-2 cursor-pointer"
          >
            Fechar
          </button>
        </div>
      )}

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-thin">
        {messages.map((msg, index) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id || index}
              className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
            >
              {/* Avatar */}
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-md ${
                  isUser
                    ? 'bg-gradient-to-tr from-indigo-500 to-indigo-600 text-white'
                    : 'bg-gradient-to-tr from-violet-600 to-cyan-500 text-white'
                }`}
              >
                {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              {/* Message Bubble */}
              <div
                className={`group relative max-w-[85%] sm:max-w-[78%] rounded-2xl p-4 transition shadow-lg ${
                  isUser
                    ? 'bg-indigo-600 text-white rounded-tr-none'
                    : 'bg-slate-900/90 border border-slate-800 text-slate-100 rounded-tl-none shadow-black/40'
                }`}
              >
                {/* Header inside bubble */}
                <div className="flex items-center justify-between gap-4 mb-2 pb-1 border-b border-white/10 text-[11px] text-slate-400">
                  <span className="font-semibold text-slate-300">
                    {isUser ? 'Você' : 'Nexus AI'}
                  </span>
                  <div className="flex items-center gap-1.5 opacity-80 group-hover:opacity-100 transition">
                    {!isUser && msg.content && (
                      <>
                        <button
                          onClick={() => handleCopyMessage(msg.content, msg.id)}
                          className="hover:text-white p-1 rounded transition cursor-pointer"
                          title="Copiar resposta inteira"
                          aria-label="Copiar resposta da IA"
                        >
                          {copiedId === msg.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          onClick={() =>
                            onSaveToHistory(
                              msg.content.slice(0, 40) + '...',
                              messages[index - 1]?.content || 'Prompt',
                              msg.content,
                              'chat'
                            )
                          }
                          className="hover:text-amber-300 p-1 rounded transition cursor-pointer"
                          title="Salvar nos Favoritos"
                          aria-label="Salvar resposta nos favoritos"
                        >
                          <Bookmark className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                    <span className="text-[10px]">
                      {new Date(msg.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>

                {/* Content */}
                {isUser ? (
                  <p className="whitespace-pre-wrap leading-relaxed text-sm sm:text-base">
                    {msg.content}
                  </p>
                ) : (
                  <MarkdownRenderer
                    content={msg.content}
                    isStreaming={isGenerating && index === messages.length - 1}
                  />
                )}
              </div>
            </div>
          );
        })}

        <div ref={messagesEndRef} />
      </div>

      {/* Starter Suggestions (Shown when minimal messages) */}
      {messages.length <= 2 && !isGenerating && (
        <div className="py-2">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-2">
            <Zap className="w-3.5 h-3.5 text-indigo-400" />
            <span className="font-medium">Ideias para começar rapidamente:</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {DEFAULT_SUGGESTIONS.map((sug, i) => (
              <button
                key={i}
                onClick={() => handleSend(sug)}
                className="text-left p-2.5 rounded-xl bg-slate-900/60 hover:bg-slate-850 border border-slate-800/80 hover:border-indigo-500/40 text-xs text-slate-300 hover:text-white transition cursor-pointer group flex items-start justify-between gap-2"
              >
                <span className="line-clamp-2 leading-relaxed">{sug}</span>
                <Sparkles className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-400 shrink-0 mt-0.5" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Form Bar */}
      <div className="mt-2 pt-2 border-t border-slate-800/80">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="relative flex items-end gap-2 p-2 rounded-2xl bg-slate-900/90 border border-slate-800 focus-within:border-indigo-500/80 focus-within:ring-2 focus-within:ring-indigo-500/20 transition shadow-xl"
        >
          <textarea
            ref={textareaRef}
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Digite qualquer pergunta, instrução ou solicitação de raciocínio..."
            className="w-full resize-none max-h-32 px-3 py-1.5 bg-transparent text-slate-100 placeholder-slate-500 text-sm focus:outline-none leading-relaxed"
            disabled={isGenerating}
            aria-label="Campo de entrada para conversar com a inteligência artificial"
          />

          {isGenerating ? (
            <button
              type="button"
              onClick={handleStop}
              className="p-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs transition cursor-pointer flex items-center gap-1.5 shadow-md shadow-rose-600/30 shrink-0"
              aria-label="Parar geração de texto"
            >
              <div className="w-2.5 h-2.5 rounded-sm bg-white" />
              <span className="hidden sm:inline">Parar</span>
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim()}
              className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:hover:bg-indigo-600 text-white font-semibold transition cursor-pointer shadow-md shadow-indigo-600/30 shrink-0"
              aria-label="Enviar mensagem para a inteligência artificial"
            >
              <Send className="w-4 h-4" />
            </button>
          )}
        </form>
        <div className="flex items-center justify-between px-2 pt-1.5 text-[11px] text-slate-500">
          <span>Pressione Enter para enviar, Shift+Enter para nova linha</span>
          <span className="hidden sm:inline">Gemini 3.8 Flash • Raciocínio Adaptativo</span>
        </div>
      </div>
    </div>
  );
};

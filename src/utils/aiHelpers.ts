export interface CodeBlock {
  language: string;
  code: string;
  filename?: string;
}

/**
 * Estimates token count based on string length and word boundaries
 */
export function formatTokenEstimate(text: string): number {
  if (!text || text.trim().length === 0) return 0;
  // Standard heuristic: ~4 chars per token in romance languages/English
  return Math.ceil(text.length / 3.8);
}

/**
 * Builds tailored system instructions for various AI modes and personas
 */
export function buildSystemInstruction(
  mode: 'chat' | 'writer' | 'coder' | 'vision' | 'enhancer',
  tone: 'professional' | 'creative' | 'concise' | 'pedagogical' | 'hacker' = 'professional',
  customInstruction?: string
): string {
  const toneMap: Record<string, string> = {
    professional: 'Seja analítico, objetivo, corporativo e bem estruturado. Use formatação Markdown refinada.',
    creative: 'Seja imaginativo, vibrante, persuasivo e use metáforas ricas mantendo alta coerência.',
    concise: 'Seja direto ao ponto, sem preâmbulos, use bullet points e destaque as conclusões chave.',
    pedagogical: 'Explique de forma didática, com analogias simples, exemplos práticos e passo a passo claro.',
    hacker: 'Foco total em código limpo, arquitetura moderna, segurança, desempenho e boas práticas de engenharia de software.',
  };

  const modeMap: Record<string, string> = {
    chat: 'Você é um assistente de inteligência artificial de elite (Nexus AI). Responda com clareza, rigor e presteza em português (ou no idioma do usuário).',
    writer: 'Você é um redator sênior e estrategista de conteúdo. Crie textos envolventes, com ritmo impecável, títulos cativantes e estrutura fluida.',
    coder: 'Você é um arquiteto de software e engenheiro sênior. Forneça código completo, robusto, tipado em TypeScript/JavaScript ou na linguagem solicitada, com tratamento de erros.',
    vision: 'Você é um especialista em visão computacional e análise multimodal. Descreva minuciosamente imagens, detecte padrões, leia textos e interprete dados visuais.',
    enhancer: 'Você é um engenheiro de prompt de nível mundial. Sua missão é transformar ideias simples em prompts estruturados de alto impacto.',
  };

  const selectedMode = modeMap[mode] || modeMap.chat;
  const selectedTone = toneMap[tone] || toneMap.professional;

  const base = `${selectedMode} ${selectedTone}`;
  if (customInstruction && customInstruction.trim()) {
    return `${base}\n\nInstrução adicional do usuário: ${customInstruction.trim()}`;
  }
  return base;
}

/**
 * Extracts code blocks from markdown text with language and optional filename
 */
export function parseCodeBlocks(markdown: string): CodeBlock[] {
  if (!markdown) return [];
  const regex = /```([a-zA-Z0-9_\-+]+)?(?:\s+(?:filename|file|title)=([^\n]+))?\n([\s\S]*?)```/g;
  const blocks: CodeBlock[] = [];
  let match: RegExpExecArray | null;

  while ((match = regex.exec(markdown)) !== null) {
    const language = (match[1] || 'plaintext').trim().toLowerCase();
    const filename = match[2]?.trim();
    const code = match[3].replace(/\n$/, '');
    blocks.push({ language, code, filename });
  }

  return blocks;
}

/**
 * Algorithmic prompt enhancement logic to augment raw user prompts
 */
export function enhancePromptLogic(
  userPrompt: string,
  style: 'detailed' | 'creative' | 'technical' | 'concise' = 'detailed'
): string {
  const clean = userPrompt.trim();
  if (!clean) return '';

  const styleDirectives: Record<string, string> = {
    detailed: 'Forneça uma resposta aprofundada, dividida em seções claras, com contexto histórico/teórico, metodologia, exemplos práticos e considerações finais.',
    creative: 'Adote uma perspectiva original e inovadora, com narrativas envolventes, analogias vívidas e soluções fora da caixa.',
    technical: 'Apresente especificações técnicas formais, arquitetura detalhada, boas práticas da indústria, trade-offs e métricas de avaliação quantitativas.',
    concise: 'Resuma em no máximo 3 pontos cruciais com alto valor de densidade de informação e recomendações de ação imediata.',
  };

  const directive = styleDirectives[style] || styleDirectives.detailed;

  return `[OBJETIVO PRINCIPAL]:
${clean}

[DIRETRIZES DE EXECUÇÃO]:
- ${directive}
- Formate a resposta usando Markdown com títulos, destaques em negrito e listas organizadas.
- Priorize precisão fatual e lógica fundamentada.
- Se houver ambiguidades ou premissas implícitas, declare-as explicitamente antes de responder.`;
}

/**
 * Truncates chat history to avoid token overflow while keeping system prompt and most recent messages
 */
export function filterChatHistory<T extends { role: string; content: string }>(
  history: T[],
  maxTokens: number = 8000
): T[] {
  if (!history || history.length === 0) return [];
  let currentEstimate = 0;
  const kept: T[] = [];

  // Traverse in reverse to keep the most recent messages
  for (let i = history.length - 1; i >= 0; i--) {
    const msg = history[i];
    const msgTokens = formatTokenEstimate(msg.content);
    if (currentEstimate + msgTokens > maxTokens && kept.length > 0) {
      break;
    }
    kept.unshift(msg);
    currentEstimate += msgTokens;
  }

  return kept;
}

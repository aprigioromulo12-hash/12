import express from 'express';
import type { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import {
  DEFAULT_MODELS_STRING,
  VALID_GEMINI_MODELS,
  buildLocalIdentitySpec,
  generateLocalPythonScript,
  generateOllamaModelfile,
  generateTermuxPythonScript,
  normalizeThinkingLevelForModel,
  sanitizeModelList,
} from './src/utils/noctEngine.ts';
import type { GroundingSource, NoctProfile, ThinkingLevel } from './src/types/noct.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '25mb' }));

// Server-side Gemini client initialized with required User-Agent header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

interface IncomingAttachment {
  name: string;
  mimeType: string;
  isImage: boolean;
  dataUrl?: string;
  textContent?: string;
}

type InteractionInputBlock =
  | { type: 'text'; text: string }
  | { type: 'image'; mime_type: string; data: string };

function buildInteractionInput(
  prompt: string,
  attachments: IncomingAttachment[] = []
): string | InteractionInputBlock[] {
  if (!Array.isArray(attachments) || attachments.length === 0) {
    return prompt || 'Analise os arquivos anexados e responda com calma e clareza.';
  }

  const blocks: InteractionInputBlock[] = [];
  for (const att of attachments) {
    if (att.isImage && att.dataUrl) {
      const match = att.dataUrl.match(/^data:([^;]+);base64,(.+)$/);
      if (match) {
        blocks.push({
          type: 'image',
          mime_type: match[1] || att.mimeType || 'image/png',
          data: match[2],
        });
      }
    } else if (att.textContent) {
      blocks.push({
        type: 'text',
        text: `[ARQUIVO ANEXO: ${att.name}]\n${att.textContent.slice(0, 20000)}`,
      });
    }
  }

  blocks.push({
    type: 'text',
    text: prompt || 'Analise os arquivos anexados e responda com calma e clareza.',
  });
  return blocks;
}

function extractSourcesAndThought(steps: unknown): {
  sources: GroundingSource[];
  thought: string;
} {
  const seenUrls = new Set<string>();
  const sources: GroundingSource[] = [];
  const thoughtParts: string[] = [];

  if (!Array.isArray(steps)) {
    return { sources, thought: '' };
  }

  for (const rawStep of steps) {
    if (!rawStep || typeof rawStep !== 'object') continue;
    const step = rawStep as {
      type?: string;
      summary?: Array<{ type?: string; text?: string }>;
      content?: Array<{
        type?: string;
        annotations?: Array<{ type?: string; url?: string; title?: string }>;
      }>;
    };

    if (step.type === 'thought' && Array.isArray(step.summary)) {
      const text = step.summary
        .filter((c) => c && c.type === 'text' && typeof c.text === 'string')
        .map((c) => c.text)
        .join('')
        .trim();
      if (text) thoughtParts.push(text);
    }

    if (step.type === 'model_output' && Array.isArray(step.content)) {
      for (const block of step.content) {
        if (block && block.type === 'text' && Array.isArray(block.annotations)) {
          for (const ann of block.annotations) {
            if (ann?.type === 'url_citation' && ann.url && !seenUrls.has(ann.url)) {
              seenUrls.add(ann.url);
              sources.push({ url: ann.url, title: ann.title });
            }
          }
        }
      }
    }
  }

  return {
    sources,
    thought: thoughtParts.join('\n\n').trim(),
  };
}

interface NoctInteractionResult {
  answer: string;
  model: string;
  fallback: boolean;
  sources: GroundingSource[];
  thought: string;
}

async function callSingleGeminiInteraction(
  model: string,
  systemInstruction: string,
  prompt: string,
  attachments: IncomingAttachment[] = [],
  options: { thinkingLevel?: ThinkingLevel; webSearch?: boolean } = {}
): Promise<{ answer: string; sources: GroundingSource[]; thought: string }> {
  const input = buildInteractionInput(prompt, attachments);
  const thinkingLevel = normalizeThinkingLevelForModel(model, options.thinkingLevel);

  const interaction = await ai.interactions.create({
    model,
    input: input as Parameters<typeof ai.interactions.create>[0]['input'],
    system_instruction: systemInstruction || undefined,
    generation_config: {
      thinking_level: thinkingLevel,
    },
    ...(options.webSearch ? { tools: [{ type: 'google_search' as const }] } : {}),
    store: false,
  });

  const text = interaction.output_text?.trim();
  if (!text) {
    throw new Error('Resposta vazia do modelo');
  }

  const { sources, thought } = extractSourcesAndThought(interaction.steps);
  return { answer: text, sources, thought };
}

// Parallel / Hedged Modo 3s engine across upgraded Gemini 4 / Helium models
async function runNoctHedgedEngine(
  modelsList: string[],
  systemInstruction: string,
  prompt: string,
  attachments: IncomingAttachment[],
  fast3s: boolean,
  options: { thinkingLevel?: ThinkingLevel; webSearch?: boolean }
): Promise<NoctInteractionResult> {
  return new Promise((resolve, reject) => {
    let done = false;
    let started = 0;
    let active = 0;
    const errors: string[] = [];
    let hedgeTimer: ReturnType<typeof setTimeout> | null = null;

    const cleanup = () => {
      if (hedgeTimer) {
        clearTimeout(hedgeTimer);
        hedgeTimer = null;
      }
    };

    const tryNext = () => {
      if (done || started >= modelsList.length) return;
      const idx = started++;
      const model = modelsList[idx];
      active++;

      callSingleGeminiInteraction(model, systemInstruction, prompt, attachments, options)
        .then((res) => {
          if (done) return;
          done = true;
          cleanup();
          resolve({
            answer: res.answer,
            model,
            fallback: idx > 0,
            sources: res.sources,
            thought: res.thought,
          });
        })
        .catch((err: unknown) => {
          if (done) return;
          const msg = err instanceof Error ? err.message : String(err);
          errors.push(`${model}: ${msg}`);
          active--;
          if (started < modelsList.length) {
            tryNext();
          } else if (active === 0) {
            cleanup();
            reject(new Error(errors.join(' | ')));
          }
        });
    };

    tryNext();

    if (fast3s && modelsList.length > 1) {
      const armHedge = () => {
        if (done || started >= modelsList.length) return;
        hedgeTimer = setTimeout(() => {
          if (done) return;
          tryNext();
          armHedge();
        }, 3000);
      };
      armHedge();
    }
  });
}

// Health check
app.get('/api/noct/health', (_req: Request, res: Response) => {
  const hasApiKey = Boolean(
    process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 0
  );
  res.json({
    status: 'ok',
    version: 'NOCT V12 - LLM 4.0',
    fidelity: '00_40',
    api: 'interactions',
    hasApiKey,
    models: [...VALID_GEMINI_MODELS],
    features: ['streaming', 'thinking_level', 'google_search'],
  });
});

// Non-streaming NOCT Brain Endpoint (Modo 3s hedged Interactions API)
app.post('/api/noct/chat', async (req: Request, res: Response) => {
  const {
    prompt = '',
    systemInstruction = '',
    models = DEFAULT_MODELS_STRING,
    fast3s = true,
    attachments = [],
    thinkingLevel = 'medium',
    webSearch = false,
  } = req.body || {};

  if (!prompt && (!Array.isArray(attachments) || attachments.length === 0)) {
    res.status(400).json({ error: 'Mensagem ou anexo obrigatório.' });
    return;
  }

  if (!process.env.GEMINI_API_KEY || !process.env.GEMINI_API_KEY.trim()) {
    res.status(500).json({
      error: 'GEMINI_API_KEY não configurada no ambiente do servidor (Settings > Secrets).',
    });
    return;
  }

  const modelList = sanitizeModelList(typeof models === 'string' ? models : '');

  try {
    const result = await runNoctHedgedEngine(
      modelList,
      systemInstruction,
      prompt,
      Array.isArray(attachments) ? attachments : [],
      Boolean(fast3s),
      { thinkingLevel: thinkingLevel as ThinkingLevel, webSearch: Boolean(webSearch) }
    );
    res.json({
      success: true,
      ...result,
    });
  } catch (err: unknown) {
    console.error('NOCT brain error:', err);
    const message = err instanceof Error ? err.message : 'Erro desconhecido ao consultar Gemini';
    res.status(502).json({ error: message });
  }
});

// Real-time SSE Streaming NOCT Brain Endpoint (Interactions API stream: true)
app.post('/api/noct/chat-stream', async (req: Request, res: Response) => {
  const {
    prompt = '',
    systemInstruction = '',
    models = DEFAULT_MODELS_STRING,
    attachments = [],
    thinkingLevel = 'medium',
    webSearch = false,
  } = req.body || {};

  if (!prompt && (!Array.isArray(attachments) || attachments.length === 0)) {
    res.status(400).json({ error: 'Mensagem ou anexo obrigatório.' });
    return;
  }

  if (!process.env.GEMINI_API_KEY || !process.env.GEMINI_API_KEY.trim()) {
    res.status(500).json({
      error: 'GEMINI_API_KEY não configurada no ambiente do servidor (Settings > Secrets).',
    });
    return;
  }

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  const sendEvent = (event: string, payload: unknown) => {
    if (res.writableEnded) return;
    res.write(`event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`);
  };

  let clientClosed = false;
  res.on('close', () => {
    if (!res.writableEnded) {
      clientClosed = true;
    }
  });

  const modelList = sanitizeModelList(typeof models === 'string' ? models : '');
  const input = buildInteractionInput(
    prompt,
    Array.isArray(attachments) ? attachments : []
  );
  const errors: string[] = [];
  let succeeded = false;

  for (let idx = 0; idx < modelList.length; idx++) {
    if (clientClosed) break;
    const model = modelList[idx];
    const fallback = idx > 0;
    const level = normalizeThinkingLevelForModel(model, thinkingLevel as ThinkingLevel);

    let fullText = '';
    const seenUrls = new Set<string>();
    const sources: GroundingSource[] = [];
    const thoughtChunks: string[] = [];
    let metaSent = false;

    try {
      const firstTokenTimeoutMs = webSearch ? 18000 : 10000;
      const stream = await Promise.race([
        ai.interactions.create({
          model,
          input: input as Parameters<typeof ai.interactions.create>[0]['input'],
          system_instruction: systemInstruction || undefined,
          generation_config: {
            thinking_level: level,
          },
          ...(webSearch ? { tools: [{ type: 'google_search' as const }] } : {}),
          stream: true,
          store: false,
        }),
        new Promise<never>((_, reject) =>
          setTimeout(
            () => reject(new Error(`Timeout (${firstTokenTimeoutMs / 1000}s) aguardando ${model}`)),
            firstTokenTimeoutMs
          )
        ),
      ]);

      for await (const rawEvent of stream) {
        if (clientClosed) break;
        const ev = rawEvent as {
          event_type?: string;
          delta?: {
            type?: string;
            text?: string;
            annotations?: Array<{ type?: string; url?: string; title?: string }>;
            summary?: Array<{ type?: string; text?: string }>;
          };
          interaction?: {
            output_text?: string;
            steps?: unknown;
          };
        };

        if (!metaSent) {
          metaSent = true;
          sendEvent('meta', { model, fallback });
        }

        if (ev.event_type === 'step.delta' && ev.delta) {
          if (ev.delta.type === 'text' && ev.delta.text) {
            fullText += ev.delta.text;
            sendEvent('delta', { text: ev.delta.text });
          }

          if (ev.delta.type === 'thought_summary') {
            const thoughtText =
              typeof ev.delta.text === 'string'
                ? ev.delta.text
                : Array.isArray(ev.delta.summary)
                ? ev.delta.summary
                    .filter((c) => c?.type === 'text' && typeof c.text === 'string')
                    .map((c) => c.text)
                    .join('')
                : '';
            if (thoughtText) {
              thoughtChunks.push(thoughtText);
              sendEvent('thought', { text: thoughtText });
            }
          }

          if (Array.isArray(ev.delta.annotations)) {
            for (const ann of ev.delta.annotations) {
              if (ann?.type === 'url_citation' && ann.url && !seenUrls.has(ann.url)) {
                seenUrls.add(ann.url);
                sources.push({ url: ann.url, title: ann.title });
              }
            }
          }
        } else if (ev.event_type === 'interaction.completed' && ev.interaction) {
          if (!fullText && ev.interaction.output_text) {
            fullText = ev.interaction.output_text;
            sendEvent('delta', { text: fullText });
          }
          const extracted = extractSourcesAndThought(ev.interaction.steps);
          for (const s of extracted.sources) {
            if (!seenUrls.has(s.url)) {
              seenUrls.add(s.url);
              sources.push(s);
            }
          }
          if (extracted.thought && thoughtChunks.length === 0) {
            thoughtChunks.push(extracted.thought);
          }
        }
      }

      if (clientClosed) {
        succeeded = true;
        break;
      }

      if (!fullText.trim()) {
        throw new Error('Resposta vazia do modelo');
      }

      if (sources.length > 0) {
        sendEvent('sources', { sources });
      }

      sendEvent('done', {
        answer: fullText.trim(),
        model,
        fallback,
        sources,
        thought: thoughtChunks.join('').trim(),
      });
      succeeded = true;
      break;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      errors.push(`${model}: ${msg}`);
      // If text was already streamed to the user, stop instead of mixing two responses
      if (fullText.trim().length > 0) {
        sendEvent('error', { error: msg });
        succeeded = true;
        break;
      }
    }
  }

  if (!succeeded && !clientClosed) {
    sendEvent('error', {
      error: errors.join(' | ') || 'Erro ao consultar os modelos Gemini.',
    });
  }

  if (!res.writableEnded) {
    res.end();
  }
});

// !imagem <prompt> endpoint: generates crisp SVG artwork via Gemini Helium
app.post('/api/noct/image', async (req: Request, res: Response) => {
  const { prompt } = req.body || {};
  if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
    res.status(400).json({ error: 'Descreva a imagem após !imagem.' });
    return;
  }

  if (!process.env.GEMINI_API_KEY || !process.env.GEMINI_API_KEY.trim()) {
    res.status(500).json({
      error: 'GEMINI_API_KEY não configurada no ambiente do servidor.',
    });
    return;
  }

  try {
    const svgPrompt = `Crie uma ilustração vetorial SVG estilizada, limpa e expressiva (viewBox="0 0 640 480", width="640", height="480") para o pedido: "${prompt.trim()}".
Use uma paleta marcante em fundo escuro (#070a0e) com gradientes, formas geométricas nítidas e detalhes artísticos ricos.
Retorne APENAS o código SVG começando com <svg e terminando com </svg>. Não inclua blocos markdown \`\`\` nem explicações.`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: svgPrompt,
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    const rawText = (interaction.output_text || '').trim();
    const svgMatch = rawText.match(/<svg[\s\S]*<\/svg>/i);
    if (!svgMatch) {
      throw new Error('O modelo não retornou um SVG válido.');
    }

    const svgCode = svgMatch[0];
    const imageUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgCode)}`;

    res.json({
      success: true,
      imageUrl,
      model: 'gemini-helium (SVG)',
    });
  } catch (err: unknown) {
    console.error('NOCT image error:', err);
    const message = err instanceof Error ? err.message : 'Erro ao gerar imagem';
    res.status(502).json({ error: message });
  }
});

// Downloadable Termux Python script for running NOCT 00_40 directly in Termux CLI
app.get('/api/noct/termux-script', (req: Request, res: Response) => {
  const persona = typeof req.query.persona === 'string' ? req.query.persona : 'Faixa';
  const profile: NoctProfile = req.query.profile === 'pedagoga' ? 'pedagoga' : 'faixa';
  const script = generateTermuxPythonScript(persona, profile);

  res.setHeader('Content-Type', 'text/x-python; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="noct_termux.py"');
  res.send(script);
});

// Downloadable 100% offline local Python script (Ollama / llama.cpp / LM Studio)
app.get('/api/noct/local-python', (req: Request, res: Response) => {
  const persona = typeof req.query.persona === 'string' ? req.query.persona : 'Faixa';
  const profile: NoctProfile = req.query.profile === 'pedagoga' ? 'pedagoga' : 'faixa';
  const model =
    typeof req.query.model === 'string' && req.query.model.trim()
      ? req.query.model.trim()
      : 'qwen2.5:3b';
  const script = generateLocalPythonScript(model, persona, profile);

  res.setHeader('Content-Type', 'text/x-python; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="noct_local.py"');
  res.send(script);
});

// Downloadable Ollama Modelfile for LUNA+NOCT
app.get('/api/noct/modelfile', (req: Request, res: Response) => {
  const persona = typeof req.query.persona === 'string' ? req.query.persona : 'Faixa';
  const profile: NoctProfile = req.query.profile === 'pedagoga' ? 'pedagoga' : 'faixa';
  const model =
    typeof req.query.model === 'string' && req.query.model.trim()
      ? req.query.model.trim()
      : 'qwen2.5:3b';
  const modelfile = generateOllamaModelfile(model, persona, profile);

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="Modelfile.noct"');
  res.send(modelfile);
});

// Downloadable LUNA+NOCT Identity JSON specification
app.get('/api/noct/identity', (req: Request, res: Response) => {
  const persona = typeof req.query.persona === 'string' ? req.query.persona : 'Faixa';
  const profile: NoctProfile = req.query.profile === 'pedagoga' ? 'pedagoga' : 'faixa';
  const spec = buildLocalIdentitySpec(persona, profile);

  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="identidade_luna_noct.json"');
  res.send(JSON.stringify(spec, null, 2));
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`NOCT V12 (Gemini 4 / Helium Interactions API) running at http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start NOCT V12 server:', err);
});

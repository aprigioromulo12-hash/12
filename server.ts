import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import {
  buildLocalIdentitySpec,
  generateLocalPythonScript,
  generateOllamaModelfile,
  generateTermuxPythonScript,
  sanitizeModelList,
} from './src/utils/noctEngine.ts';
import { NoctProfile } from './src/types/noct.ts';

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

async function callSingleGeminiModel(
  model: string,
  systemInstruction: string,
  prompt: string,
  attachments: IncomingAttachment[] = [],
  signal?: AbortSignal
): Promise<string> {
  const parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> = [];

  for (const att of attachments) {
    if (att.isImage && att.dataUrl) {
      const match = att.dataUrl.match(/^data:([^;]+);base64,(.+)$/);
      if (match) {
        parts.push({
          inlineData: {
            mimeType: match[1] || att.mimeType || 'image/png',
            data: match[2],
          },
        });
      }
    } else if (att.textContent) {
      parts.push({
        text: `[ARQUIVO ANEXO: ${att.name}]\n${att.textContent.slice(0, 20000)}`,
      });
    }
  }

  parts.push({
    text: prompt || 'Analise os arquivos anexados e responda com calma e clareza.',
  });

  if (signal?.aborted) {
    throw new Error('AbortError');
  }

  const response = await ai.models.generateContent({
    model,
    contents: { parts },
    config: {
      systemInstruction,
    },
  });

  const text = response.text?.trim();
  if (!text) {
    throw new Error('Resposta vazia do modelo');
  }
  return text;
}

// Parallel / Hedged Modo 3s engine across valid Gemini models
async function runNoctHedgedEngine(
  modelsList: string[],
  systemInstruction: string,
  prompt: string,
  attachments: IncomingAttachment[],
  fast3s: boolean
): Promise<{ answer: string; model: string; fallback: boolean }> {
  return new Promise((resolve, reject) => {
    const controllers: AbortController[] = [];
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
      controllers.forEach((c) => {
        try {
          c.abort();
        } catch {
          // ignore
        }
      });
    };

    const tryNext = () => {
      if (done || started >= modelsList.length) return;
      const idx = started++;
      const model = modelsList[idx];
      const ctrl = new AbortController();
      controllers.push(ctrl);
      active++;

      callSingleGeminiModel(model, systemInstruction, prompt, attachments, ctrl.signal)
        .then((answer) => {
          if (done) return;
          done = true;
          cleanup();
          resolve({ answer, model, fallback: idx > 0 });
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
  const hasApiKey = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 0);
  res.json({
    status: 'ok',
    version: 'NOCT V12 - 00_48',
    fidelity: '00_40',
    hasApiKey,
    models: ['gemini-3.8-flash', 'gemini-flash-latest', 'gemini-3.1-flash-lite'],
  });
});

// Main NOCT V12 Brain Endpoint (supports Modo 3s parallel hedge + multimodal attachments)
app.post('/api/noct/chat', async (req: Request, res: Response) => {
  const {
    prompt = '',
    systemInstruction = '',
    models = 'gemini-3.8-flash, gemini-flash-latest, gemini-3.1-flash-lite',
    fast3s = true,
    attachments = [],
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
      Boolean(fast3s)
    );
    res.json({
      success: true,
      ...result,
    });
  } catch (err: unknown) {
    console.error('NOCT brain error:', err);
    const message = err instanceof Error ? err.message : 'Erro desconhecido ao consultar Gemini';
    res.status(502).json({
      error: message,
    });
  }
});

// !imagem <prompt> endpoint: generates crisp SVG artwork via Gemini 3.8 Flash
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

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash',
      contents: svgPrompt,
    });

    const rawText = (response.text || '').trim();
    const svgMatch = rawText.match(/<svg[\s\S]*<\/svg>/i);
    if (!svgMatch) {
      throw new Error('O modelo não retornou um SVG válido.');
    }

    const svgCode = svgMatch[0];
    const imageUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgCode)}`;

    res.json({
      success: true,
      imageUrl,
      model: 'gemini-3.8-flash (SVG)',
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
  const model = typeof req.query.model === 'string' && req.query.model.trim() ? req.query.model.trim() : 'qwen2.5:3b';
  const script = generateLocalPythonScript(model, persona, profile);

  res.setHeader('Content-Type', 'text/x-python; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="noct_local.py"');
  res.send(script);
});

// Downloadable Ollama Modelfile for LUNA+NOCT
app.get('/api/noct/modelfile', (req: Request, res: Response) => {
  const persona = typeof req.query.persona === 'string' ? req.query.persona : 'Faixa';
  const profile: NoctProfile = req.query.profile === 'pedagoga' ? 'pedagoga' : 'faixa';
  const model = typeof req.query.model === 'string' && req.query.model.trim() ? req.query.model.trim() : 'qwen2.5:3b';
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
    console.log(`NOCT V12 Server running at http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start NOCT V12 server:', err);
});

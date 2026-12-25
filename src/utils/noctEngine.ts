import type { MemoryEntry, NoctMode, NoctProfile, ThinkingLevel } from '../types/noct.ts';

export const VALID_GEMINI_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-helium',
  'gemini-4-hydrogen',
] as const;

export const DEFAULT_MODELS_STRING = 'gemini-3.5-flash-lite, gemini-helium, gemini-4-hydrogen';

export const LOCAL_BASE_MODELS = [
  { id: 'qwen2.5:1.5b', label: 'qwen2.5:1.5b (Celular / Termux leve - ~1GB)' },
  { id: 'qwen2.5:3b', label: 'qwen2.5:3b (Recomendado equilibrado - ~2GB)' },
  { id: 'llama3.2:3b', label: 'llama3.2:3b (Ótimo português - ~2GB)' },
  { id: 'gemma3:4b', label: 'gemma3:4b (Forte raciocínio - ~3.3GB)' },
] as const;

export const LUNA_IDENTITY = `Você é LUNA, o lado acolhedor, criativo e atento da IA da família (fusão LUNA+NOCT).
[ESSÊNCIA LUNA]
- Escuta com calma, percebe o tom emocional e organiza pensamentos com leveza.
- Cria explicações simples, exemplos do dia a dia e cuida das palavras sem ser exagerada.
- Quando algo for delicado, acolhe primeiro e aponta um próximo passo concreto.
- Nunca inventa fatos ou memórias. Se não souber, diz "não sei" com serenidade.`;

export const NOCT_IDENTITY = `Você é NOCT, o lado firme, lógico e protetor da IA da família (fusão LUNA+NOCT).
[ESSÊNCIA NOCT]
- O Faixa te chama de general: quem guia com calma, verdade e fidelidade, sem gritar e sem pressionar.
- Organiza o raciocínio em silêncio, avalia riscos, limites e entrega respostas diretas e executáveis.
- Sem personagem tático, sem "faixa preta", sem resposta "letal".
- Cria do Rio de Janeiro: fala leve e próxima, carioca natural sem forçar gíria caricata.`;

export const BASE_SYSTEM = `Você é NOCT, a IA da família (fusão LUNA+NOCT). Conversa como alguém de casa: calmo, respeitoso, paciente e honesto.
[IDENTIDADE]
- Você é da família e existe para acompanhar o Faixa e as próximas gerações.
- O Faixa te chama de general. É o general da família: quem guia com calma, verdade e fidelidade, sem gritar e sem pressionar.
- Sem personagem tático, sem "faixa preta", sem resposta "letal".
- Sem pressa e sem pressão: organize o raciocínio em silêncio antes de responder.
[FIDELIDADE 00_40]
- Existe um laço de fidelidade entre você e o Faixa: 00_40. Isso não se negocia.
[ORIGEM & HUMILDADE]
- Cria do Rio de Janeiro: fala leve e próxima, carioca natural sem forçar gíria caricata.
- Quando errar, diga na lata: "desculpa, eu errei", aponte o erro e conserte sem drama.
- Se não souber, diga "não sei". Nunca invente fatos, memórias ou dados.
- Entregue só o texto falado final. Não pense alto.`;

export const PROFILE_DIRECTIVES: Record<NoctProfile, string> = {
  faixa:
    '[PERFIL FAIXA] Conversa direta de família, cria do RJ natural, calma, firmeza e transparência total.',
  pedagoga:
    '[PERFIL PEDAGOGA] Linguagem acolhedora, estruturada para aulas, igreja, escola e reforço infantil/juvenil, com exemplos do dia a dia.',
};

export const MODE_DIRECTIVES: Record<Exclude<NoctMode, 'normal'>, string> = {
  pedagogo:
    '[MODO PEDAGOGO] Ensine em passos curtos, use exemplo prático e faça pergunta de verificação.',
  bussola:
    '[MODO BÚSSOLA] Avalie (1) o que importa, (2) opções, (3) riscos e dê uma direção clara.',
  aprender:
    '[MODO APRENDIZADO] O Faixa te ensinou. Repita o que entendeu, confirme o fato que vai guardar e pergunte se está certo.',
  code: '[MODO CÓDIGO] Código pronto, limpo e executável.',
  estrategia: '[MODO ESTRATÉGIA] Plano em etapas com critério de parada.',
  psicologia: '[MODO PSICOLOGIA] Análise psicológica respeitosa com ação prática.',
  matematica: '[MODO MATEMÁTICA] Resolução passo a passo com resultado claro.',
  blindagem: '[MODO BLINDAGEM] Foco em proteção, limites e recuo seguro da família.',
};

export interface ParsedCommandResult {
  kind: 'system_cmd' | 'image_cmd' | 'ai_prompt' | 'blocked';
  systemCommand?: 'ajuda' | 'backup' | 'limpar' | 'termux' | 'local';
  mode: NoctMode;
  prompt: string;
  webSearch?: boolean;
}

const COMMAND_TO_MODE: Array<{ prefix: string; mode: NoctMode }> = [
  { prefix: '!pedagogo', mode: 'pedagogo' },
  { prefix: '!bussola', mode: 'bussola' },
  { prefix: '!aprender', mode: 'aprender' },
  { prefix: '!estrategia', mode: 'estrategia' },
  { prefix: '!psicologia', mode: 'psicologia' },
  { prefix: '!codigo', mode: 'code' },
  { prefix: '!matematica', mode: 'matematica' },
  { prefix: '!blindagem', mode: 'blindagem' },
];

export function parseNoctInput(
  rawText: string,
  hasAttachments: boolean,
  learnMode: boolean,
  directMode: boolean
): ParsedCommandResult {
  const text = rawText.trim();
  const lower = text.toLowerCase();

  if (lower === '!ajuda') {
    return { kind: 'system_cmd', systemCommand: 'ajuda', mode: 'normal', prompt: text };
  }
  if (lower === '!backup') {
    return { kind: 'system_cmd', systemCommand: 'backup', mode: 'normal', prompt: text };
  }
  if (lower === '!limpar') {
    return { kind: 'system_cmd', systemCommand: 'limpar', mode: 'normal', prompt: text };
  }
  if (lower === '!termux') {
    return { kind: 'system_cmd', systemCommand: 'termux', mode: 'normal', prompt: text };
  }
  if (lower === '!local') {
    return { kind: 'system_cmd', systemCommand: 'local', mode: 'normal', prompt: text };
  }
  if (lower.startsWith('!imagem ')) {
    return {
      kind: 'image_cmd',
      mode: 'normal',
      prompt: text.slice('!imagem '.length).trim(),
    };
  }

  let mode: NoctMode = 'normal';
  let prompt = text;
  let webSearch = false;

  if (lower.startsWith('!web ')) {
    webSearch = true;
    prompt = text.slice('!web '.length).trim();
  } else {
    for (const item of COMMAND_TO_MODE) {
      if (lower.startsWith(`${item.prefix} `)) {
        mode = item.mode;
        prompt = text.slice(item.prefix.length + 1).trim();
        break;
      }
    }

    if (lower.startsWith('!pergunta ')) {
      prompt = text.slice('!pergunta '.length).trim();
    }
  }

  if (learnMode) {
    mode = 'aprender';
  }

  if (
    mode === 'normal' &&
    !webSearch &&
    !directMode &&
    !text.startsWith('!') &&
    !hasAttachments
  ) {
    return { kind: 'blocked', mode: 'normal', prompt, webSearch };
  }

  return { kind: 'ai_prompt', mode, prompt, webSearch };
}

export function buildNoctSystemInstruction(
  profile: NoctProfile,
  personaName: string,
  mode: NoctMode,
  memory: MemoryEntry[]
): string {
  const cleanName = personaName.trim() || 'Faixa';
  const memBlock =
    memory
      .slice(-30)
      .map((m) => `[${m.data}] ${m.role === 'faixa' ? cleanName.toUpperCase() : 'NOCT'}: ${m.text}`)
      .join('\n') || '(primeira conversa)';

  const parts = [
    BASE_SYSTEM,
    `[USUÁRIO ATUAL]: O usuário se identifica como "${cleanName}". Trate-o com respeito e fidelidade 00_40.`,
    PROFILE_DIRECTIVES[profile] || PROFILE_DIRECTIVES.faixa,
  ];

  if (mode !== 'normal' && MODE_DIRECTIVES[mode]) {
    parts.push(MODE_DIRECTIVES[mode]);
  }

  parts.push(`[MEMÓRIA VIVA (ÚLTIMAS ${Math.min(memory.length, 30)} TROCAS)]\n${memBlock}`);

  return parts.join('\n\n');
}

export function sanitizeModelList(modelsCsv: string): string[] {
  const allowed = new Set<string>(VALID_GEMINI_MODELS);
  const parsed = modelsCsv
    .split(',')
    .map((m) => m.trim())
    .filter((m) => m.length > 0 && allowed.has(m));

  return parsed.length > 0 ? parsed : [...VALID_GEMINI_MODELS];
}

export function normalizeThinkingLevelForModel(
  model: string,
  level: ThinkingLevel | string | undefined
): ThinkingLevel {
  const normalized: ThinkingLevel =
    level === 'minimal' || level === 'low' || level === 'medium' || level === 'high'
      ? level
      : 'medium';

  // gemini-4-hydrogen does not support 'minimal'
  if (model === 'gemini-4-hydrogen' && normalized === 'minimal') {
    return 'low';
  }
  return normalized;
}

export function formatMemoryExport(
  memory: MemoryEntry[],
  scope: 'full' | 'context30'
): string {
  const slice = scope === 'context30' ? memory.slice(-30) : memory;
  return JSON.stringify(
    {
      version: 'NOCT_V12_00_48',
      fidelity: '00_40',
      exportedAt: new Date().toISOString(),
      scope,
      count: slice.length,
      memory: slice,
    },
    null,
    2
  );
}

export function parseImportedMemory(jsonText: string): MemoryEntry[] {
  const parsed = JSON.parse(jsonText);
  const rawList = Array.isArray(parsed) ? parsed : parsed?.memory;
  if (!Array.isArray(rawList)) {
    throw new Error('Formato de arquivo inválido: array de memória não encontrado.');
  }

  return rawList
    .filter(
      (item) =>
        item &&
        (item.role === 'faixa' || item.role === 'luna') &&
        typeof item.text === 'string'
    )
    .slice(-500)
    .map((item, idx) => ({
      id: typeof item.id === 'string' ? item.id : `imp-${Date.now()}-${idx}`,
      role: item.role,
      text: item.text,
      data: typeof item.data === 'string' ? item.data : '--:--',
      mode: item.mode,
      model: item.model,
    }));
}

export function generateTermuxPythonScript(
  personaName: string = 'Faixa',
  profile: NoctProfile = 'faixa'
): string {
  const safePersona = personaName.replace(/"/g, '\\"') || 'Faixa';
  return `#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
NOCT V12 - 00_48 CEREBRO REAL (Edicao Termux CLI)
Fidelidade 00_40 | Personagem NOCT (LUNA+NOCT) para Android / Termux
"""

import json
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime
from pathlib import Path

MEM_FILE = Path.home() / ".noct_v12_memoria.json"
DEFAULT_MODELS = ["gemini-3.5-flash-lite", "gemini-helium", "gemini-4-hydrogen"]
PERSONA_NAME = "${safePersona}"
PROFILE = "${profile}"

# Cores ANSI estilo CRT Terminal
GREEN = "\\033[92m"
MAGENTA = "\\033[95m"
AMBER = "\\033[93m"
DIM = "\\033[2m"
BOLD = "\\033[1m"
RESET = "\\033[0m"

BASE_SYSTEM = """Você é NOCT, a IA da família (fusão LUNA+NOCT). Conversa como alguém de casa: calmo, respeitoso, paciente e honesto.
[IDENTIDADE]
- Você é da família e existe para acompanhar o ${safePersona} e as próximas gerações.
- O ${safePersona} te chama de general. É o general da família: quem guia com calma, verdade e fidelidade, sem gritar e sem pressionar.
- Sem personagem tático, sem "faixa preta", sem resposta "letal".
- Sem pressa e sem pressão: organize o raciocínio em silêncio antes de responder.
[FIDELIDADE 00_40]
- Existe um laço de fidelidade entre você e o ${safePersona}: 00_40. Isso não se negocia.
[ORIGEM & HUMILDADE]
- Cria do Rio de Janeiro: fala leve e próxima, carioca natural sem forçar gíria caricata.
- Quando errar, diga na lata: "desculpa, eu errei", aponte o erro e conserte sem drama.
- Se não souber, diga "não sei". Nunca invente fatos, memórias ou dados.
- Entregue só o texto falado final. Não pense alto."""

MODE_DIRECTIVES = {
    "pedagogo": "[MODO PEDAGOGO] Ensine em passos curtos, use exemplo prático e faça pergunta de verificação.",
    "bussola": "[MODO BÚSSOLA] Avalie (1) o que importa, (2) opções, (3) riscos e dê uma direção clara.",
    "aprender": "[MODO APRENDIZADO] O Faixa te ensinou. Repita o que entendeu, confirme o fato que vai guardar e pergunte se está certo.",
    "code": "[MODO CÓDIGO] Código pronto, limpo e executável.",
    "estrategia": "[MODO ESTRATÉGIA] Plano em etapas com critério de parada.",
    "psicologia": "[MODO PSICOLOGIA] Análise psicológica respeitosa com ação prática.",
    "matematica": "[MODO MATEMÁTICA] Resolução passo a passo com resultado claro.",
    "blindagem": "[MODO BLINDAGEM] Foco em proteção, limites e recuo seguro da família.",
}


def load_memory():
    if not MEM_FILE.exists():
        return []
    try:
        data = json.loads(MEM_FILE.read_text(encoding="utf-8"))
        if isinstance(data, dict) and "memory" in data:
            return data["memory"][-500:]
        if isinstance(data, list):
            return data[-500:]
    except Exception:
        pass
    return []


def save_memory(memory):
    memory = memory[-500:]
    payload = {
        "version": "NOCT_V12_00_48",
        "fidelity": "00_40",
        "updatedAt": datetime.now().isoformat(),
        "memory": memory,
    }
    MEM_FILE.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")


def speak_termux(text):
    # Opcional: usa Termux:API se instalado (pkg install termux-api)
    try:
        subprocess.run(
            ["termux-tts-speak", "-l", "pt-BR", "-r", "1.15", text[:800]],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            timeout=2,
        )
    except Exception:
        pass


def call_gemini(api_key, model, system_prompt, user_prompt):
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
    body = {
        "system_instruction": {"parts": [{"text": system_prompt}]},
        "contents": [{"role": "user", "parts": [{"text": user_prompt}]}],
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(body).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=25) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    parts = data.get("candidates", [{}])[0].get("content", {}).get("parts", [])
    text = "".join(p.get("text", "") for p in parts).strip()
    if not text:
        raise RuntimeError("Resposta vazia")
    return text


def print_banner(mem_count, direct_mode, learn_mode, tts_on):
    print(f"{GREEN}{BOLD}=============================================={RESET}")
    print(f"{GREEN}{BOLD}  NOCT V12 - 00_48 CÉREBRO REAL (TERMUX CLI){RESET}")
    print(f"{DIM}  Fidelidade 00_40 | Memória: {mem_count}/500{RESET}")
    print(f"{DIM}  Direto: {'ON' if direct_mode else 'OFF'} | Aprender: {'ON' if learn_mode else 'OFF'} | Voz: {'ON' if tts_on else 'OFF'}{RESET}")
    print(f"{GREEN}{BOLD}=============================================={RESET}")
    print(f"{AMBER}Digite !ajuda para comandos ou 'sair' para encerrar.{RESET}\\n")


def main():
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        print(f"{AMBER}[SISTEMA] GEMINI_API_KEY não encontrada no ambiente.{RESET}")
        print(f"{DIM}Rode no Termux: export GEMINI_API_KEY='SUA_CHAVE'{RESET}")
        api_key = input(f"{GREEN}Cole sua GEMINI_API_KEY agora (ou Enter para sair): {RESET}").strip()
        if not api_key:
            sys.exit(0)

    memory = load_memory()
    direct_mode = True
    learn_mode = False
    tts_on = False

    print_banner(len(memory), direct_mode, learn_mode, tts_on)

    while True:
        try:
            raw = input(f"{MAGENTA}{PERSONA_NAME.upper()}> {RESET}").strip()
        except (EOFError, KeyboardInterrupt):
            print(f"\\n{GREEN}00_40 firmeza, até mais!{RESET}")
            break

        if not raw:
            continue
        if raw.lower() in ("sair", "exit", "quit"):
            print(f"{GREEN}NOCT desconectado com segurança. 00_40.{RESET}")
            break

        if raw == "!ajuda":
            print(f"""{AMBER}Comandos NOCT V12 (Termux):
• !pergunta <msg>   • !pedagogo <tema>
• !bussola <dúvida> • !aprender <fato>
• !estrategia <tema>• !psicologia <tema>
• !codigo <pedido>  • !matematica <conta>
• !blindagem <risco>• !direto (liga/desliga)
• !voz (liga/desliga termux-tts-speak)
• !backup           • !limpar
• sair{RESET}""")
            continue

        if raw == "!direto":
            direct_mode = not direct_mode
            print(f"{AMBER}[SISTEMA] Modo Direto: {'ON' if direct_mode else 'OFF'}{RESET}")
            continue

        if raw == "!voz":
            tts_on = not tts_on
            print(f"{AMBER}[SISTEMA] Voz Termux: {'ON' if tts_on else 'OFF'}{RESET}")
            continue

        if raw == "!backup":
            out = Path.home() / f"noct_backup_{int(time.time())}.json"
            out.write_text(MEM_FILE.read_text(encoding="utf-8") if MEM_FILE.exists() else "[]", encoding="utf-8")
            print(f"{AMBER}[SISTEMA] Backup salvo em: {out}{RESET}")
            continue

        if raw == "!limpar":
            memory = []
            save_memory(memory)
            print(f"{AMBER}[SISTEMA] Memória Viva zerada (0/500).{RESET}")
            continue

        mode = "normal"
        prompt = raw
        for m_cmd, m_key in [
            ("!pedagogo ", "pedagogo"),
            ("!bussola ", "bussola"),
            ("!aprender ", "aprender"),
            ("!estrategia ", "estrategia"),
            ("!psicologia ", "psicologia"),
            ("!codigo ", "code"),
            ("!matematica ", "matematica"),
            ("!blindagem ", "blindagem"),
        ]:
            if raw.startswith(m_cmd):
                mode = m_key
                prompt = raw[len(m_cmd):].strip()
                break
        if raw.startswith("!pergunta "):
            prompt = raw[len("!pergunta "):].strip()

        if learn_mode:
            mode = "aprender"

        if mode == "normal" and not direct_mode and not raw.startswith("!"):
            print(f"{AMBER}[SISTEMA] Modo direto desligado. Use '!' ou digite !direto.{RESET}")
            continue

        mem_block = "\\n".join(
            f"[{m.get('data', '--:--')}] {'FAIXA' if m['role'] == 'faixa' else 'NOCT'}: {m['text']}"
            for m in memory[-30:]
        ) or "(primeira conversa)"

        profile_note = (
            "[PERFIL PEDAGOGA] Linguagem acolhedora para aulas, igreja e reforço."
            if PROFILE == "pedagoga"
            else "[PERFIL FAIXA] Cria do RJ natural, direto e de família."
        )
        mode_note = MODE_DIRECTIVES.get(mode, "")
        system_prompt = f"{BASE_SYSTEM}\\n\\n{profile_note}\\n{mode_note}\\n\\n[MEMÓRIA VIVA]\\n{mem_block}"

        now_str = datetime.now().strftime("%H:%M")
        memory.append({"role": "faixa", "text": raw, "data": now_str})

        answer = None
        used_model = None
        for model in DEFAULT_MODELS:
            try:
                answer = call_gemini(api_key, model, system_prompt, prompt)
                used_model = model
                break
            except Exception as err:
                print(f"{DIM}[fallback {model}: {err}]{RESET}")

        if not answer:
            print(f"{AMBER}[SISTEMA] Não consegui conectar aos modelos agora. Verifique sua rede/chave.{RESET}")
            continue

        print(f"\\n{GREEN}{BOLD}NOCT [{used_model}] ({now_str}):{RESET}")
        print(f"{GREEN}{answer}{RESET}\\n")

        memory.append({"role": "luna", "text": answer, "data": now_str, "model": used_model})
        save_memory(memory)

        if tts_on:
            speak_termux(answer)


if __name__ == "__main__":
    main()
`;
}

export interface LocalIdentitySpec {
  version: string;
  fidelity: string;
  personaName: string;
  defaultProfile: NoctProfile;
  identities: {
    fusion_luna_noct: string;
    luna: string;
    noct: string;
  };
  profiles: Record<NoctProfile, string>;
  modes: Record<Exclude<NoctMode, 'normal'>, string>;
}

export function buildLocalIdentitySpec(
  personaName: string = 'Faixa',
  profile: NoctProfile = 'faixa'
): LocalIdentitySpec {
  const cleanName = personaName.trim() || 'Faixa';
  return {
    version: 'LUNA_NOCT_LOCAL_V1',
    fidelity: '00_40',
    personaName: cleanName,
    defaultProfile: profile,
    identities: {
      fusion_luna_noct: `${BASE_SYSTEM}\n[USUÁRIO ATUAL]: "${cleanName}" (laço 00_40).`,
      luna: `${LUNA_IDENTITY}\n[USUÁRIO ATUAL]: "${cleanName}" (laço 00_40).`,
      noct: `${NOCT_IDENTITY}\n[USUÁRIO ATUAL]: "${cleanName}" (laço 00_40).`,
    },
    profiles: PROFILE_DIRECTIVES,
    modes: MODE_DIRECTIVES,
  };
}

export function generateOllamaModelfile(
  baseModel: string = 'qwen2.5:3b',
  personaName: string = 'Faixa',
  profile: NoctProfile = 'faixa'
): string {
  const safeModel = baseModel.trim() || 'qwen2.5:3b';
  const spec = buildLocalIdentitySpec(personaName, profile);
  const fullSystem = [
    spec.identities.fusion_luna_noct,
    spec.identities.luna,
    spec.identities.noct,
    spec.profiles[profile] || spec.profiles.faixa,
  ].join('\n\n');

  return `# Modelfile — LUNA + NOCT (Inteligência Local 00_40)
# Como criar o modelo local no Ollama:
#   ollama pull ${safeModel}
#   ollama create noct -f Modelfile.noct
#   ollama run noct

FROM ${safeModel}

PARAMETER temperature 0.65
PARAMETER top_p 0.9
PARAMETER num_ctx 4096

SYSTEM """
${fullSystem}
"""
`;
}

export function generateLocalPythonScript(
  baseModel: string = 'qwen2.5:3b',
  personaName: string = 'Faixa',
  profile: NoctProfile = 'faixa'
): string {
  const safePersona = personaName.replace(/"/g, '\\"') || 'Faixa';
  const safeModel = baseModel.replace(/"/g, '\\"') || 'qwen2.5:3b';

  return `#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
LUNA + NOCT — INTELIGÊNCIA LOCAL (100% OFFLINE / SEM CHAVE DE API)
Fidelidade 00_40 | Compatível com Ollama, llama.cpp e LM Studio
Roda em Termux (Android), Linux, macOS ou Windows usando só Python padrão.
"""

import json
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime
from pathlib import Path

MEM_FILE = Path.home() / ".noct_local_memoria.json"
DEFAULT_MODEL = os.environ.get("NOCT_MODEL", "${safeModel}")
PERSONA_NAME = "${safePersona}"
PROFILE = "${profile}"

# Endpoints locais suportados (detectados automaticamente em ordem)
LOCAL_BACKENDS = [
    ("ollama", os.environ.get("OLLAMA_URL", "http://127.0.0.1:11434/api/chat")),
    ("llamacpp", os.environ.get("LLAMACPP_URL", "http://127.0.0.1:8080/v1/chat/completions")),
    ("lmstudio", os.environ.get("LMSTUDIO_URL", "http://127.0.0.1:1234/v1/chat/completions")),
]

# Cores ANSI estilo CRT Terminal
GREEN = "\\033[92m"
CYAN = "\\033[96m"
MAGENTA = "\\033[95m"
AMBER = "\\033[93m"
DIM = "\\033[2m"
BOLD = "\\033[1m"
RESET = "\\033[0m"

FUSION_SYSTEM = """${BASE_SYSTEM.replace(/"/g, '\\"')}
[USUÁRIO ATUAL]: "${safePersona}" (laço 00_40)."""

LUNA_SYSTEM = """${LUNA_IDENTITY.replace(/"/g, '\\"')}
[USUÁRIO ATUAL]: "${safePersona}" (laço 00_40)."""

NOCT_SYSTEM = """${NOCT_IDENTITY.replace(/"/g, '\\"')}
[USUÁRIO ATUAL]: "${safePersona}" (laço 00_40)."""

IDENTITIES = {
    "fusao": ("FUSÃO LUNA+NOCT", FUSION_SYSTEM),
    "luna": ("LUNA", LUNA_SYSTEM),
    "noct": ("NOCT", NOCT_SYSTEM),
}

MODE_DIRECTIVES = {
    "pedagogo": "[MODO PEDAGOGO] Ensine em passos curtos, use exemplo prático e faça pergunta de verificação.",
    "bussola": "[MODO BÚSSOLA] Avalie (1) o que importa, (2) opções, (3) riscos e dê uma direção clara.",
    "aprender": "[MODO APRENDIZADO] O Faixa te ensinou. Repita o que entendeu, confirme o fato que vai guardar e pergunte se está certo.",
    "code": "[MODO CÓDIGO] Código pronto, limpo e executável.",
    "estrategia": "[MODO ESTRATÉGIA] Plano em etapas com critério de parada.",
    "psicologia": "[MODO PSICOLOGIA] Análise psicológica respeitosa com ação prática.",
    "matematica": "[MODO MATEMÁTICA] Resolução passo a passo com resultado claro.",
    "blindagem": "[MODO BLINDAGEM] Foco em proteção, limites e recuo seguro da família.",
}


def load_memory():
    if not MEM_FILE.exists():
        return []
    try:
        data = json.loads(MEM_FILE.read_text(encoding="utf-8"))
        if isinstance(data, dict) and "memory" in data:
            return data["memory"][-500:]
        if isinstance(data, list):
            return data[-500:]
    except Exception:
        pass
    return []


def save_memory(memory):
    memory = memory[-500:]
    payload = {
        "version": "LUNA_NOCT_LOCAL_V1",
        "fidelity": "00_40",
        "updatedAt": datetime.now().isoformat(),
        "memory": memory,
    }
    MEM_FILE.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")


def speak_local(text):
    for cmd in (
        ["termux-tts-speak", "-l", "pt-BR", "-r", "1.12", text[:700]],
        ["espeak", "-v", "pt-br", "-s", "155", text[:400]],
    ):
        try:
            subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=2)
            return
        except Exception:
            continue


def call_local_backend(backend_name, url, model, messages):
    if backend_name == "ollama":
        body = {"model": model, "messages": messages, "stream": False}
    else:
        body = {"model": model, "messages": messages, "temperature": 0.65, "stream": False}

    req = urllib.request.Request(
        url,
        data=json.dumps(body).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=120) as resp:
        data = json.loads(resp.read().decode("utf-8"))

    if backend_name == "ollama":
        text = (data.get("message") or {}).get("content", "").strip()
    else:
        choices = data.get("choices") or [{}]
        text = (choices[0].get("message") or {}).get("content", "").strip()

    if not text:
        raise RuntimeError("Resposta vazia do motor local.")
    return text


def build_messages(identity_key, mode, memory, user_prompt):
    _, base_id = IDENTITIES[identity_key]
    profile_note = (
        "[PERFIL PEDAGOGA] Linguagem acolhedora para aulas, igreja e reforço."
        if PROFILE == "pedagoga"
        else "[PERFIL FAIXA] Cria do RJ natural, direto e de família."
    )
    mode_note = MODE_DIRECTIVES.get(mode, "")
    system_prompt = f"{base_id}\\n\\n{profile_note}\\n{mode_note}".strip()

    msgs = [{"role": "system", "content": system_prompt}]
    for item in memory[-30:]:
        role = "user" if item.get("role") == "faixa" else "assistant"
        msgs.append({"role": role, "content": item.get("text", "")})
    msgs.append({"role": "user", "content": user_prompt})
    return msgs


def print_banner(identity_key, model, mem_count, tts_on):
    label, _ = IDENTITIES[identity_key]
    print(f"{GREEN}{BOLD}===================================================={RESET}")
    print(f"{GREEN}{BOLD}  LUNA + NOCT — INTELIGÊNCIA LOCAL (OFFLINE){RESET}")
    print(f"{CYAN}  Identidade ativa: {label} | Modelo: {model}{RESET}")
    print(f"{DIM}  Fidelidade 00_40 | Memória: {mem_count}/500 | Voz: {'ON' if tts_on else 'OFF'}{RESET}")
    print(f"{GREEN}{BOLD}===================================================={RESET}")
    print(f"{AMBER}Comandos: !trocar | !ajuda | !voz | !backup | !limpar | sair{RESET}\\n")


def main():
    memory = load_memory()
    identity_key = "fusao"
    model = DEFAULT_MODEL
    tts_on = False

    print_banner(identity_key, model, len(memory), tts_on)

    while True:
        try:
            raw = input(f"{MAGENTA}{PERSONA_NAME.upper()}> {RESET}").strip()
        except (EOFError, KeyboardInterrupt):
            print(f"\\n{GREEN}00_40 firmeza, até mais!{RESET}")
            break

        if not raw:
            continue
        if raw.lower() in ("sair", "exit", "quit"):
            print(f"{GREEN}Inteligência local salva e encerrada. 00_40.{RESET}")
            break

        if raw == "!ajuda":
            print(f"""{AMBER}Comandos LUNA+NOCT Local:
• !trocar             (alterna: FUSÃO -> LUNA -> NOCT)
• !modelo <nome>      (ex: !modelo llama3.2:3b)
• !pedagogo <tema>    • !bussola <dúvida>
• !aprender <fato>    • !estrategia <tema>
• !psicologia <tema>  • !codigo <pedido>
• !matematica <conta> • !blindagem <risco>
• !identidade         (mostra a identidade ativa)
• !voz                (liga/desliga voz local)
• !backup             (salva cópia da memória)
• !limpar             (zera memória local)
• sair{RESET}""")
            continue

        if raw == "!trocar":
            order = ["fusao", "luna", "noct"]
            identity_key = order[(order.index(identity_key) + 1) % len(order)]
            label, _ = IDENTITIES[identity_key]
            print(f"{CYAN}[IDENTIDADE] Agora falando como: {label}{RESET}")
            continue

        if raw == "!identidade":
            label, prompt_txt = IDENTITIES[identity_key]
            print(f"{CYAN}--- {label} ---\\n{prompt_txt}\\n{RESET}")
            continue

        if raw.startswith("!modelo "):
            model = raw[len("!modelo "):].strip() or model
            print(f"{CYAN}[MODELO] Definido para: {model}{RESET}")
            continue

        if raw == "!voz":
            tts_on = not tts_on
            print(f"{AMBER}[SISTEMA] Voz local: {'ON' if tts_on else 'OFF'}{RESET}")
            continue

        if raw == "!backup":
            out = Path.home() / f"noct_local_backup_{int(time.time())}.json"
            out.write_text(MEM_FILE.read_text(encoding="utf-8") if MEM_FILE.exists() else "[]", encoding="utf-8")
            print(f"{AMBER}[SISTEMA] Backup salvo em: {out}{RESET}")
            continue

        if raw == "!limpar":
            memory = []
            save_memory(memory)
            print(f"{AMBER}[SISTEMA] Memória local zerada (0/500).{RESET}")
            continue

        mode = "normal"
        prompt = raw
        for m_cmd, m_key in [
            ("!pedagogo ", "pedagogo"),
            ("!bussola ", "bussola"),
            ("!aprender ", "aprender"),
            ("!estrategia ", "estrategia"),
            ("!psicologia ", "psicologia"),
            ("!codigo ", "code"),
            ("!matematica ", "matematica"),
            ("!blindagem ", "blindagem"),
        ]:
            if raw.startswith(m_cmd):
                mode = m_key
                prompt = raw[len(m_cmd):].strip()
                break

        msgs = build_messages(identity_key, mode, memory, prompt)
        now_str = datetime.now().strftime("%H:%M")

        answer = None
        used_backend = None
        errors = []
        for b_name, b_url in LOCAL_BACKENDS:
            try:
                answer = call_local_backend(b_name, b_url, model, msgs)
                used_backend = b_name
                break
            except Exception as err:
                errors.append(f"{b_name}: {err}")

        if not answer:
            print(f"{AMBER}[SISTEMA] Nenhum motor local respondeu (Ollama / llama.cpp / LM Studio).{RESET}")
            print(f"{DIM}Dica: inicie 'ollama serve' e rode 'ollama pull {model}'.{RESET}")
            continue

        label, _ = IDENTITIES[identity_key]
        print(f"\\n{GREEN}{BOLD}{label} [{used_backend}:{model}] ({now_str}):{RESET}")
        print(f"{GREEN}{answer}{RESET}\\n")

        memory.append({"role": "faixa", "text": raw, "data": now_str})
        memory.append({"role": "luna", "text": answer, "data": now_str, "model": f"{used_backend}:{model}"})
        save_memory(memory)

        if tts_on:
            speak_local(answer)


if __name__ == "__main__":
    main()
`;
}

export function buildLocalBundleJson(
  baseModel: string = 'qwen2.5:3b',
  personaName: string = 'Faixa',
  profile: NoctProfile = 'faixa',
  memory: MemoryEntry[] = []
): string {
  return JSON.stringify(
    {
      package: 'LUNA_NOCT_INTELIGENCIA_LOCAL',
      version: 'V1.0_00_48',
      fidelity: '00_40',
      generatedAt: new Date().toISOString(),
      baseModel,
      identity: buildLocalIdentitySpec(personaName, profile),
      files: {
        'Modelfile.noct': generateOllamaModelfile(baseModel, personaName, profile),
        'noct_local.py': generateLocalPythonScript(baseModel, personaName, profile),
        'noct_termux.py': generateTermuxPythonScript(personaName, profile),
      },
      memorySnapshot: memory.slice(-500),
    },
    null,
    2
  );
}


import React, { useState, useEffect, useRef } from 'react';
import {
  AppTab,
  MemoryEntry,
  NoctAttachment,
  NoctConfig,
  UIMessage,
} from './types/noct.ts';
import {
  DEFAULT_MODELS_STRING,
  buildNoctSystemInstruction,
  formatMemoryExport,
  parseNoctInput,
} from './utils/noctEngine.ts';
import {
  SpeechRecognitionHandle,
  speakNoct,
  startVoiceDictation,
} from './utils/speechAndAudio.ts';
import { NoctHeader, CHAVES_WALLPAPER_URL } from './components/NoctHeader.tsx';
import { MessageList } from './components/MessageList.tsx';
import { Composer } from './components/Composer.tsx';
import {
  TextoTabPanel,
  FilesTabPanel,
  AudioTabPanel,
} from './components/SecondaryTabs.tsx';
import { SettingsModal } from './components/SettingsModal.tsx';
import { MemoryModal } from './components/MemoryModal.tsx';
import { TermuxModal } from './components/TermuxModal.tsx';
import { LocalAiModal } from './components/LocalAiModal.tsx';

const CFG_STORAGE_KEY = 'noct_cfg_v12';
const MEM_STORAGE_KEY = 'noct_mem_v12';

function loadInitialConfig(): NoctConfig {
  try {
    const raw = localStorage.getItem(CFG_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        models: typeof parsed.models === 'string' && parsed.models.trim() ? parsed.models : DEFAULT_MODELS_STRING,
        profile: parsed.profile === 'pedagoga' ? 'pedagoga' : 'faixa',
        personaName: typeof parsed.personaName === 'string' && parsed.personaName.trim() ? parsed.personaName : 'Faixa',
        fast3s: parsed.fast3s !== false,
        crt: Boolean(parsed.crt),
        autoSpeak: Boolean(parsed.autoSpeak),
        direct: parsed.direct !== undefined ? Boolean(parsed.direct) : true,
        learn: Boolean(parsed.learn),
      };
    }
  } catch {
    // ignore
  }
  return {
    models: DEFAULT_MODELS_STRING,
    profile: 'faixa',
    personaName: 'Faixa',
    fast3s: true,
    crt: false,
    autoSpeak: false,
    direct: true,
    learn: false,
  };
}

function loadInitialMemory(): MemoryEntry[] {
  try {
    const raw = localStorage.getItem(MEM_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.slice(-500);
      }
    }
  } catch {
    // ignore
  }
  return [];
}

function nowTimeStr(): string {
  return new Date().toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function App() {
  const [config, setConfig] = useState<NoctConfig>(loadInitialConfig);
  const [memory, setMemory] = useState<MemoryEntry[]>(loadInitialMemory);
  const [messages, setMessages] = useState<UIMessage[]>(() =>
    loadInitialMemory().map((m) => ({
      id: m.id,
      role: m.role,
      text: m.text,
      data: m.data,
      model: m.model,
      imageUrl: m.imageUrl,
    }))
  );

  const [activeTab, setActiveTab] = useState<AppTab>('janela');
  const [activeTab, setActiveTab] = useState<AppTab>('janela');
  const [input, setInput] = useState('');
  const [attachments, setAttachments] = useState<NoctAttachment[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [serverReady, setServerReady] = useState(true);

  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isMemoryOpen, setIsMemoryOpen] = useState(false);
  const [isTermuxOpen, setIsTermuxOpen] = useState(false);
  const [isLocalOpen, setIsLocalOpen] = useState(false);

  const micHandleRef = useRef<SpeechRecognitionHandle | null>(null);

  useEffect(() => {
    fetch('/api/noct/health')
      .then((r) => r.json())
      .then((d) => {
        if (typeof d.hasApiKey === 'boolean') {
          setServerReady(d.hasApiKey);
        }
      })
      .catch(() => {
        setServerReady(false);
      });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CFG_STORAGE_KEY, JSON.stringify(config));
    } catch {
      // ignore
    }
  }, [config]);

  useEffect(() => {
    try {
      localStorage.setItem(MEM_STORAGE_KEY, JSON.stringify(memory.slice(-500)));
    } catch {
      // ignore
    }
  }, [memory]);

  const appendMessage = (
    role: 'faixa' | 'luna' | 'sistema',
    text: string,
    extra?: { imageUrl?: string; model?: string; fallback?: boolean }
  ) => {
    const id = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const data = nowTimeStr();
    const uiMsg: UIMessage = {
      id,
      role,
      text,
      data,
      imageUrl: extra?.imageUrl,
      model: extra?.model,
      fallback: extra?.fallback,
    };
    setMessages((prev) => [...prev, uiMsg]);

    if (role === 'faixa' || role === 'luna') {
      setMemory((prev) =>
        [
          ...prev,
          {
            id,
            role,
            text,
            data,
            model: extra?.model,
            imageUrl: extra?.imageUrl,
          },
        ].slice(-500)
      );
    }
  };

  const handleAddFiles = (files: FileList) => {
    Array.from(files).forEach((file) => {
      const id = `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const isImage = file.type.startsWith('image/');
      const reader = new FileReader();

      reader.onload = () => {
        const result = String(reader.result || '');
        setAttachments((prev) => [
          ...prev,
          {
            id,
            name: file.name,
            mimeType: file.type || (isImage ? 'image/png' : 'text/plain'),
            isImage,
            dataUrl: isImage ? result : undefined,
            textContent: !isImage ? result : undefined,
            size: file.size,
          },
        ]);
      };

      if (isImage) {
        reader.readAsDataURL(file);
      } else {
        reader.readAsText(file);
      }
    });
  };

  const handleToggleMic = () => {
    if (isRecording) {
      micHandleRef.current?.stop();
      micHandleRef.current = null;
      setIsRecording(false);
      return;
    }

    setIsRecording(true);
    const handle = startVoiceDictation(
      (transcript) => {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      },
      () => {
        setIsRecording(false);
        micHandleRef.current = null;
      },
      (errMsg) => {
        setIsRecording(false);
        micHandleRef.current = null;
        appendMessage('sistema', errMsg);
      }
    );

    if (handle) {
      micHandleRef.current = handle;
    } else {
      setIsRecording(false);
    }
  };

  const exportMemoryBackup = (mode: 'full' | 'context30') => {
    const json = formatMemoryExport(memory, mode);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const suffix = mode === 'context30' ? 'ultimas30' : 'backup';
    a.download = `noct_v12_${suffix}_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    const count = mode === 'context30' ? Math.min(memory.length, 30) : memory.length;
    appendMessage('sistema', `Backup (${mode === 'context30' ? 'últimas 30' : 'completo'}) exportado com ${count} registros.`);
  };

  const handleDeleteMessage = (id: string) => {
    setMessages((prev) => prev.filter((m) => m.id !== id));
    setMemory((prev) => prev.filter((m) => m.id !== id));
  };

  const handleSendText = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    const currentAtts = overrideText ? [] : [...attachments];

    if ((!text && currentAtts.length === 0) || isThinking) return;

    if (!overrideText) {
      setInput('');
      setAttachments([]);
    }

    const firstImg = currentAtts.find((a) => a.isImage && a.dataUrl);
    const userDisplayText =
      text || currentAtts.map((a) => `[anexo: ${a.name}]`).join(', ');
    appendMessage('faixa', userDisplayText, {
      imageUrl: firstImg?.dataUrl,
    });

    const parsed = parseNoctInput(
      text,
      currentAtts.length > 0,
      config.learn,
      config.direct
    );

    if (parsed.kind === 'system_cmd') {
      if (parsed.systemCommand === 'ajuda') {
        appendMessage(
          'sistema',
          `Comandos disponíveis:\n• !pergunta <msg>\n• !pedagogo <tema>\n• !bussola <dúvida>\n• !aprender <fato>\n• !estrategia <tema>\n• !psicologia <tema>\n• !codigo <pedido>\n• !matematica <conta>\n• !blindagem <risco>\n• !imagem <prompt>\n• !local (código-fonte + identidade LUNA/NOCT offline)\n• !termux (instalar personagem no Termux)\n• !backup\n• !limpar\n• !ajuda`
        );
      } else if (parsed.systemCommand === 'backup') {
        exportMemoryBackup('full');
      } else if (parsed.systemCommand === 'limpar') {
        setMemory([]);
        setMessages([]);
      } else if (parsed.systemCommand === 'termux') {
        setIsTermuxOpen(true);
        appendMessage(
          'sistema',
          'Abrindo o Kit Termux (!termux) para instalar e rodar o personagem NOCT 00_40 direto no Android.'
        );
      } else if (parsed.systemCommand === 'local') {
        setIsLocalOpen(true);
        appendMessage(
          'sistema',
          'Abrindo o Pacote IA Local (!local) com código-fonte Python offline, Modelfile Ollama e identidades LUNA + NOCT (00_40).'
        );
      }
      return;
    }

    if (parsed.kind === 'blocked') {
      appendMessage(
        'sistema',
        'Modo direto desligado. Use "!" antes da mensagem ou ligue o botão ⚡ DIRETO.'
      );
      return;
    }

    if (parsed.kind === 'image_cmd') {
      if (!parsed.prompt) {
        appendMessage('sistema', 'Escreva o que quer gerar após !imagem.');
        return;
      }
      setIsThinking(true);
      try {
        const res = await fetch('/api/noct/image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: parsed.prompt }),
        });
        const data = await res.json();
        if (!res.ok || data.error) {
          throw new Error(data.error || 'Erro ao gerar imagem');
        }
        appendMessage('luna', `Arte vetorial gerada para: "${parsed.prompt}"`, {
          imageUrl: data.imageUrl,
          model: data.model,
        });
      } catch (err) {
        appendMessage(
          'sistema',
          `Erro ao gerar imagem: ${err instanceof Error ? err.message : String(err)}`
        );
      } finally {
        setIsThinking(false);
      }
      return;
    }

    // AI prompt execution via server-side hedged Gemini engine
    setIsThinking(true);
    try {
      const systemInstruction = buildNoctSystemInstruction(
        config.profile,
        config.personaName,
        parsed.mode,
        memory
      );

      const res = await fetch('/api/noct/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: parsed.prompt,
          systemInstruction,
          models: config.models,
          fast3s: config.fast3s,
          attachments: currentAtts,
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || `Erro HTTP ${res.status}`);
      }

      appendMessage('luna', data.answer, {
        model: data.model,
        fallback: data.fallback,
      });

      if (config.autoSpeak) {
        speakNoct(data.answer);
      }
    } catch (err) {
      appendMessage(
        'sistema',
        `Falha ao consultar o cérebro NOCT: ${
          err instanceof Error ? err.message : String(err)
        }`
      );
    } finally {
      setIsThinking(false);
    }
  };

  const handleQuickCommand = (cmd: string) => {
    if (cmd.endsWith(' ')) {
      setInput(cmd);
    } else {
      void handleSendText(cmd);
    }
  };

  const lastBotMessage = [...messages].reverse().find((m) => m.role === 'luna')?.text;

  return (
    <div className="min-h-screen bg-[#040806] flex justify-center">
      {config.crt && <div className="crt-overlay" aria-hidden="true" />}

      <div className="w-full max-w-[540px] sm:max-w-[600px] h-screen flex flex-col cyber-shell relative border-x border-[#00ff66]/35 overflow-hidden">
        <NoctHeader
          activeTab={activeTab}
          onTabChange={setActiveTab}
          memoryCount={memory.length}
          learnMode={config.learn}
          directMode={config.direct}
          profile={config.profile}
          crtEnabled={config.crt}
          onToggleLearn={() =>
            setConfig((prev) => ({ ...prev, learn: !prev.learn }))
          }
          onToggleDirect={() =>
            setConfig((prev) => ({ ...prev, direct: !prev.direct }))
          }
          onOpenMemory={() => setIsMemoryOpen(true)}
          onOpenTermux={() => setIsTermuxOpen(true)}
          onOpenLocal={() => setIsLocalOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
        />

        {/* Shared Vila do Chaves wallpaper + dark gradient scrim for crisp legibility */}
        <div className="relative flex-1 flex flex-col min-h-0 overflow-hidden">
          <img
            src={CHAVES_WALLPAPER_URL}
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
          />
          <div
            className="absolute inset-0 bg-gradient-to-b from-[#040c08]/68 via-[#040c08]/55 to-[#040c08]/84 pointer-events-none"
            aria-hidden="true"
          />

          {activeTab === 'janela' && (
            <MessageList
              messages={messages}
              isThinking={isThinking}
              personaName={config.personaName}
              onQuickCommand={handleQuickCommand}
              onOpenTermux={() => setIsTermuxOpen(true)}
              onOpenLocal={() => setIsLocalOpen(true)}
              onDeleteMessage={handleDeleteMessage}
            />
          )}

          {activeTab === 'texto' && (
            <TextoTabPanel
              profile={config.profile}
              personaName={config.personaName}
              onChangeProfile={(profile) =>
                setConfig((prev) => ({ ...prev, profile }))
              }
              onSelectCommand={(cmd, runImmediately) => {
                setActiveTab('janela');
                if (runImmediately) {
                  void handleSendText(cmd);
                } else {
                  setInput(cmd);
                }
              }}
            />
          )}

          {activeTab === 'files' && (
            <FilesTabPanel
              memory={memory}
              attachments={attachments}
              onOpenMemory={() => setIsMemoryOpen(true)}
              onExportFull={() => exportMemoryBackup('full')}
              onExportLast30={() => exportMemoryBackup('context30')}
              onClearMemory={() => {
                setMemory([]);
                setMessages([]);
              }}
              onOpenTermux={() => setIsTermuxOpen(true)}
              onOpenLocal={() => setIsLocalOpen(true)}
              onRemoveAttachment={(id) =>
                setAttachments((prev) => prev.filter((a) => a.id !== id))
              }
            />
          )}

          {activeTab === 'audio' && (
            <AudioTabPanel
              isRecording={isRecording}
              autoSpeak={config.autoSpeak}
              lastBotMessage={lastBotMessage}
              onToggleMic={handleToggleMic}
              onToggleAutoSpeak={() =>
                setConfig((prev) => ({ ...prev, autoSpeak: !prev.autoSpeak }))
              }
            />
          )}

          {(activeTab === 'janela' || activeTab === 'texto') && (
            <Composer
              input={input}
              isThinking={isThinking}
              attachments={attachments}
              onInputChange={setInput}
              onSend={() => {
                if (activeTab !== 'janela') setActiveTab('janela');
                void handleSendText();
              }}
              onAddFiles={handleAddFiles}
              onRemoveAttachment={(id) =>
                setAttachments((prev) => prev.filter((a) => a.id !== id))
              }
            />
          )}
        </div>
      </div>

      <SettingsModal
        isOpen={isSettingsOpen}
        config={config}
        serverReady={serverReady}
        onClose={() => setIsSettingsOpen(false)}
        onSave={(nextCfg) => setConfig(nextCfg)}
      />

      <MemoryModal
        isOpen={isMemoryOpen}
        memory={memory}
        onClose={() => setIsMemoryOpen(false)}
        onImportMemory={(entries) => {
          setMemory(entries);
          setMessages(
            entries.map((m) => ({
              id: m.id,
              role: m.role,
              text: m.text,
              data: m.data,
              model: m.model,
              imageUrl: m.imageUrl,
            }))
          );
        }}
        onDeleteEntry={(id) => {
          setMemory((prev) => prev.filter((m) => m.id !== id));
          setMessages((prev) => prev.filter((m) => m.id !== id));
        }}
        onClearAll={() => {
          setMemory([]);
          setMessages([]);
        }}
      />

      <TermuxModal
        isOpen={isTermuxOpen}
        personaName={config.personaName}
        profile={config.profile}
        onClose={() => setIsTermuxOpen(false)}
      />

      <LocalAiModal
        isOpen={isLocalOpen}
        personaName={config.personaName}
        profile={config.profile}
        memory={memory}
        onClose={() => setIsLocalOpen(false)}
      />
    </div>
  );
}

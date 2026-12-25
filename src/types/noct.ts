export type NoctProfile = 'faixa' | 'pedagoga';

export type AppTab = 'janela' | 'texto' | 'files' | 'audio';

export type ThinkingLevel = 'minimal' | 'low' | 'medium' | 'high';

export interface GroundingSource {
  url: string;
  title?: string;
}

export type NoctMode =
  | 'normal'
  | 'pedagogo'
  | 'bussola'
  | 'aprender'
  | 'code'
  | 'estrategia'
  | 'psicologia'
  | 'matematica'
  | 'blindagem';

export type MessageRole = 'faixa' | 'luna' | 'sistema';

export interface NoctAttachment {
  id: string;
  name: string;
  mimeType: string;
  isImage: boolean;
  dataUrl?: string;
  textContent?: string;
  size: number;
}

export interface MemoryEntry {
  id: string;
  role: 'faixa' | 'luna';
  text: string;
  data: string;
  mode?: NoctMode;
  model?: string;
  imageUrl?: string;
  sources?: GroundingSource[];
  thought?: string;
}

export interface UIMessage {
  id: string;
  role: MessageRole;
  text: string;
  data: string;
  imageUrl?: string;
  model?: string;
  fallback?: boolean;
  sources?: GroundingSource[];
  thought?: string;
  isStreaming?: boolean;
}

export interface NoctConfig {
  models: string;
  profile: NoctProfile;
  personaName: string;
  fast3s: boolean;
  crt: boolean;
  autoSpeak: boolean;
  direct: boolean;
  learn: boolean;
  thinkingLevel: ThinkingLevel;
  webSearch: boolean;
  stream: boolean;
}

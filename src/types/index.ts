export type AppMode = 'chat' | 'writer' | 'coder' | 'vision' | 'enhancer';

export type ThinkingLevelType = 'LOW' | 'MEDIUM' | 'HIGH';

export type PersonaTone = 'professional' | 'creative' | 'concise' | 'pedagogical' | 'hacker';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  tokensEstimate?: number;
  thinkingLevel?: ThinkingLevelType;
}

export interface SavedItem {
  id: string;
  mode: AppMode;
  title: string;
  content: string;
  prompt: string;
  createdAt: number;
  tags?: string[];
}

export interface PromptTemplate {
  id: string;
  title: string;
  description: string;
  mode: AppMode;
  prompt: string;
  iconName: string;
}

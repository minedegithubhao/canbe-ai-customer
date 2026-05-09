export type Route =
  | '/login'
  | '/register'
  | '/forgot-password'
  | '/app'
  | '/app/agents'
  | '/app/agents/new'
  | '/app/knowledge'
  | '/app/knowledge/upload'
  | '/app/conversations'
  | '/app/billing'
  | '/app/settings'
  | '/demo-store'
  | { name: 'agent-edit'; agentId: string }
  | { name: 'agent-embed'; agentId: string };

export type AgentStatus = 'draft' | 'processing' | 'available' | 'disabled';
export type DocumentStatus = 'uploaded' | 'parsing' | 'ready' | 'failed';
export type HitStatus = 'hit' | 'miss';
export type PlanId = 'basic' | 'pro' | 'enterprise';

export interface Merchant {
  name: string;
  contact: string;
  phone: string;
  email: string;
  defaultHumanPhone: string;
}

export interface Agent {
  id: string;
  name: string;
  avatar: string;
  themeColor: string;
  welcome: string;
  humanPhone?: string;
  fallback: string;
  status: AgentStatus;
  createdAt: string;
}

export interface KnowledgeDocument {
  id: string;
  name: string;
  agentId: string;
  size: string;
  format: string;
  status: DocumentStatus;
  chunks: number;
  uploadedAt: string;
}

export interface KnowledgeSnippet {
  title: string;
  score: number;
  summary: string;
}

export interface Message {
  id: string;
  role: 'customer' | 'assistant';
  text: string;
  timestamp: string;
}

export interface Conversation {
  id: string;
  agentId: string;
  question: string;
  answer: string;
  hitStatus: HitStatus;
  messages: Message[];
  snippets: KnowledgeSnippet[];
  createdAt: string;
  unread?: boolean;
}

export interface Plan {
  id: PlanId;
  name: string;
  price: string;
  agents: string;
  conversations: string;
  knowledge: string;
  features: string[];
}

export interface NotificationItem {
  id: string;
  type: 'conversation' | 'miss' | 'document';
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
}

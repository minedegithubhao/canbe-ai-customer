export type RoleId = 'platform-admin' | 'enterprise-admin' | 'department-lead' | 'agent';
export type RiskLevel = 'low' | 'medium' | 'high';
export type PermissionState = 'allow' | 'deny' | 'approval' | 'department-only' | 'self-only' | 'masked' | 'full';
export type DataScope = 'all-tenants' | 'tenant' | 'department-tree' | 'department' | 'self' | 'custom';

export type EnterpriseRoute =
  | '/login'
  | '/platform'
  | '/platform/tenants'
  | '/platform/plans'
  | '/platform/config'
  | '/platform/logs'
  | '/enterprise'
  | '/enterprise/org'
  | '/enterprise/users'
  | '/enterprise/roles'
  | '/enterprise/permissions'
  | '/enterprise/ai'
  | '/enterprise/knowledge'
  | '/enterprise/review'
  | '/enterprise/misses'
  | '/enterprise/assistants'
  | '/enterprise/evaluation'
  | '/enterprise/conversations'
  | '/enterprise/handoff'
  | '/enterprise/routing'
  | '/enterprise/channels'
  | '/enterprise/reports'
  | '/enterprise/audit'
  | '/enterprise/settings'
  | '/department'
  | '/department/conversations'
  | '/department/handoff'
  | '/department/review'
  | '/department/misses'
  | '/department/load'
  | '/agent'
  | '/agent/conversations'
  | '/agent/knowledge'
  | '/agent/feedback';

export type LegacyRoute =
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

export type Route =
  | EnterpriseRoute
  | LegacyRoute
  | { name: 'role-detail'; roleId: RoleId; agentId?: never }
  | { name: 'role-preview'; roleId: RoleId; returnTo: Route; agentId?: never };

export interface Tenant {
  id: string;
  name: string;
  status: 'active' | 'paused' | 'trial';
  plan: 'basic' | 'pro' | 'enterprise';
  adminName: string;
  conversationsUsed: number;
  knowledgeUsedMb: number;
  openedAt: string;
}

export interface Department {
  id: string;
  parentId?: string;
  name: string;
  leadUserId?: string;
  memberCount: number;
}

export interface EnterpriseUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  departmentId: string;
  roleIds: RoleId[];
  status: 'active' | 'disabled';
  lastLogin: string;
}

export interface RoleDefinition {
  id: RoleId;
  name: string;
  type: 'platform' | 'enterprise' | 'department' | 'frontline';
  description: string;
  dataScope: DataScope;
  boundUsers: number;
  riskLevel: RiskLevel;
  visibleRoutes: Route[];
  allowedActions: string[];
}

export interface PermissionMatrixRow {
  id: string;
  module: string;
  action: string;
  states: Record<RoleId, PermissionState>;
  riskLevel?: RiskLevel;
  riskReason?: string;
}

export interface AuditLog {
  id: string;
  actor: string;
  roleId: RoleId;
  target: string;
  action: string;
  riskLevel: RiskLevel;
  createdAt: string;
  dataScope: DataScope;
  summary: string;
}

export interface KnowledgeItem {
  id: string;
  title: string;
  departmentId: string;
  category: string;
  status: 'draft' | 'parsing' | 'failed' | 'pending-review' | 'published' | 'rejected' | 'withdrawn';
  version: string;
  visibility: DataScope;
  owner: string;
  updatedAt: string;
}

export interface MissQuestion {
  id: string;
  question: string;
  sourceConversationId: string;
  departmentId: string;
  assistantId: string;
  channelId: string;
  frequency: number;
  priority: 'low' | 'medium' | 'high';
  status: 'unassigned' | 'in-progress' | 'pending-review' | 'converted' | 'closed';
  assignee?: string;
}

export interface AiAssistant {
  id: string;
  name: string;
  departmentId: string;
  knowledgeIds: string[];
  channelIds: string[];
  hitRate: number;
  status: 'enabled' | 'disabled' | 'risk';
  fallback: string;
}

export interface Channel {
  id: string;
  name: string;
  type: 'web-widget' | 'api' | 'wecom' | 'app' | 'help-center';
  status: 'connected' | 'inactive' | 'risk';
  assistantId: string;
  departmentId: string;
  keyVisibility: PermissionState;
}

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
  tenantId?: string;
  departmentId?: string;
  assistantId?: string;
  channelId?: string;
  customerName?: string;
  customerPhone?: string;
  assignedUserId?: string;
  status?: 'ai-handling' | 'queued' | 'human-handling' | 'resolved' | 'closed';
  priority?: 'low' | 'medium' | 'high';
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

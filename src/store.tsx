import { createContext, type Dispatch, type ReactNode, useContext, useMemo, useReducer } from 'react';
import {
  auditLogs as initialAuditLogs,
  assistants as initialAssistants,
  cannedAnswers,
  channels as initialChannels,
  departments as initialDepartments,
  initialAgents,
  initialConversations,
  initialDocuments,
  initialMerchant,
  initialNotifications,
  knowledge as initialKnowledge,
  misses as initialMisses,
  permissionRows as initialPermissionRows,
  roles as initialRoles,
  tenants as initialTenants,
  users as initialUsers,
} from './mockData';
import type {
  Agent,
  AiAssistant,
  AuditLog,
  Channel,
  Conversation,
  DataScope,
  Department,
  EnterpriseUser,
  KnowledgeDocument,
  KnowledgeItem,
  Merchant,
  MissQuestion,
  NotificationItem,
  PermissionMatrixRow,
  PermissionState,
  PlanId,
  RoleDefinition,
  RoleId,
  Route,
  Tenant,
} from './types';

interface Toast {
  id: string;
  message: string;
  tone: 'success' | 'error' | 'info';
}

interface AppState {
  route: Route;
  merchant: Merchant;
  currentPlan: PlanId;
  agents: Agent[];
  documents: KnowledgeDocument[];
  conversations: Conversation[];
  notifications: NotificationItem[];
  toasts: Toast[];
  copiedEmbedFor?: string;
  currentRole: RoleId;
  previewingRole?: RoleId;
  returnRoute?: Route;
  currentTenantId: string;
  tenants: Tenant[];
  departments: Department[];
  users: EnterpriseUser[];
  roles: RoleDefinition[];
  permissionRows: PermissionMatrixRow[];
  auditLogs: AuditLog[];
  knowledge: KnowledgeItem[];
  misses: MissQuestion[];
  assistants: AiAssistant[];
  channels: Channel[];
}

type Action =
  | { type: 'navigate'; route: Route }
  | { type: 'login-demo' }
  | { type: 'register'; merchant: Merchant }
  | { type: 'save-agent'; agent: Agent; next?: Route }
  | { type: 'delete-agent'; agentId: string }
  | { type: 'save-document'; document: KnowledgeDocument; next?: Route }
  | { type: 'delete-document'; documentId: string }
  | { type: 'copy-embed'; agentId: string }
  | { type: 'widget-question'; agentId: string; question: string }
  | { type: 'set-plan'; plan: PlanId }
  | { type: 'update-merchant'; merchant: Partial<Merchant> }
  | { type: 'toast'; toast: Omit<Toast, 'id'> }
  | { type: 'dismiss-toast'; id: string }
  | { type: 'mark-notifications-read' }
  | { type: 'login-as-role'; roleId: RoleId; tenantId?: string }
  | { type: 'switch-role'; roleId: RoleId }
  | { type: 'enter-role-preview'; roleId: RoleId; returnTo: Route }
  | { type: 'exit-role-preview' }
  | { type: 'save-role'; role: RoleDefinition }
  | { type: 'update-permission-state'; rowId: string; roleId: RoleId; state: PermissionState }
  | { type: 'submit-knowledge'; knowledgeId: string }
  | { type: 'review-knowledge'; knowledgeId: string; status: 'published' | 'rejected'; reason?: string }
  | { type: 'create-miss-task'; missId: string; assignee: string }
  | { type: 'assign-conversation'; conversationId: string; userId: string }
  | { type: 'toggle-tenant-status'; tenantId: string }
  | { type: 'view-sensitive-info'; target: string; summary?: string };

const initialState: AppState = {
  route: '/login',
  merchant: initialMerchant,
  currentPlan: 'pro',
  agents: initialAgents,
  documents: initialDocuments,
  conversations: initialConversations,
  notifications: initialNotifications,
  toasts: [],
  currentRole: 'enterprise-admin',
  currentTenantId: 'tenant-skin',
  tenants: initialTenants,
  departments: initialDepartments,
  users: initialUsers,
  roles: initialRoles,
  permissionRows: initialPermissionRows,
  auditLogs: initialAuditLogs,
  knowledge: initialKnowledge,
  misses: initialMisses,
  assistants: initialAssistants,
  channels: initialChannels,
};

const defaultRoutes: Record<RoleId, Route> = {
  'platform-admin': '/platform',
  'enterprise-admin': '/enterprise',
  'department-lead': '/department',
  agent: '/agent',
};

function nowTime() {
  return new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
}

function nowDateTime() {
  const now = new Date();
  const date = now.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '-');

  return `${date} ${nowTime()}`;
}

function makeId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

function resolveAnswer(question: string) {
  const normalized = question.toLowerCase();
  return (
    cannedAnswers.find((item) => item.keywords.some((keyword) => normalized.includes(keyword))) ?? {
      hitStatus: 'miss' as const,
      answer: '这个问题我还不确定。你可以留下联系方式，或拨打页面中的人工客服电话继续处理。',
      snippets: [],
    }
  );
}

function roleName(state: AppState, roleId: RoleId) {
  return state.roles.find((role) => role.id === roleId)?.name ?? roleId;
}

function activeRole(state: AppState) {
  return state.previewingRole ?? state.currentRole;
}

function activeScope(state: AppState): DataScope {
  return state.roles.find((role) => role.id === activeRole(state))?.dataScope ?? 'tenant';
}

function actorName(state: AppState) {
  return state.users.find((user) => user.roleIds.includes(state.currentRole))?.name ?? roleName(state, state.currentRole);
}

function audit(
  state: AppState,
  input: Pick<AuditLog, 'target' | 'action' | 'riskLevel' | 'summary'> & Partial<Pick<AuditLog, 'roleId' | 'dataScope' | 'actor'>>,
): AuditLog {
  return {
    id: makeId('audit'),
    actor: input.actor ?? actorName(state),
    roleId: input.roleId ?? activeRole(state),
    target: input.target,
    action: input.action,
    riskLevel: input.riskLevel,
    createdAt: nowDateTime(),
    dataScope: input.dataScope ?? activeScope(state),
    summary: input.summary,
  };
}

function isRouteVisible(route: Route, role?: RoleDefinition) {
  if (!role) return false;
  if (typeof route === 'string') return role.visibleRoutes.includes(route);
  if (route.name === 'role-detail') return role.visibleRoutes.includes('/enterprise/roles');
  if (route.name === 'role-preview') return role.visibleRoutes.includes('/enterprise/roles');
  return false;
}

function isRolePreviewRoute(route: Route) {
  return typeof route === 'object' && route.name === 'role-preview';
}

function withRoleRoute(state: AppState, roleId: RoleId) {
  const role = state.roles.find((item) => item.id === roleId);
  return isRouteVisible(state.route, role) ? state.route : defaultRoutes[roleId];
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'navigate':
      return { ...state, route: action.route };
    case 'login-demo':
      return { ...state, currentRole: 'enterprise-admin', route: '/app' };
    case 'register':
      return { ...state, merchant: action.merchant, currentRole: 'enterprise-admin', route: '/app' };
    case 'save-agent': {
      const exists = state.agents.some((agent) => agent.id === action.agent.id);
      const agents = exists
        ? state.agents.map((agent) => (agent.id === action.agent.id ? action.agent : agent))
        : [action.agent, ...state.agents];

      return {
        ...state,
        agents,
        route: action.next ?? state.route,
        toasts: [...state.toasts, { id: makeId('toast'), message: '客服已保存', tone: 'success' }],
      };
    }
    case 'delete-agent':
      return {
        ...state,
        agents: state.agents.filter((agent) => agent.id !== action.agentId),
        documents: state.documents.filter((document) => document.agentId !== action.agentId),
        conversations: state.conversations.filter((conversation) => conversation.agentId !== action.agentId),
        toasts: [...state.toasts, { id: makeId('toast'), message: '客服已删除', tone: 'info' }],
      };
    case 'save-document': {
      const agent = state.agents.find((item) => item.id === action.document.agentId);
      const agents = state.agents.map((item) =>
        item.id === action.document.agentId ? { ...item, status: 'available' as const } : item,
      );

      return {
        ...state,
        agents,
        documents: [action.document, ...state.documents],
        notifications: [
          {
            id: makeId('notice'),
            type: 'document',
            title: '文档解析完成',
            body: `${action.document.name} 已绑定到 ${agent?.name ?? '客服'}。`,
            createdAt: nowTime(),
            read: false,
          },
          ...state.notifications,
        ],
        route: action.next ?? state.route,
        toasts: [...state.toasts, { id: makeId('toast'), message: '文档解析成功', tone: 'success' }],
      };
    }
    case 'delete-document':
      return {
        ...state,
        documents: state.documents.filter((document) => document.id !== action.documentId),
        toasts: [...state.toasts, { id: makeId('toast'), message: '文档已删除', tone: 'info' }],
      };
    case 'copy-embed':
      return {
        ...state,
        copiedEmbedFor: action.agentId,
        toasts: [...state.toasts, { id: makeId('toast'), message: '嵌入代码已复制', tone: 'success' }],
      };
    case 'widget-question': {
      const resolved = resolveAnswer(action.question);
      const agent = state.agents.find((item) => item.id === action.agentId);
      const humanPhone = agent?.humanPhone || state.merchant.defaultHumanPhone;
      const fallbackSuffix = resolved.hitStatus === 'miss' && humanPhone ? `\n\n人工客服电话：${humanPhone}` : '';
      const answer = `${resolved.answer}${fallbackSuffix}`;
      const conversation: Conversation = {
        id: makeId('conv'),
        agentId: action.agentId,
        assistantId: state.assistants[0]?.id,
        channelId: state.channels[0]?.id,
        tenantId: state.currentTenantId,
        departmentId: 'dept-service',
        question: action.question,
        answer,
        hitStatus: resolved.hitStatus,
        messages: [
          { id: makeId('msg'), role: 'customer', text: action.question, timestamp: nowTime() },
          { id: makeId('msg'), role: 'assistant', text: answer, timestamp: nowTime() },
        ],
        snippets: resolved.snippets,
        createdAt: nowDateTime(),
        unread: true,
        status: resolved.hitStatus === 'miss' ? 'queued' : 'ai-handling',
      };

      return {
        ...state,
        conversations: [conversation, ...state.conversations],
        notifications: [
          {
            id: makeId('notice'),
            type: resolved.hitStatus === 'miss' ? 'miss' : 'conversation',
            title: resolved.hitStatus === 'miss' ? '出现未命中问题' : '新的客户对话',
            body: action.question,
            createdAt: nowTime(),
            read: false,
          },
          ...state.notifications,
        ],
      };
    }
    case 'set-plan':
      return {
        ...state,
        currentPlan: action.plan,
        toasts: [...state.toasts, { id: makeId('toast'), message: '已模拟开通套餐', tone: 'success' }],
      };
    case 'update-merchant':
      return {
        ...state,
        merchant: { ...state.merchant, ...action.merchant },
        toasts: [...state.toasts, { id: makeId('toast'), message: '设置已保存', tone: 'success' }],
      };
    case 'toast':
      return { ...state, toasts: [...state.toasts, { ...action.toast, id: makeId('toast') }] };
    case 'dismiss-toast':
      return { ...state, toasts: state.toasts.filter((toast) => toast.id !== action.id) };
    case 'mark-notifications-read':
      return { ...state, notifications: state.notifications.map((item) => ({ ...item, read: true })) };
    case 'login-as-role':
      return {
        ...state,
        currentRole: action.roleId,
        previewingRole: undefined,
        returnRoute: undefined,
        currentTenantId: action.tenantId ?? state.currentTenantId,
        route: defaultRoutes[action.roleId],
        toasts: [...state.toasts, { id: makeId('toast'), message: `已进入「${roleName(state, action.roleId)}」`, tone: 'success' }],
      };
    case 'switch-role': {
      const route = withRoleRoute(state, action.roleId);
      return {
        ...state,
        currentRole: action.roleId,
        previewingRole: undefined,
        returnRoute: undefined,
        route,
        toasts: [
          ...state.toasts,
          {
            id: makeId('toast'),
            message: `已切换为「${roleName(state, action.roleId)}」，菜单和数据范围已更新`,
            tone: 'info',
          },
        ],
      };
    }
    case 'enter-role-preview': {
      const targetRole = state.roles.find((role) => role.id === action.roleId);
      const returnRoute = isRolePreviewRoute(action.returnTo)
        ? state.returnRoute ?? defaultRoutes[state.currentRole]
        : action.returnTo;
      return {
        ...state,
        previewingRole: action.roleId,
        returnRoute,
        route: { name: 'role-preview', roleId: action.roleId, returnTo: returnRoute },
        auditLogs: [
          audit(state, {
            target: targetRole?.name ?? action.roleId,
            action: '角色预览',
            riskLevel: 'low',
            summary: `进入「${targetRole?.name ?? action.roleId}」预览模式。`,
          }),
          ...state.auditLogs,
        ],
        toasts: [...state.toasts, { id: makeId('toast'), message: `正在以「${targetRole?.name ?? action.roleId}」预览系统`, tone: 'info' }],
      };
    }
    case 'exit-role-preview':
      return {
        ...state,
        route: state.returnRoute ?? defaultRoutes[state.currentRole],
        previewingRole: undefined,
        returnRoute: undefined,
        toasts: [...state.toasts, { id: makeId('toast'), message: '已退出角色预览', tone: 'info' }],
      };
    case 'save-role': {
      const exists = state.roles.some((role) => role.id === action.role.id);
      const roles = exists ? state.roles.map((role) => (role.id === action.role.id ? action.role : role)) : [action.role, ...state.roles];
      return {
        ...state,
        roles,
        auditLogs: [
          audit(state, {
            target: action.role.name,
            action: '修改角色权限',
            riskLevel: action.role.riskLevel,
            dataScope: action.role.dataScope,
            summary: `保存角色「${action.role.name}」的菜单、操作或数据范围。`,
          }),
          ...state.auditLogs,
        ],
        toasts: [...state.toasts, { id: makeId('toast'), message: '角色已保存并写入审计日志', tone: 'success' }],
      };
    }
    case 'update-permission-state': {
      const row = state.permissionRows.find((item) => item.id === action.rowId);
      return {
        ...state,
        permissionRows: state.permissionRows.map((item) =>
          item.id === action.rowId ? { ...item, states: { ...item.states, [action.roleId]: action.state } } : item,
        ),
        auditLogs: [
          audit(state, {
            target: `${row?.module ?? '权限矩阵'} / ${row?.action ?? action.rowId}`,
            action: action.state === 'department-only' || action.state === 'self-only' ? '修改数据范围' : '修改角色权限',
            riskLevel: row?.riskLevel ?? 'medium',
            summary: `将「${roleName(state, action.roleId)}」在「${row?.action ?? action.rowId}」上的权限调整为 ${action.state}。`,
          }),
          ...state.auditLogs,
        ],
        toasts: [...state.toasts, { id: makeId('toast'), message: '权限状态已更新', tone: 'success' }],
      };
    }
    case 'submit-knowledge': {
      const item = state.knowledge.find((knowledgeItem) => knowledgeItem.id === action.knowledgeId);
      return {
        ...state,
        knowledge: state.knowledge.map((knowledgeItem) =>
          knowledgeItem.id === action.knowledgeId
            ? { ...knowledgeItem, status: 'pending-review', updatedAt: nowDateTime() }
            : knowledgeItem,
        ),
        notifications: [
          {
            id: makeId('notice'),
            type: 'document',
            title: '知识已提交审核',
            body: item?.title ?? action.knowledgeId,
            createdAt: nowTime(),
            read: false,
          },
          ...state.notifications,
        ],
        auditLogs: [
          audit(state, {
            target: item?.title ?? action.knowledgeId,
            action: '提交知识',
            riskLevel: 'low',
            dataScope: item?.visibility,
            summary: `提交知识「${item?.title ?? action.knowledgeId}」进入审核。`,
          }),
          ...state.auditLogs,
        ],
        toasts: [...state.toasts, { id: makeId('toast'), message: '知识已提交', tone: 'success' }],
      };
    }
    case 'review-knowledge': {
      const item = state.knowledge.find((knowledgeItem) => knowledgeItem.id === action.knowledgeId);
      return {
        ...state,
        knowledge: state.knowledge.map((knowledgeItem) =>
          knowledgeItem.id === action.knowledgeId
            ? { ...knowledgeItem, status: action.status, updatedAt: nowDateTime() }
            : knowledgeItem,
        ),
        auditLogs: [
          audit(state, {
            target: item?.title ?? action.knowledgeId,
            action: action.status === 'published' ? '发布知识' : '驳回知识',
            riskLevel: 'medium',
            dataScope: item?.visibility,
            summary: action.reason ?? `知识「${item?.title ?? action.knowledgeId}」审核结果：${action.status}。`,
          }),
          ...state.auditLogs,
        ],
        toasts: [...state.toasts, { id: makeId('toast'), message: action.status === 'published' ? '知识已发布' : '知识已驳回', tone: 'success' }],
      };
    }
    case 'create-miss-task': {
      const miss = state.misses.find((item) => item.id === action.missId);
      return {
        ...state,
        misses: state.misses.map((item) =>
          item.id === action.missId ? { ...item, assignee: action.assignee, status: 'in-progress' } : item,
        ),
        auditLogs: [
          audit(state, {
            target: miss?.question ?? action.missId,
            action: '生成知识补全任务',
            riskLevel: miss?.priority === 'high' ? 'medium' : 'low',
            summary: `将未命中问题转为知识补全任务，负责人 ${action.assignee}。`,
          }),
          ...state.auditLogs,
        ],
        toasts: [...state.toasts, { id: makeId('toast'), message: '已生成知识补全任务', tone: 'success' }],
      };
    }
    case 'assign-conversation': {
      const assignee = state.users.find((user) => user.id === action.userId);
      return {
        ...state,
        conversations: state.conversations.map((conversation) =>
          conversation.id === action.conversationId
            ? { ...conversation, assignedUserId: action.userId, status: 'human-handling' }
            : conversation,
        ),
        auditLogs: [
          audit(state, {
            target: action.conversationId,
            action: '分配会话',
            riskLevel: 'medium',
            summary: `将会话 ${action.conversationId} 分配给 ${assignee?.name ?? action.userId}。`,
          }),
          ...state.auditLogs,
        ],
        toasts: [...state.toasts, { id: makeId('toast'), message: '会话已分配', tone: 'success' }],
      };
    }
    case 'toggle-tenant-status': {
      const tenant = state.tenants.find((item) => item.id === action.tenantId);
      const nextStatus = tenant?.status === 'paused' ? 'active' : 'paused';
      return {
        ...state,
        tenants: state.tenants.map((item) => (item.id === action.tenantId ? { ...item, status: nextStatus } : item)),
        auditLogs: [
          audit(state, {
            target: tenant?.name ?? action.tenantId,
            action: nextStatus === 'paused' ? '停用企业' : '恢复企业',
            riskLevel: 'medium',
            dataScope: 'all-tenants',
            summary: `将企业「${tenant?.name ?? action.tenantId}」状态调整为 ${nextStatus}。`,
          }),
          ...state.auditLogs,
        ],
        toasts: [
          ...state.toasts,
          {
            id: makeId('toast'),
            message: nextStatus === 'paused' ? '已模拟停用企业' : '已模拟恢复企业',
            tone: 'success',
          },
        ],
      };
    }
    case 'view-sensitive-info':
      return {
        ...state,
        auditLogs: [
          audit(state, {
            target: action.target,
            action: '查看完整手机号',
            riskLevel: 'high',
            summary: action.summary ?? `查看敏感信息：${action.target}。`,
          }),
          ...state.auditLogs,
        ],
        toasts: [...state.toasts, { id: makeId('toast'), message: '敏感信息查看已记录审计', tone: 'info' }],
      };
    default:
      return state;
  }
}

const AppStoreContext = createContext<{
  state: AppState;
  dispatch: Dispatch<Action>;
} | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const value = useMemo(() => ({ state, dispatch }), [state]);

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
}

export function useAppStore() {
  const context = useContext(AppStoreContext);

  if (!context) {
    throw new Error('useAppStore must be used inside AppStoreProvider');
  }

  return context;
}

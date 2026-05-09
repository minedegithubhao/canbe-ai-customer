import { createContext, type Dispatch, type ReactNode, useContext, useMemo, useReducer } from 'react';
import {
  cannedAnswers,
  initialAgents,
  initialConversations,
  initialDocuments,
  initialMerchant,
  initialNotifications,
} from './mockData';
import type { Agent, Conversation, KnowledgeDocument, Merchant, NotificationItem, PlanId, Route } from './types';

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
  | { type: 'mark-notifications-read' };

const initialState: AppState = {
  route: '/login',
  merchant: initialMerchant,
  currentPlan: 'pro',
  agents: initialAgents,
  documents: initialDocuments,
  conversations: initialConversations,
  notifications: initialNotifications,
  toasts: [],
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

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'navigate':
      return { ...state, route: action.route };
    case 'login-demo':
      return { ...state, route: '/app' };
    case 'register':
      return { ...state, merchant: action.merchant, route: '/app' };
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
      const fallbackSuffix =
        resolved.hitStatus === 'miss' && humanPhone
          ? `\n\n人工客服电话：${humanPhone}`
          : '';
      const answer = `${resolved.answer}${fallbackSuffix}`;
      const conversation: Conversation = {
        id: makeId('conv'),
        agentId: action.agentId,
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

# 智能客服平台高保真原型 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a React + Vite high-fidelity prototype for the intelligent customer service platform, with full merchant admin flows, mock state linkage, a demo skincare storefront, and an embeddable chat widget simulation.

**Architecture:** Single-page React app with route-level screens and a centralized mock state store. UI is componentized around dashboard shell, forms, tables, status badges, onboarding checklist, chat widget, and demo storefront. All backend, auth, file upload, AI, RAG, billing, and notifications are simulated in-memory.

**Tech Stack:** React, Vite, TypeScript, CSS modules or plain CSS, lucide-react icons, generated/static image assets, browser local state only.

---

## File Structure

Create or modify these files:

- `package.json`: npm scripts and dependencies.
- `index.html`: Vite HTML entry.
- `tsconfig.json`: TypeScript config.
- `vite.config.ts`: Vite config.
- `src/main.tsx`: React entry.
- `src/App.tsx`: route switching and app composition.
- `src/styles.css`: global design system and responsive layout CSS.
- `src/types.ts`: shared types for merchants, agents, documents, conversations, plans, notifications.
- `src/mockData.ts`: initial demo merchant, plans, documents, suggested questions, canned AI responses.
- `src/store.tsx`: React context/reducer for mock state and actions.
- `src/assets.ts`: asset path registry for skincare brand images.
- `src/components/AppShell.tsx`: dashboard shell, sidebar, topbar, avatar menu.
- `src/components/StatusBadge.tsx`: lightweight color status tags.
- `src/components/Toast.tsx`: global toast messages.
- `src/components/Modal.tsx`: simple modal for confirmations and plan contact.
- `src/components/Drawer.tsx`: right-side detail drawer.
- `src/components/EmptyState.tsx`: reusable empty states.
- `src/components/OnboardingChecklist.tsx`: four-step dashboard checklist.
- `src/components/ChatWidget.tsx`: reusable widget for preview and demo store.
- `src/pages/LoginPage.tsx`: login state simulation.
- `src/pages/RegisterPage.tsx`: registration state simulation.
- `src/pages/DashboardPage.tsx`: onboarding/data dashboard.
- `src/pages/AgentsPage.tsx`: agent list and actions.
- `src/pages/AgentFormPage.tsx`: create/edit agent form with preview.
- `src/pages/EmbedPage.tsx`: embed code, copy flow, plugin preview.
- `src/pages/KnowledgePage.tsx`: document list and filters.
- `src/pages/KnowledgeUploadPage.tsx`: drag/drop upload simulation and parse states.
- `src/pages/ConversationsPage.tsx`: conversation list, filters, detail drawer.
- `src/pages/BillingPage.tsx`: current plan, usage, plan comparison, simulated opening.
- `src/pages/SettingsPage.tsx`: merchant profile, default phone, password state.
- `src/pages/DemoStorePage.tsx`: skincare storefront with live widget.
- `src/assets/skincare-hero.png`: generated skincare brand hero image.
- `src/assets/skincare-product-1.png`: generated product image.
- `src/assets/skincare-product-2.png`: generated product image.
- `src/assets/skincare-product-3.png`: generated product image.
- `README.md`: prototype run instructions and scope.

## Task 1: Scaffold React + Vite App

**Files:**
- Create: `package.json`
- Create: `index.html`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/styles.css`

- [ ] **Step 1: Create npm package metadata**

Create `package.json` with:

```json
{
  "name": "ai-customer-service-prototype",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite --host 127.0.0.1",
    "build": "tsc && vite build",
    "preview": "vite preview --host 127.0.0.1",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "@vitejs/plugin-react": "latest",
    "vite": "latest",
    "typescript": "latest",
    "react": "latest",
    "react-dom": "latest",
    "lucide-react": "latest"
  },
  "devDependencies": {}
}
```

- [ ] **Step 2: Create Vite entry files**

Create `index.html`:

```html
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>智能客服平台原型</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

Create `tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["DOM", "DOM.Iterable", "ES2020"],
    "allowJs": false,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "module": "ESNext",
    "moduleResolution": "Node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx"
  },
  "include": ["src"],
  "references": []
}
```

Create `vite.config.ts`:

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
});
```

- [ ] **Step 3: Create minimal React entry**

Create `src/main.tsx`:

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

Create `src/App.tsx`:

```tsx
export default function App() {
  return (
    <main className="boot-screen">
      <h1>智能客服平台</h1>
      <p>高保真原型初始化完成。</p>
    </main>
  );
}
```

Create `src/styles.css`:

```css
:root {
  font-family: Inter, "PingFang SC", "Microsoft YaHei", system-ui, sans-serif;
  color: #172033;
  background: #f5f7fb;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-width: 320px;
  min-height: 100vh;
}

button,
input,
textarea,
select {
  font: inherit;
}

.boot-screen {
  min-height: 100vh;
  display: grid;
  place-items: center;
  align-content: center;
  gap: 8px;
}
```

- [ ] **Step 4: Install dependencies and verify scaffold**

Run:

```bash
npm install
npm run typecheck
npm run build
```

Expected:

```text
typecheck passes
vite build completes without TypeScript errors
```

## Task 2: Define Types, Mock Data, Assets, and Store

**Files:**
- Create: `src/types.ts`
- Create: `src/mockData.ts`
- Create: `src/store.tsx`
- Create: `src/assets.ts`

- [ ] **Step 1: Define shared types**

Create `src/types.ts`:

```ts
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
```

- [ ] **Step 2: Create asset registry**

Create `src/assets.ts`:

```ts
import hero from './assets/skincare-hero.png';
import product1 from './assets/skincare-product-1.png';
import product2 from './assets/skincare-product-2.png';
import product3 from './assets/skincare-product-3.png';

export const assets = {
  hero,
  product1,
  product2,
  product3,
};
```

- [ ] **Step 3: Create mock data**

Create `src/mockData.ts` with deterministic demo content:

```ts
import type { Agent, Conversation, KnowledgeDocument, Merchant, NotificationItem, Plan } from './types';

export const initialMerchant: Merchant = {
  name: '星颜植萃护肤',
  contact: '林悦',
  phone: '138 0000 8821',
  email: 'hello@xingyan.example',
  defaultHumanPhone: '400-881-2036',
};

export const plans: Plan[] = [
  {
    id: 'basic',
    name: '基础版',
    price: '¥199/月',
    agents: '1 个客服',
    conversations: '1,000 次/月对话',
    knowledge: '100 个知识片段',
    features: ['网页插件', '基础聊天记录', '邮件支持'],
  },
  {
    id: 'pro',
    name: '专业版',
    price: '¥599/月',
    agents: '3 个客服',
    conversations: '10,000 次/月对话',
    knowledge: '1,000 个知识片段',
    features: ['完整聊天记录', '未命中问题', '插件外观配置', '优先支持'],
  },
  {
    id: 'enterprise',
    name: '企业版',
    price: '联系开通',
    agents: '客服数量自定义',
    conversations: '更高月对话额度',
    knowledge: '更高知识库容量',
    features: ['定制支持', '专属服务', '安全评估', '方案共创'],
  },
];

export const initialAgents: Agent[] = [
  {
    id: 'agent-skincare',
    name: '星颜护肤顾问',
    avatar: '🌿',
    themeColor: '#f08080',
    welcome: '你好，我是星颜护肤顾问。可以帮你查询产品、使用方法和售后政策。',
    fallback: '这个问题我还不确定，可以联系人工客服继续处理。',
    status: 'available',
    createdAt: '2026-05-09 10:20',
  },
];

export const initialDocuments: KnowledgeDocument[] = [
  {
    id: 'doc-product',
    name: '星颜舒缓精华产品说明.md',
    agentId: 'agent-skincare',
    size: '248 KB',
    format: 'MD',
    status: 'ready',
    chunks: 42,
    uploadedAt: '2026-05-09 10:25',
  },
  {
    id: 'doc-after-sales',
    name: '订单售后与退换货政策.pdf',
    agentId: 'agent-skincare',
    size: '1.8 MB',
    format: 'PDF',
    status: 'ready',
    chunks: 36,
    uploadedAt: '2026-05-09 10:28',
  },
];

export const suggestedQuestions = ['敏感肌可以用吗？', '多久可以发货？', '开封后还能退货吗？'];

export const cannedAnswers = [
  {
    keywords: ['敏感', '过敏', '肤质'],
    hitStatus: 'hit' as const,
    answer: '星颜舒缓精华主打低刺激配方，敏感肌建议先在耳后或手腕做 24 小时测试。若正在过敏期，建议暂停使用并咨询医生。',
    snippets: [
      { title: '舒缓精华使用说明', score: 0.94, summary: '敏感肌使用前建议局部测试，避开破损和强刺激护理后使用。' },
    ],
  },
  {
    keywords: ['发货', '物流', '多久'],
    hitStatus: 'hit' as const,
    answer: '工作日 16:00 前付款通常当天发货，偏远地区预计 3-5 天送达。大促期间可能延迟 24 小时。',
    snippets: [
      { title: '订单发货政策', score: 0.91, summary: '工作日截单时间、常规配送时效和大促延迟说明。' },
    ],
  },
  {
    keywords: ['退货', '退款', '换货', '开封'],
    hitStatus: 'hit' as const,
    answer: '未开封商品支持 7 天无理由退货。已开封商品如存在质量问题，可联系客服核验后处理退换货。',
    snippets: [
      { title: '退换货政策', score: 0.89, summary: '未开封支持 7 天无理由，开封后质量问题需人工核验。' },
    ],
  },
];

export const initialConversations: Conversation[] = [
  {
    id: 'conv-001',
    agentId: 'agent-skincare',
    question: '敏感肌可以用舒缓精华吗？',
    answer: cannedAnswers[0].answer,
    hitStatus: 'hit',
    messages: [
      { id: 'm1', role: 'customer', text: '敏感肌可以用舒缓精华吗？', timestamp: '10:41' },
      { id: 'm2', role: 'assistant', text: cannedAnswers[0].answer, timestamp: '10:41' },
    ],
    snippets: cannedAnswers[0].snippets,
    createdAt: '2026-05-09 10:41',
  },
];

export const initialNotifications: NotificationItem[] = [
  {
    id: 'notice-001',
    type: 'document',
    title: '文档解析完成',
    body: '订单售后与退换货政策.pdf 已生成 36 个知识片段。',
    createdAt: '10:28',
    read: false,
  },
];
```

- [ ] **Step 4: Create reducer store**

Create `src/store.tsx` with context state, actions for navigation, auth, agents, documents, conversations, plans, settings, notifications, and toasts.

```tsx
import { createContext, ReactNode, useContext, useMemo, useReducer } from 'react';
import {
  cannedAnswers,
  initialAgents,
  initialConversations,
  initialDocuments,
  initialMerchant,
  initialNotifications,
  plans,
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
  | { type: 'save-document'; document: KnowledgeDocument; next?: Route }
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
      const agents = exists ? state.agents.map((agent) => (agent.id === action.agent.id ? action.agent : agent)) : [action.agent, ...state.agents];
      return {
        ...state,
        agents,
        route: action.next ?? state.route,
        toasts: [...state.toasts, { id: makeId('toast'), message: '客服已保存', tone: 'success' }],
      };
    }
    case 'save-document': {
      const agent = state.agents.find((item) => item.id === action.document.agentId);
      const agents = state.agents.map((item) => (item.id === action.document.agentId ? { ...item, status: 'available' as const } : item));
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
    case 'copy-embed':
      return {
        ...state,
        copiedEmbedFor: action.agentId,
        toasts: [...state.toasts, { id: makeId('toast'), message: '嵌入代码已复制', tone: 'success' }],
      };
    case 'widget-question': {
      const resolved = resolveAnswer(action.question);
      const conversation: Conversation = {
        id: makeId('conv'),
        agentId: action.agentId,
        question: action.question,
        answer: resolved.answer,
        hitStatus: resolved.hitStatus,
        messages: [
          { id: makeId('msg'), role: 'customer', text: action.question, timestamp: nowTime() },
          { id: makeId('msg'), role: 'assistant', text: resolved.answer, timestamp: nowTime() },
        ],
        snippets: resolved.snippets,
        createdAt: `2026-05-09 ${nowTime()}`,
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
  dispatch: React.Dispatch<Action>;
} | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>;
}

export function useAppStore() {
  const context = useContext(AppStoreContext);
  if (!context) throw new Error('useAppStore must be used inside AppStoreProvider');
  return context;
}
```

## Task 3: Build Design System and Shared Components

**Files:**
- Modify: `src/styles.css`
- Create: `src/components/AppShell.tsx`
- Create: `src/components/StatusBadge.tsx`
- Create: `src/components/Toast.tsx`
- Create: `src/components/Modal.tsx`
- Create: `src/components/Drawer.tsx`
- Create: `src/components/EmptyState.tsx`
- Create: `src/components/OnboardingChecklist.tsx`

- [ ] **Step 1: Expand global CSS**

Replace `src/styles.css` with Quiet Ops tokens and reusable classes: app layout, sidebar, topbar, cards, tables, forms, buttons, badges, drawer, modal, toast, widget, demo store, responsive rules.

- [ ] **Step 2: Implement AppShell**

Create `src/components/AppShell.tsx` with sidebar nav, topbar merchant name, current plan, notifications, avatar menu with settings/logout, and outlet children.

- [ ] **Step 3: Implement shared primitives**

Create `StatusBadge`, `Toast`, `Modal`, `Drawer`, `EmptyState`, and `OnboardingChecklist` with props and no page-specific business logic.

- [ ] **Step 4: Wire components into App**

Modify `src/App.tsx` to wrap everything in `AppStoreProvider`, render current route, and display global toasts.

- [ ] **Step 5: Verify**

Run:

```bash
npm run typecheck
npm run build
```

Expected: no TypeScript or build errors.

## Task 4: Build Auth, Dashboard, Agent, and Knowledge Flows

**Files:**
- Create: `src/pages/LoginPage.tsx`
- Create: `src/pages/RegisterPage.tsx`
- Create: `src/pages/DashboardPage.tsx`
- Create: `src/pages/AgentsPage.tsx`
- Create: `src/pages/AgentFormPage.tsx`
- Create: `src/pages/KnowledgePage.tsx`
- Create: `src/pages/KnowledgeUploadPage.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Implement login and registration**

Create forms with required validation, failed-login state, password confirmation validation, and “使用示例账号进入”.

- [ ] **Step 2: Implement dashboard**

Render onboarding checklist before completion, metric cards, recent conversations, plan usage, and quick actions. Checklist steps navigate to agent creation, knowledge upload, embed preview, and embed page.

- [ ] **Step 3: Implement agent list and form**

List agents with filters, status badges, actions. Create/edit form validates name and welcome, provides avatar/defaults/theme swatches, live widget preview, and saves to store.

- [ ] **Step 4: Implement knowledge list and upload**

List documents with filters and status badges. Upload page supports drag/drop and file picker, displays filename/size/format/progress, simulates upload/parsing/success/failure and unsupported/oversize errors.

- [ ] **Step 5: Verify**

Run:

```bash
npm run typecheck
npm run build
```

Expected: no TypeScript or build errors.

Manual path:

```text
注册 -> 工作台 -> 创建客服 -> 上传知识库 -> 解析成功 -> 嵌入页
```

## Task 5: Build Embed Page, Demo Store, Widget, Conversations, Billing, and Settings

**Files:**
- Create: `src/components/ChatWidget.tsx`
- Create: `src/pages/EmbedPage.tsx`
- Create: `src/pages/DemoStorePage.tsx`
- Create: `src/pages/ConversationsPage.tsx`
- Create: `src/pages/BillingPage.tsx`
- Create: `src/pages/SettingsPage.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Implement reusable ChatWidget**

Support launcher/open state, welcome message, suggested questions, keyword-matched answers, typing state, hit/miss visual treatment, related question suggestions, and dispatching `widget-question` after AI response.

- [ ] **Step 2: Implement embed page**

Show script block, copy button, toast, emphasized “打开示例网站” button after copy, and live widget preview.

- [ ] **Step 3: Implement demo store**

Use generated skincare assets, product sections, warm natural visual style, and bottom-right chat widget.

- [ ] **Step 4: Implement conversations**

Filters, table, unread/miss indicators, detail drawer, full messages, folded snippets with title/score/summary.

- [ ] **Step 5: Implement billing**

Current plan and usage area, plan comparison cards, contact modal, and “模拟开通此套餐” action.

- [ ] **Step 6: Implement settings**

Merchant profile, default phone, password form, save states, and topbar merchant name update.

- [ ] **Step 7: Verify**

Run:

```bash
npm run typecheck
npm run build
```

Expected: no TypeScript or build errors.

Manual path:

```text
复制代码 -> 打开示例网站 -> 插件聊天 -> 回后台聊天记录 -> 查看详情抽屉
```

## Task 6: Generate/Prepare Skincare Assets and Polish High-Fidelity UI

**Files:**
- Create or replace: `src/assets/skincare-hero.png`
- Create or replace: `src/assets/skincare-product-1.png`
- Create or replace: `src/assets/skincare-product-2.png`
- Create or replace: `src/assets/skincare-product-3.png`
- Modify: `src/styles.css`
- Modify: page/component files as needed for final polish.

- [ ] **Step 1: Generate unified skincare images**

Create four warm natural skincare images:

```text
1. Hero image: soft natural skincare brand scene, botanical ingredients, warm light, cream and pale green background, no text.
2. Product 1: serum bottle, botanical elements, soft pink and cream palette, no text.
3. Product 2: moisturizer jar, gentle natural skincare styling, pale green accents, no text.
4. Product 3: cleanser tube, warm minimal product photography, no text.
```

- [ ] **Step 2: Save images**

Save as:

```text
src/assets/skincare-hero.png
src/assets/skincare-product-1.png
src/assets/skincare-product-2.png
src/assets/skincare-product-3.png
```

- [ ] **Step 3: Polish UI**

Check all pages against Visual Direction:

- Quiet Ops backend.
- Clean blue primary actions.
- Medium density.
- Lightweight colored status labels.
- Linear icons.
- Warm merchant theme only in widget/demo store.
- No nested cards.
- No oversized hero typography inside admin pages.
- No one-note beige/purple palette.

- [ ] **Step 4: Verify responsive states**

Manually inspect desktop and mobile widths:

```text
Desktop: 1440px wide
Tablet/mobile: 390px wide
```

Expected:

- Admin shell remains readable.
- Tables do not overlap.
- Widget fits mobile.
- Demo store hero and widget do not occlude important content.

## Task 7: Browser QA and Final Handoff

**Files:**
- Modify: any files needed to fix QA findings.
- Modify: `README.md`

- [ ] **Step 1: Write README**

Create `README.md` with:

```markdown
# 智能客服平台高保真原型

## Scope

This is a React + Vite front-end prototype. It uses mock data and in-memory state only.

Not included: real backend, real auth, real database, real AI/RAG, real payment, deployment.

## Run

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Demo Path

1. Use demo login or register.
2. Complete dashboard checklist.
3. Create an agent.
4. Upload a knowledge document.
5. Copy embed code.
6. Open demo store.
7. Chat with the widget.
8. Return to conversations and inspect the synced record.
```

- [ ] **Step 2: Run automated checks**

Run:

```bash
npm run typecheck
npm run build
```

Expected: both pass.

- [ ] **Step 3: Start dev server**

Run:

```bash
npm run dev
```

Expected: Vite local URL is available.

- [ ] **Step 4: Browser QA**

Use browser to verify:

- Demo login works.
- Register writes merchant name to topbar.
- Dashboard checklist navigates correctly.
- Agent creation saves and redirects.
- Knowledge upload states work.
- Embed copy shows toast and demo-store CTA.
- Demo store widget answers suggested questions.
- Widget conversation syncs to backend conversations.
- Conversation drawer shows messages and folded snippets.
- Billing simulation updates current plan.
- Settings update merchant name/default phone.

- [ ] **Step 5: Fix QA issues and rerun checks**

For each issue found:

```text
Fix the smallest relevant component or CSS rule.
Rerun npm run typecheck.
Rerun npm run build.
Recheck the affected browser path.
```

## Self-Review Checklist

Spec coverage:

- Project intent: covered by React/Vite prototype scaffold and README.
- Product scope: covered by pages and mock state tasks.
- User flow: covered by dashboard, agent, upload, embed, demo store, conversations.
- Information architecture: covered by AppShell and route pages.
- Low-fi wireframes: covered by page tasks.
- Interaction spec: covered by store actions and page tasks.
- Visual direction: covered by CSS, shared components, asset generation, polish.

No placeholders:

- The plan does not use TBD/TODO.
- Each task names exact files and verification commands.

Implementation risk:

- This is a broad prototype. Keep components focused and avoid adding real backend concerns.

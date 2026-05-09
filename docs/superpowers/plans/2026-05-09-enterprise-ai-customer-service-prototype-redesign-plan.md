# Enterprise AI Customer Service Prototype Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convert the current lightweight merchant AI customer-service prototype into a high-fidelity enterprise management prototype centered on role/permission governance and AI knowledge governance.

**Architecture:** Keep the existing React + Vite single-page prototype, but replace the merchant-centric mock domain with an enterprise mock domain: tenants, departments, users, roles, permissions, knowledge governance, AI assistants, conversations, channels, audit logs, and role-aware routes. The app remains frontend-only with in-memory state; all auth, RBAC, RAG, file parsing, approval, audit, and channel behavior is simulated.

**Tech Stack:** React 19, Vite 8, TypeScript, plain CSS, lucide-react, local mock state, existing image assets.

---

## Reference Specs

Read these before implementing:

- `docs/superpowers/specs/2026-05-09-enterprise-ai-customer-service-redesign.md`
- `docs/superpowers/specs/2026-05-09-enterprise-ai-customer-service-wireframes.md`
- `docs/superpowers/specs/2026-05-09-enterprise-ai-customer-service-interaction-spec.md`

The old prototype files remain useful for component patterns, but the product model changes from “merchant self-service setup” to “enterprise role and knowledge governance.”

## File Structure

Create or modify these files:

- `src/types.ts`: replace lightweight merchant types with enterprise domain types and routes.
- `src/mockData.ts`: replace current merchant data with tenants, departments, users, roles, permissions, knowledge, assistants, conversations, channels, audit logs, todos, metrics.
- `src/store.tsx`: add role switching, permission-aware navigation, audit log writes, knowledge workflow, miss-to-task workflow, channel preview, conversation assignment.
- `src/App.tsx`: route enterprise pages and keep login/forgot fallback.
- `src/components/EnterpriseShell.tsx`: new role-aware shell with topbar, role switcher, data-scope hint, todo menu, dynamic sidebar.
- `src/components/PermissionBadge.tsx`: permission state labels such as allow, deny, approval, masked.
- `src/components/RiskBadge.tsx`: low/medium/high risk labels.
- `src/components/MetricCard.tsx`: reusable enterprise metric card.
- `src/components/DataScopeNotice.tsx`: visible current data-range notice.
- `src/components/RolePreviewBanner.tsx`: preview-mode banner and exit action.
- `src/components/EnterpriseTable.tsx`: table wrapper with stable overflow behavior.
- `src/pages/RoleLoginPage.tsx`: four role entry cards.
- `src/pages/PlatformOverviewPage.tsx`: platform super admin dashboard.
- `src/pages/TenantsPage.tsx`: tenant list and open/disable simulation.
- `src/pages/EnterpriseOverviewPage.tsx`: enterprise admin dashboard with implementation checklist.
- `src/pages/OrganizationPermissionsPage.tsx`: department tree and governance overview.
- `src/pages/UsersPage.tsx`: user list, departments, role bindings.
- `src/pages/RolesPage.tsx`: role list, risk level, preview actions.
- `src/pages/RoleDetailPage.tsx`: role details with tabs for menu/action/data/member/preview/change log.
- `src/pages/PermissionMatrixPage.tsx`: role x module x action matrix with risk panel.
- `src/pages/AiCapabilityOverviewPage.tsx`: AI governance overview.
- `src/pages/KnowledgeBuildPage.tsx`: knowledge build/document list and submit-to-review simulation.
- `src/pages/KnowledgeReviewPage.tsx`: department supervisor review and publish workflow.
- `src/pages/MissOptimizationPage.tsx`: miss questions and knowledge completion tasks.
- `src/pages/AssistantConfigPage.tsx`: assistants, knowledge bindings, prompt, fallback, channel binding.
- `src/pages/EffectEvaluationPage.tsx`: diagnostic metrics with drilldown actions.
- `src/pages/ConversationsPage.tsx`: replace current page with role-aware conversation center.
- `src/pages/HandoffQueuePage.tsx`: handoff queue and assignment simulation.
- `src/pages/ChannelConfigPage.tsx`: abstract channels and client-side preview.
- `src/pages/AuditLogsPage.tsx`: audit log filters and details.
- `src/pages/SystemSettingsPage.tsx`: enterprise information, security, notifications, integrations.
- `src/pages/ReportsPage.tsx`: enterprise admin data analysis page.
- `src/styles.css`: adapt current design system to enterprise SaaS, role-aware shell, matrices, tabs, dashboards, responsive tables.
- `README.md`: update scope and demo path.

Pages from the old merchant flow that are replaced:

- `src/pages/LoginPage.tsx` becomes unused after `RoleLoginPage.tsx` is wired.
- `src/pages/RegisterPage.tsx`, `AgentFormPage.tsx`, `AgentsPage.tsx`, `KnowledgePage.tsx`, `KnowledgeUploadPage.tsx`, `EmbedPage.tsx`, `DemoStorePage.tsx`, `BillingPage.tsx`, `SettingsPage.tsx` can remain temporarily during migration but must not be reachable from the final enterprise sidebar unless deliberately reused.

## Task 1: Enterprise Domain Model and Mock Data

**Files:**
- Modify: `src/types.ts`
- Modify: `src/mockData.ts`
- Modify: `src/store.tsx`

- [ ] **Step 1: Define enterprise route and permission types**

Replace the old `Route` union in `src/types.ts` with enterprise routes:

```ts
export type RoleId = 'platform-admin' | 'enterprise-admin' | 'department-lead' | 'agent';
export type RiskLevel = 'low' | 'medium' | 'high';
export type PermissionState = 'allow' | 'deny' | 'approval' | 'department-only' | 'self-only' | 'masked' | 'full';
export type DataScope = 'all-tenants' | 'tenant' | 'department-tree' | 'department' | 'self' | 'custom';

export type Route =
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
  | '/agent/feedback'
  | { name: 'role-detail'; roleId: RoleId }
  | { name: 'role-preview'; roleId: RoleId; returnTo: Route };
```

- [ ] **Step 2: Add enterprise entities**

Add these interfaces to `src/types.ts`:

```ts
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
```

- [ ] **Step 3: Replace mock data**

In `src/mockData.ts`, export arrays matching the new types:

```ts
export const tenants: Tenant[] = [
  { id: 'tenant-skin', name: '星颜植萃', status: 'active', plan: 'enterprise', adminName: '林晚', conversationsUsed: 8420, knowledgeUsedMb: 1260, openedAt: '2026-04-18' },
  { id: 'tenant-home', name: '青木家居', status: 'trial', plan: 'pro', adminName: '周启', conversationsUsed: 2180, knowledgeUsedMb: 430, openedAt: '2026-05-02' },
  { id: 'tenant-med', name: '澄明健康', status: 'paused', plan: 'enterprise', adminName: '许然', conversationsUsed: 12640, knowledgeUsedMb: 2110, openedAt: '2026-03-28' },
];
```

Create at least:

- 5 departments.
- 8 users across the departments.
- 4 role definitions.
- 12 permission matrix rows with risk examples.
- 8 audit logs.
- 8 knowledge items across statuses.
- 6 miss questions.
- 4 AI assistants.
- 5 channels.
- 8 conversations adapted to the new role/data-scope model.

- [ ] **Step 4: Update store state and actions**

In `src/store.tsx`, replace `AppState` with enterprise state:

```ts
interface AppState {
  route: Route;
  currentRole: RoleId;
  previewingRole?: RoleId;
  returnRoute?: Route;
  currentTenantId: string;
  toasts: Toast[];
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
  conversations: Conversation[];
}
```

Add actions:

```ts
type Action =
  | { type: 'navigate'; route: Route }
  | { type: 'login-as-role'; roleId: RoleId }
  | { type: 'switch-role'; roleId: RoleId }
  | { type: 'enter-role-preview'; roleId: RoleId; returnTo: Route }
  | { type: 'exit-role-preview' }
  | { type: 'save-role'; role: RoleDefinition }
  | { type: 'update-permission-state'; rowId: string; roleId: RoleId; state: PermissionState }
  | { type: 'submit-knowledge'; knowledgeId: string }
  | { type: 'review-knowledge'; knowledgeId: string; status: 'published' | 'rejected'; reason?: string }
  | { type: 'create-miss-task'; missId: string; assignee: string }
  | { type: 'assign-conversation'; conversationId: string; userId: string }
  | { type: 'view-sensitive-info'; target: string }
  | { type: 'toast'; toast: Omit<Toast, 'id'> }
  | { type: 'dismiss-toast'; id: string };
```

- [ ] **Step 5: Verify enterprise state compiles**

Run:

```bash
npm run typecheck
```

Expected: TypeScript passes after updating all imports in touched files, or known old pages fail because they still use removed fields. If old pages fail, temporarily keep backwards-compatible fields or postpone route removal to Task 3.

## Task 2: Role-Aware Shell and Entry Flow

**Files:**
- Create: `src/components/EnterpriseShell.tsx`
- Create: `src/components/DataScopeNotice.tsx`
- Create: `src/components/RolePreviewBanner.tsx`
- Create: `src/pages/RoleLoginPage.tsx`
- Modify: `src/App.tsx`
- Modify: `src/styles.css`

- [ ] **Step 1: Implement role login page**

Create `RoleLoginPage.tsx` with four role cards. Each card dispatches:

```ts
dispatch({ type: 'login-as-role', roleId: 'enterprise-admin' });
```

Routes after click:

```text
platform-admin -> /platform
enterprise-admin -> /enterprise
department-lead -> /department
agent -> /agent
```

- [ ] **Step 2: Implement EnterpriseShell**

`EnterpriseShell` must render:

- Brand: `智能客服管理系统`.
- Current tenant.
- Role switcher.
- Data scope notice.
- Todo button.
- Dynamic sidebar.
- Account menu.
- Preview banner when `state.previewingRole` is set.

Create a route config in the component:

```ts
const navByRole: Record<RoleId, Array<{ label: string; route: Route; icon: typeof LayoutDashboard }>> = {
  'platform-admin': [
    { label: '平台总览', route: '/platform', icon: LayoutDashboard },
    { label: '企业/租户', route: '/platform/tenants', icon: Building2 },
    { label: '套餐与用量', route: '/platform/plans', icon: CreditCard },
    { label: '平台配置', route: '/platform/config', icon: Settings },
    { label: '系统日志', route: '/platform/logs', icon: ScrollText },
  ],
  'enterprise-admin': [
    { label: '企业总览', route: '/enterprise', icon: LayoutDashboard },
    { label: '组织与权限', route: '/enterprise/org', icon: ShieldCheck },
    { label: 'AI 能力中心', route: '/enterprise/ai', icon: Bot },
    { label: '客服运营', route: '/enterprise/conversations', icon: MessageSquareText },
    { label: '渠道配置', route: '/enterprise/channels', icon: Plug },
    { label: '数据分析', route: '/enterprise/reports', icon: BarChart3 },
    { label: '套餐与用量', route: '/platform/plans', icon: CreditCard },
    { label: '审计日志', route: '/enterprise/audit', icon: ScrollText },
    { label: '系统设置', route: '/enterprise/settings', icon: Settings },
  ],
  'department-lead': [
    { label: '部门工作台', route: '/department', icon: LayoutDashboard },
    { label: '团队会话', route: '/department/conversations', icon: MessageSquareText },
    { label: '接管队列', route: '/department/handoff', icon: Headphones },
    { label: '知识审核', route: '/department/review', icon: FileCheck2 },
    { label: '未命中优化', route: '/department/misses', icon: AlertTriangle },
    { label: '客服负载', route: '/department/load', icon: Activity },
  ],
  agent: [
    { label: '我的工作台', route: '/agent', icon: LayoutDashboard },
    { label: '我的会话', route: '/agent/conversations', icon: MessageSquareText },
    { label: '知识查询', route: '/agent/knowledge', icon: Search },
    { label: '我的反馈', route: '/agent/feedback', icon: MessageCirclePlus },
  ],
};
```

- [ ] **Step 3: Wire routes in App**

Update `App.tsx`:

- `/login` renders `RoleLoginPage`.
- Enterprise routes render inside `EnterpriseShell`.
- Unknown routes redirect to current role default route by dispatching navigate.

- [ ] **Step 4: Verify role switching**

Run:

```bash
npm run typecheck
npm run build
```

Manual check:

```text
Open /login
Click each role
Confirm sidebar changes
Use top role switcher
Confirm route and data-scope notice update
```

## Task 3: Shared Enterprise UI Components and CSS

**Files:**
- Create: `src/components/PermissionBadge.tsx`
- Create: `src/components/RiskBadge.tsx`
- Create: `src/components/MetricCard.tsx`
- Create: `src/components/EnterpriseTable.tsx`
- Modify: `src/styles.css`

- [ ] **Step 1: Add permission and risk badges**

`PermissionBadge` maps states:

```text
allow -> 允许
deny -> 禁止
approval -> 需审批
department-only -> 仅本部门
self-only -> 仅本人
masked -> 脱敏可见
full -> 完整可见
```

`RiskBadge` maps:

```text
high -> 高风险
medium -> 中风险
low -> 低风险
```

- [ ] **Step 2: Add reusable metric card and table wrapper**

`MetricCard` accepts:

```ts
interface MetricCardProps {
  label: string;
  value: string;
  hint?: string;
  tone?: 'info' | 'success' | 'warning' | 'danger';
  onClick?: () => void;
}
```

`EnterpriseTable` wraps overflow and provides consistent `data-table` styling.

- [ ] **Step 3: Update CSS**

Add CSS for:

- `.enterprise-shell`
- `.role-switcher`
- `.scope-notice`
- `.preview-banner`
- `.permission-grid`
- `.matrix-table`
- `.risk-panel`
- `.tab-bar`
- `.split-detail`
- `.todo-popover`
- Mobile stacking at `960px` and `640px`.

- [ ] **Step 4: Verify CSS does not regress old components**

Run:

```bash
npm run typecheck
npm run build
```

Expected: both pass.

## Task 4: Platform Super Admin Pages

**Files:**
- Create: `src/pages/PlatformOverviewPage.tsx`
- Create: `src/pages/TenantsPage.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Implement PlatformOverviewPage**

Show:

- Total tenants.
- Active tenants.
- Total conversations.
- Total knowledge capacity.
- Platform alerts.
- Recent system logs.

Metric clicks:

```text
Tenants -> /platform/tenants
Logs -> /platform/logs or /enterprise/audit if shared AuditLogsPage is already done
```

- [ ] **Step 2: Implement TenantsPage**

Show tenant table:

- Name.
- Status.
- Plan.
- Admin.
- Conversations used.
- Knowledge used.
- Opened date.

Actions:

- Open tenant detail drawer with plan/use summary.
- Toggle active/paused simulation through toast and audit log.

- [ ] **Step 3: Wire routes**

Add:

```text
/platform
/platform/tenants
```

Use simple empty-state pages for `/platform/plans`, `/platform/config`, `/platform/logs` until Task 10 if needed.

- [ ] **Step 4: Verify platform role**

Manual check:

```text
Login as platform admin
Sidebar shows only platform routes
Tenant table appears
Enterprise-only menus are absent
```

Run:

```bash
npm run typecheck
npm run build
```

## Task 5: Enterprise Overview and Organization Permissions

**Files:**
- Create: `src/pages/EnterpriseOverviewPage.tsx`
- Create: `src/pages/OrganizationPermissionsPage.tsx`
- Create: `src/pages/UsersPage.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1: Implement EnterpriseOverviewPage**

Show implementation checklist:

- 创建企业组织架构
- 导入用户
- 配置角色与权限
- 配置数据范围
- 上传并发布知识库
- 配置 AI 助手
- 绑定渠道
- 完成安全策略
- 完成试运行

Show cards:

- 权限风险数量.
- 待审核知识.
- 未命中问题.
- AI 命中率.
- 知识健康度.
- 人工接管率.

Cards navigate to the routes defined in the interaction spec.

- [ ] **Step 2: Implement OrganizationPermissionsPage**

Layout:

- Left department tree.
- Right overview cards.
- Secondary nav: organization, users, roles, matrix, data scope, security.
- Recent permission changes.
- Risk summary.

Department click updates selected department in local page state and filters right-side summaries.

- [ ] **Step 3: Implement UsersPage**

Table:

- Name.
- Department.
- Roles.
- Status.
- Data scope.
- Last login.

Role badges should click into role detail when possible.

- [ ] **Step 4: Verify enterprise admin scope**

Manual check:

```text
Login as enterprise admin
Open enterprise overview
Open organization permissions
Select department
Open users
Confirm data appears enterprise-wide
```

Run:

```bash
npm run typecheck
npm run build
```

## Task 6: Role Management, Role Detail, Permission Matrix, Role Preview

**Files:**
- Create: `src/pages/RolesPage.tsx`
- Create: `src/pages/RoleDetailPage.tsx`
- Create: `src/pages/PermissionMatrixPage.tsx`
- Modify: `src/App.tsx`
- Modify: `src/store.tsx`

- [ ] **Step 1: Implement RolesPage**

Table:

- Role name.
- Role type.
- Bound users.
- Data scope.
- Risk level.
- Last modified summary.

Actions:

- Open role detail.
- Preview role.
- Copy role simulation.
- Disable role simulation for non-system role.

- [ ] **Step 2: Implement RoleDetailPage**

Tabs:

- 基础信息
- 菜单权限
- 操作权限
- 数据权限
- 成员绑定
- 角色预览
- 变更记录

Each tab can use mock controls; it must show enough detail to prove the interaction spec:

- Menu tree with checked/unchecked/partial examples.
- Action permission matrix for at least 6 actions.
- Data scope controls for at least 4 data objects.
- Member list.
- Preview panel.
- Change log list.

Buttons:

- Save draft -> toast.
- Submit change -> audit log entry and toast.
- Enter preview -> dispatch `enter-role-preview`.

- [ ] **Step 3: Implement PermissionMatrixPage**

Show:

- Filter toolbar.
- Matrix table from `state.permissionRows`.
- Permission badges.
- Risk panel.

Click matrix cell:

- Selects row and role.
- Shows details in side panel.
- Button navigates to role detail.

- [ ] **Step 4: Implement role preview**

When `previewingRole` is active:

- `EnterpriseShell` uses preview role for nav.
- Top banner shows preview mode.
- Exit restores `returnRoute`.
- Audit log is written when entering preview.

- [ ] **Step 5: Verify permission core**

Manual check:

```text
Enterprise admin -> roles
Open department lead role
Switch tabs
Enter role preview
Confirm sidebar changes to department lead
Exit preview
Open permission matrix
Select high-risk item
Navigate to role detail
```

Run:

```bash
npm run typecheck
npm run build
```

## Task 7: AI Capability Center and Knowledge Governance

**Files:**
- Create: `src/pages/AiCapabilityOverviewPage.tsx`
- Create: `src/pages/KnowledgeBuildPage.tsx`
- Create: `src/pages/KnowledgeReviewPage.tsx`
- Create: `src/pages/MissOptimizationPage.tsx`
- Create: `src/pages/AssistantConfigPage.tsx`
- Create: `src/pages/EffectEvaluationPage.tsx`
- Modify: `src/App.tsx`
- Modify: `src/store.tsx`

- [ ] **Step 1: Implement AI capability overview**

Show:

- Knowledge count.
- Pending reviews.
- Miss questions.
- Hit rate.
- Low confidence answers.
- Diagnostic cards linking to effect evaluation.

- [ ] **Step 2: Implement KnowledgeBuildPage**

Show knowledge list with filters:

- Department.
- Category.
- Status.
- Version.
- Visibility.

Actions:

- Submit review dispatches `submit-knowledge`.
- Failed item shows retry toast.
- Version button opens drawer or inline panel.

- [ ] **Step 3: Implement KnowledgeReviewPage**

Tabs:

- Pending review.
- Published.
- Rejected.
- Withdrawn.
- Review logs.

Actions:

- Publish -> `review-knowledge` with status `published`.
- Reject -> local reason input required; dispatch rejected.
- View impact -> show assistants/channels using the knowledge item.

- [ ] **Step 4: Implement MissOptimizationPage**

Show miss list:

- Question.
- Source conversation.
- Department.
- Assistant.
- Channel.
- Frequency.
- Priority.
- Status.

Action:

- Generate completion task -> requires assignee and dispatches `create-miss-task`.
- Status changes to `in-progress` or `pending-review`.

- [ ] **Step 5: Implement AssistantConfigPage**

Show:

- Assistant cards.
- Knowledge bindings.
- Channel bindings.
- Prompt preview.
- Fallback strategy.

Risk:

- Assistant bound to unpublished knowledge shows risk state.

- [ ] **Step 6: Implement EffectEvaluationPage**

Show:

- Filters by department, knowledge, assistant, channel.
- Diagnostic cards.
- Trend panels for hit rate, missed questions, handoff rate, and low-confidence answers.
- Suggested actions linking to miss task or assistant config.

- [ ] **Step 7: Verify AI governance flow**

Manual check:

```text
Enterprise admin -> AI capability center
Submit draft knowledge to review
Switch to department lead
Open knowledge review
Publish department knowledge
Open miss optimization
Generate knowledge completion task
Open effect evaluation
Confirm diagnostic links work
```

Run:

```bash
npm run typecheck
npm run build
```

## Task 8: Customer Service Operations, Channels, Audit, Settings

**Files:**
- Modify/Create: `src/pages/ConversationsPage.tsx`
- Create: `src/pages/HandoffQueuePage.tsx`
- Create: `src/pages/ChannelConfigPage.tsx`
- Create: `src/pages/AuditLogsPage.tsx`
- Create: `src/pages/SystemSettingsPage.tsx`
- Create: `src/pages/ReportsPage.tsx`
- Modify: `src/App.tsx`
- Modify: `src/store.tsx`

- [ ] **Step 1: Replace ConversationsPage with role-aware conversation center**

Data range:

- Enterprise admin sees all tenant conversations.
- Department lead sees selected department conversations.
- Agent sees assigned conversations only.

Detail drawer:

- Customer base info.
- Masked phone for agent.
- Source channel.
- AI answer.
- Knowledge snippets.
- Handoff record.
- Audit log excerpt.

- [ ] **Step 2: Implement HandoffQueuePage**

Queues:

- AI miss.
- Customer requested human.
- Timeout unresolved.
- High priority.

Actions:

- Assign conversation.
- Take over.
- Transfer.
- Create miss question.

- [ ] **Step 3: Implement ChannelConfigPage**

Channels:

- Web widget.
- API.
- WeCom.
- App embed.
- Help center.

Show:

- Status.
- Bound assistant.
- Knowledge scope.
- Department.
- Key visibility.
- Preview panel.

- [ ] **Step 4: Implement AuditLogsPage**

Filters:

- Operation type.
- Actor.
- Risk level.
- Time.
- Scope.
- Module.

Detail:

- Before/after summary.
- Related object.
- Affected users.

- [ ] **Step 5: Implement SystemSettingsPage and ReportsPage**

System settings tabs:

- Enterprise info.
- Security policy.
- Notification config.
- Webhook/API/SSO.

Reports page:

- Conversation trend.
- Hit rate diagnosis.
- Department comparison.
- Knowledge health.

- [ ] **Step 6: Verify support modules**

Manual check:

```text
Enterprise admin sees conversations, channels, reports, audit, settings
Department lead sees department conversation and handoff queue only
Agent sees only personal conversations and masked customer data
Sensitive info action writes audit log
```

Run:

```bash
npm run typecheck
npm run build
```

## Task 9: Remove Old Merchant Flow From Navigation and Polish Enterprise UX

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/components/EnterpriseShell.tsx`
- Modify: `src/styles.css`
- Modify: `README.md`
- Optionally delete or leave unreachable old merchant pages.

- [ ] **Step 1: Ensure old routes are unreachable**

Final sidebar must not link to:

- AI 客服 old list.
- Knowledge upload old flow.
- Embed old flow.
- Demo store as primary flow.
- Merchant billing/settings old pages.

If old files remain, route them only behind explicit legacy paths or remove imports.

- [ ] **Step 2: Polish enterprise visual density**

Checklist:

- Modern SaaS, enterprise-backend leaning.
- Clear tables.
- No nested cards.
- Stable matrix dimensions.
- Role/data-scope indicators visible.
- Risk colors restrained.
- Mobile stacking readable.
- No marketing hero layout.

- [ ] **Step 3: Update README**

README must explain:

- This is a frontend-only enterprise prototype.
- Four role demo path.
- Permission + knowledge governance demo path.
- Run commands.
- No backend/auth/database/RAG/payment/deploy.

- [ ] **Step 4: Verify build**

Run:

```bash
npm run typecheck
npm run build
```

Expected: both pass.

## Task 10: Browser QA and Final Review

**Files:**
- Modify any source file required to fix QA findings.
- Modify: `README.md` if the demo path changes.

- [ ] **Step 1: Start dev server**

Run:

```bash
npm run dev -- --host 127.0.0.1
```

Expected: local Vite URL opens.

- [ ] **Step 2: QA role entry and switching**

Manual path:

```text
Open /login
Enter as platform admin
Switch to enterprise admin
Switch to department lead
Switch to agent
Confirm sidebar, route, data scope, and visible actions change
```

- [ ] **Step 3: QA permission core**

Manual path:

```text
Enterprise admin -> Organization & Permissions
Open Roles
Open Department Lead role
Change tabs
Enter role preview
Exit preview
Open Permission Matrix
Click high-risk row
Navigate to role detail
```

- [ ] **Step 4: QA knowledge governance**

Manual path:

```text
Enterprise admin -> AI Capability Center
Knowledge Build -> submit review
Switch to department lead
Knowledge Review -> publish/reject
Miss Optimization -> create knowledge completion task
Effect Evaluation -> open diagnostic suggestion
```

- [ ] **Step 5: QA operations and security**

Manual path:

```text
Department lead -> Handoff Queue -> assign conversation
Agent -> My Conversations -> open detail
Confirm phone is masked
Enterprise admin -> Audit Logs
Confirm assignment/sensitive actions are logged
Enterprise admin -> Channels -> open web widget preview
```

- [ ] **Step 6: Responsive and console checks**

Check:

```text
Desktop 1440px
Mobile 390px
No incoherent overlap
Tables scroll instead of breaking layout
Widget/channel preview does not cover primary controls
Console has no runtime errors
```

- [ ] **Step 7: Final verification**

Run:

```bash
npm run typecheck
npm run build
```

Expected: both pass.

## Self-Review

Spec coverage:

- Role entry, role switching, role preview: Task 2 and Task 6.
- Dynamic menu, action permission, data scope: Task 2, Task 5, Task 6.
- Permission matrix and risk governance: Task 6.
- AI knowledge governance: Task 7.
- Customer service operations: Task 8.
- Channels, audit logs, security settings: Task 8.
- Removal of old merchant narrative: Task 9.
- Browser QA: Task 10.

Scope control:

- The plan does not implement a real backend, real auth, real database, real RAG, real payment, real multi-tenant isolation, or production deployment.
- The plan keeps channel preview as a support module, not the primary product story.
- Full CRM, OA approval center, complete BI, and true SaaS billing stay out of scope.

Execution handoff:

Plan complete and saved to `docs/superpowers/plans/2026-05-09-enterprise-ai-customer-service-prototype-redesign-plan.md`.

Two execution options:

1. Subagent-Driven (recommended) - dispatch a fresh subagent per task, review between tasks, fast iteration.
2. Inline Execution - execute tasks in this session using executing-plans, batch execution with checkpoints.

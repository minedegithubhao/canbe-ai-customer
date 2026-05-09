import { useEffect } from 'react';
import { AppShell } from './components/AppShell';
import { EnterpriseShell } from './components/EnterpriseShell';
import { Toast } from './components/Toast';
import { AppStoreProvider, useAppStore } from './store';
import type { RoleId, Route } from './types';
import { AgentFormPage } from './pages/AgentFormPage';
import { AgentsPage } from './pages/AgentsPage';
import { AiCapabilityOverviewPage } from './pages/AiCapabilityOverviewPage';
import { AssistantConfigPage } from './pages/AssistantConfigPage';
import { BillingPage } from './pages/BillingPage';
import { ConversationsPage } from './pages/ConversationsPage';
import { DashboardPage } from './pages/DashboardPage';
import { DemoStorePage } from './pages/DemoStorePage';
import { EffectEvaluationPage } from './pages/EffectEvaluationPage';
import { EmbedPage } from './pages/EmbedPage';
import { EnterpriseOverviewPage } from './pages/EnterpriseOverviewPage';
import { KnowledgeBuildPage } from './pages/KnowledgeBuildPage';
import { KnowledgePage } from './pages/KnowledgePage';
import { KnowledgeReviewPage } from './pages/KnowledgeReviewPage';
import { KnowledgeUploadPage } from './pages/KnowledgeUploadPage';
import { MissOptimizationPage } from './pages/MissOptimizationPage';
import { OrganizationPermissionsPage } from './pages/OrganizationPermissionsPage';
import { PermissionMatrixPage } from './pages/PermissionMatrixPage';
import { PlatformOverviewPage } from './pages/PlatformOverviewPage';
import { RegisterPage } from './pages/RegisterPage';
import { RoleDetailPage } from './pages/RoleDetailPage';
import { RoleLoginPage } from './pages/RoleLoginPage';
import { RolesPage } from './pages/RolesPage';
import { SettingsPage } from './pages/SettingsPage';
import { TenantsPage } from './pages/TenantsPage';
import { UsersPage } from './pages/UsersPage';

const enterpriseRoutes = new Set<Route>([
  '/platform',
  '/platform/tenants',
  '/platform/plans',
  '/platform/config',
  '/platform/logs',
  '/enterprise',
  '/enterprise/org',
  '/enterprise/users',
  '/enterprise/roles',
  '/enterprise/permissions',
  '/enterprise/ai',
  '/enterprise/knowledge',
  '/enterprise/review',
  '/enterprise/misses',
  '/enterprise/assistants',
  '/enterprise/evaluation',
  '/enterprise/conversations',
  '/enterprise/handoff',
  '/enterprise/routing',
  '/enterprise/channels',
  '/enterprise/reports',
  '/enterprise/audit',
  '/enterprise/settings',
  '/department',
  '/department/conversations',
  '/department/handoff',
  '/department/review',
  '/department/misses',
  '/department/load',
  '/agent',
  '/agent/conversations',
  '/agent/knowledge',
  '/agent/feedback',
]);

function isEnterpriseFallbackRoute(route: Route) {
  if (typeof route === 'object') {
    return route.name === 'role-detail' || route.name === 'role-preview';
  }

  return enterpriseRoutes.has(route);
}

const defaultRoutes: Record<RoleId, Route> = {
  'platform-admin': '/platform',
  'enterprise-admin': '/enterprise',
  'department-lead': '/department',
  agent: '/agent',
};

function RouteFallbackPage() {
  const { state, dispatch } = useAppStore();
  const defaultRoute = defaultRoutes[state.currentRole];

  useEffect(() => {
    dispatch({ type: 'navigate', route: defaultRoute });
  }, [defaultRoute, dispatch]);

  return (
    <section className="empty-state">
      <h2 className="empty-title">正在返回默认工作台</h2>
      <p className="page-description">当前入口不在可用路由内，系统会回到当前角色的默认首页。</p>
      <button className="btn btn-primary" type="button" onClick={() => dispatch({ type: 'navigate', route: defaultRoute })}>
        立即返回
      </button>
    </section>
  );
}

function ForgotPasswordPage() {
  const { dispatch } = useAppStore();

  return (
    <main className="auth-screen">
      <section className="auth-panel page-stack" style={{ width: 'min(460px, 100%)' }}>
        <h1 className="page-title">找回密码</h1>
        <p className="page-description">演示原型暂不发送邮件。请返回登录页使用演示账号进入。</p>
        <button className="btn btn-primary" type="button" onClick={() => dispatch({ type: 'navigate', route: '/login' })}>
          返回登录
        </button>
      </section>
    </main>
  );
}

function EnterpriseEmptyPage({ title, description }: { title: string; description: string }) {
  return (
    <section className="empty-state">
      <h2 className="empty-title">{title}</h2>
      <p className="page-description">{description}</p>
    </section>
  );
}

function renderEnterprisePage(route: Route) {
  if (typeof route === 'object' && route.name === 'role-detail') return <RoleDetailPage roleId={route.roleId} />;
  if (typeof route === 'object' && route.name === 'role-preview') return <RoleDetailPage roleId={route.roleId} mode="preview" />;
  if (route === '/platform') return <PlatformOverviewPage />;
  if (route === '/platform/tenants') return <TenantsPage />;
  if (route === '/platform/plans') return <EnterpriseEmptyPage title="套餐方案" description="套餐配置页会在后续任务补齐，这里先保留平台菜单入口。" />;
  if (route === '/platform/config') return <EnterpriseEmptyPage title="全局配置" description="平台级全局配置会在后续任务补齐。" />;
  if (route === '/platform/logs') return <EnterpriseEmptyPage title="平台日志" description="平台日志会在审计日志页面完成后接入。" />;
  if (route === '/enterprise') return <EnterpriseOverviewPage />;
  if (route === '/enterprise/org') return <OrganizationPermissionsPage />;
  if (route === '/enterprise/users') return <UsersPage />;
  if (route === '/enterprise/roles') return <RolesPage />;
  if (route === '/enterprise/permissions') return <PermissionMatrixPage />;
  if (route === '/enterprise/ai') return <AiCapabilityOverviewPage />;
  if (route === '/enterprise/knowledge') return <KnowledgeBuildPage />;
  if (route === '/enterprise/review') return <KnowledgeReviewPage />;
  if (route === '/enterprise/misses') return <MissOptimizationPage />;
  if (route === '/enterprise/assistants') return <AssistantConfigPage />;
  if (route === '/enterprise/evaluation') return <EffectEvaluationPage />;
  if (route === '/department/review') return <KnowledgeReviewPage />;
  if (route === '/department/misses') return <MissOptimizationPage />;

  return null;
}

function AppRouteContent() {
  const { state } = useAppStore();
  const route: Route = state.route;

  if (route === '/login') {
    return <RoleLoginPage />;
  }

  if (route === '/register') {
    return <RegisterPage />;
  }

  if (route === '/forgot-password') {
    return <ForgotPasswordPage />;
  }

  if (route === '/demo-store') {
    return <DemoStorePage />;
  }

  if (isEnterpriseFallbackRoute(route)) {
    return <EnterpriseShell>{renderEnterprisePage(route)}</EnterpriseShell>;
  }

  return (
    <AppShell>
      {route === '/app' ? <DashboardPage /> : null}
      {route === '/app/agents' ? <AgentsPage /> : null}
      {route === '/app/agents/new' ? <AgentFormPage /> : null}
      {route === '/app/knowledge' ? <KnowledgePage /> : null}
      {route === '/app/knowledge/upload' ? <KnowledgeUploadPage /> : null}
      {route === '/app/conversations' ? <ConversationsPage /> : null}
      {route === '/app/billing' ? <BillingPage /> : null}
      {route === '/app/settings' ? <SettingsPage /> : null}
      {typeof route === 'object' && route.name === 'agent-edit' ? <AgentFormPage agentId={route.agentId} /> : null}
      {typeof route === 'object' && route.name === 'agent-embed' ? <EmbedPage agentId={route.agentId} /> : null}
      {route !== '/app' &&
      route !== '/app/agents' &&
      route !== '/app/agents/new' &&
      route !== '/app/knowledge' &&
      route !== '/app/knowledge/upload' &&
      route !== '/app/conversations' &&
      route !== '/app/billing' &&
      route !== '/app/settings' &&
      !(typeof route === 'object' && (route.name === 'agent-edit' || route.name === 'agent-embed')) ? (
        <RouteFallbackPage />
      ) : null}
    </AppShell>
  );
}

function AppFrame() {
  const { state, dispatch } = useAppStore();

  return (
    <>
      <AppRouteContent />
      <Toast toasts={state.toasts} onDismiss={(id) => dispatch({ type: 'dismiss-toast', id })} />
    </>
  );
}

export default function App() {
  return (
    <AppStoreProvider>
      <AppFrame />
    </AppStoreProvider>
  );
}

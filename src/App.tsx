import { AppShell } from './components/AppShell';
import { Toast } from './components/Toast';
import { AppStoreProvider, useAppStore } from './store';
import type { Route } from './types';
import { AgentFormPage } from './pages/AgentFormPage';
import { AgentsPage } from './pages/AgentsPage';
import { BillingPage } from './pages/BillingPage';
import { ConversationsPage } from './pages/ConversationsPage';
import { DashboardPage } from './pages/DashboardPage';
import { DemoStorePage } from './pages/DemoStorePage';
import { EmbedPage } from './pages/EmbedPage';
import { KnowledgePage } from './pages/KnowledgePage';
import { KnowledgeUploadPage } from './pages/KnowledgeUploadPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { SettingsPage } from './pages/SettingsPage';

function isEnterpriseFallbackRoute(route: Route) {
  if (typeof route === 'object') {
    return route.name === 'role-detail' || route.name === 'role-preview';
  }

  return route.startsWith('/platform') || route.startsWith('/enterprise') || route.startsWith('/department') || route.startsWith('/agent');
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

function AppRouteContent() {
  const { state } = useAppStore();
  const route: Route = state.route;

  if (route === '/login') {
    return <LoginPage />;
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
      {isEnterpriseFallbackRoute(route) ? <DashboardPage /> : null}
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

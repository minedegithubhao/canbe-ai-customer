import type { ReactNode } from 'react';
import { useState } from 'react';
import {
  Bell,
  Bot,
  CreditCard,
  FileText,
  LayoutDashboard,
  LogOut,
  MessageSquareText,
  Settings,
  UserCog,
} from 'lucide-react';
import { plans } from '../mockData';
import { useAppStore } from '../store';
import type { Route } from '../types';
import { StatusBadge } from './StatusBadge';

interface AppShellProps {
  children: ReactNode;
}

const navItems: Array<{ label: string; route: Route; icon: typeof LayoutDashboard }> = [
  { label: '概览', route: '/app', icon: LayoutDashboard },
  { label: 'AI 客服', route: '/app/agents', icon: Bot },
  { label: '知识库', route: '/app/knowledge', icon: FileText },
  { label: '对话记录', route: '/app/conversations', icon: MessageSquareText },
  { label: '套餐计费', route: '/app/billing', icon: CreditCard },
];

function routeKey(route: Route) {
  return typeof route === 'string' ? route : `${route.name}:${route.agentId}`;
}

function isNavActive(current: Route, target: Route) {
  if (routeKey(current) === routeKey(target)) {
    return true;
  }

  return typeof current === 'object' && target === '/app/agents' && current.name.startsWith('agent-');
}

export function AppShell({ children }: AppShellProps) {
  const { state, dispatch } = useAppStore();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const currentPlan = plans.find((plan) => plan.id === state.currentPlan);
  const unreadCount = state.notifications.filter((item) => !item.read).length;

  function navigate(route: Route) {
    dispatch({ type: 'navigate', route });
    setNotificationsOpen(false);
    setMenuOpen(false);
  }

  return (
    <div className="app-shell">
      <aside className="sidebar" aria-label="主导航">
        <div className="brand-block">
          <div className="brand-mark">
            <Bot size={22} aria-hidden="true" />
          </div>
          <div>
            <p className="brand-title">智能客服平台</p>
            <span className="brand-subtitle">Quiet Ops Console</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <span className="sidebar-caption">工作台</span>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(state.route, item.route);

            return (
              <button
                className={`sidebar-link ${active ? 'is-active' : ''}`}
                type="button"
                key={routeKey(item.route)}
                aria-label={item.label}
                aria-current={active ? 'page' : undefined}
                onClick={() => navigate(item.route)}
              >
                <Icon size={18} aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <strong>{currentPlan?.name ?? state.currentPlan}</strong>
          <p className="card-kicker">{currentPlan?.conversations ?? '当前演示套餐'}</p>
        </div>
      </aside>

      <div className="shell-main">
        <header className="topbar">
          <div>
            <p className="eyebrow">当前商户</p>
            <h1 className="topbar-title">{state.merchant.name}</h1>
          </div>
          <div className="topbar-actions">
            <StatusBadge tone="info" label={currentPlan?.name ?? state.currentPlan} showDot={false} />

            <div className="popover-wrap">
              <button
                className="icon-button"
                type="button"
                aria-label="通知"
                aria-expanded={notificationsOpen}
                onClick={() => {
                  setNotificationsOpen((open) => !open);
                  setMenuOpen(false);
                  if (!notificationsOpen) {
                    dispatch({ type: 'mark-notifications-read' });
                  }
                }}
              >
                <Bell size={18} aria-hidden="true" />
                {unreadCount > 0 ? <span className="sr-only">{unreadCount} 条未读通知</span> : null}
              </button>
              {notificationsOpen ? (
                <div className="notification-popover">
                  <div className="notification-list">
                    {state.notifications.length === 0 ? (
                      <p className="notification-body">暂无通知</p>
                    ) : (
                      state.notifications.slice(0, 5).map((item) => (
                        <article className={`notification-item ${item.read ? '' : 'is-unread'}`} key={item.id}>
                          <p className="notification-title">{item.title}</p>
                          <p className="notification-body">{item.body}</p>
                          <span className="meta">{item.createdAt}</span>
                        </article>
                      ))
                    )}
                  </div>
                </div>
              ) : null}
            </div>

            <div className="popover-wrap">
              <button
                className="avatar"
                type="button"
                aria-label="账户菜单"
                aria-expanded={menuOpen}
                onClick={() => {
                  setMenuOpen((open) => !open);
                  setNotificationsOpen(false);
                }}
              >
                {state.merchant.contact.slice(0, 1)}
              </button>
              {menuOpen ? (
                <div className="avatar-menu">
                  <div className="menu-list">
                    <button className="menu-item" type="button" onClick={() => navigate('/app/settings')}>
                      <UserCog size={16} aria-hidden="true" />
                      账户设置
                    </button>
                    <button
                      className="menu-item"
                      type="button"
                      onClick={() => dispatch({ type: 'toast', toast: { message: '已退出演示账户', tone: 'info' } })}
                    >
                      <LogOut size={16} aria-hidden="true" />
                      退出登录
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </header>

        <main className="content">{children}</main>
      </div>
    </div>
  );
}

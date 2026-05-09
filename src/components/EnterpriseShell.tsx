import { useMemo, useState, type ReactNode } from 'react';
import {
  Activity,
  Bell,
  Bot,
  Building2,
  ClipboardCheck,
  FileText,
  Gauge,
  LayoutDashboard,
  LogOut,
  MessageSquareText,
  Network,
  Route as RouteIcon,
  Settings,
  ShieldCheck,
  UserCog,
  UsersRound,
} from 'lucide-react';
import { useAppStore } from '../store';
import type { DataScope, RoleDefinition, RoleId, Route } from '../types';
import { DataScopeNotice } from './DataScopeNotice';
import { EnterpriseTable } from './EnterpriseTable';
import { MetricCard } from './MetricCard';
import { RiskBadge } from './RiskBadge';
import { StatusBadge } from './StatusBadge';
import { RolePreviewBanner } from './RolePreviewBanner';

const defaultRoutes: Record<RoleId, Route> = {
  'platform-admin': '/platform',
  'enterprise-admin': '/enterprise',
  'department-lead': '/department',
  agent: '/agent',
};

const routeLabels: Record<string, string> = {
  '/platform': '平台总览',
  '/platform/tenants': '租户管理',
  '/platform/plans': '套餐方案',
  '/platform/config': '全局配置',
  '/platform/logs': '平台日志',
  '/enterprise': '企业总览',
  '/enterprise/org': '组织架构',
  '/enterprise/users': '成员管理',
  '/enterprise/roles': '角色治理',
  '/enterprise/permissions': '权限矩阵',
  '/enterprise/ai': 'AI 治理',
  '/enterprise/knowledge': '知识库',
  '/enterprise/review': '知识审核',
  '/enterprise/misses': '未命中优化',
  '/enterprise/assistants': 'AI 助手',
  '/enterprise/evaluation': '效果评估',
  '/enterprise/conversations': '会话中心',
  '/enterprise/handoff': '人工接管',
  '/enterprise/routing': '路由规则',
  '/enterprise/channels': '渠道配置',
  '/enterprise/reports': '数据报表',
  '/enterprise/audit': '审计日志',
  '/enterprise/settings': '企业设置',
  '/department': '部门总览',
  '/department/conversations': '部门会话',
  '/department/handoff': '接管队列',
  '/department/review': '部门审核',
  '/department/misses': '未命中任务',
  '/department/load': '负载看板',
  '/agent': '个人工作台',
  '/agent/conversations': '我的会话',
  '/agent/knowledge': '授权知识',
  '/agent/feedback': '未命中反馈',
};

const routeDescriptions: Record<string, string> = {
  '/platform': '跨租户监控、套餐与平台配置入口。',
  '/enterprise': '企业级组织、权限、AI、渠道与审计统一入口。',
  '/department': '按部门树查看会话、审核、未命中和负载。',
  '/agent': '聚焦本人队列、授权知识和反馈闭环。',
};

const scopeLabels: Record<DataScope, string> = {
  'all-tenants': '全部租户',
  tenant: '当前租户',
  'department-tree': '本部门及下级',
  department: '本部门',
  self: '仅本人',
  custom: '自定义范围',
};

function routeKey(route: Route) {
  if (typeof route === 'string') return route;
  if (route.name === 'role-detail' || route.name === 'role-preview') return `${route.name}:${route.roleId}`;
  return `${route.name}:${route.agentId}`;
}

function routeLabel(route: Route, roles: RoleDefinition[]) {
  if (typeof route === 'string') return routeLabels[route] ?? route;
  if (route.name !== 'role-detail' && route.name !== 'role-preview') return route.name;
  const role = roles.find((item) => item.id === route.roleId);
  return route.name === 'role-preview' ? `预览 ${role?.name ?? route.roleId}` : `角色详情：${role?.name ?? route.roleId}`;
}

function isRouteActive(current: Route, target: Route) {
  if (typeof current === 'string' && typeof target === 'string') {
    return current === target;
  }

  return routeKey(current) === routeKey(target);
}

function iconForRoute(route: Route) {
  if (typeof route !== 'string') return UserCog;
  if (route.includes('tenant') || route.includes('org') || route.includes('users')) return UsersRound;
  if (route.includes('role') || route.includes('permission') || route.includes('audit') || route.includes('logs')) return ShieldCheck;
  if (route.includes('knowledge') || route.includes('review')) return FileText;
  if (route.includes('conversation') || route.includes('handoff')) return MessageSquareText;
  if (route.includes('assistant') || route.includes('ai')) return Bot;
  if (route.includes('channel') || route.includes('routing')) return RouteIcon;
  if (route.includes('reports') || route.includes('evaluation') || route.includes('load')) return Gauge;
  if (route.includes('config') || route.includes('settings')) return Settings;
  return LayoutDashboard;
}

function routeSection(role: RoleDefinition) {
  if (role.type === 'platform') return '平台运营';
  if (role.type === 'enterprise') return '企业治理';
  if (role.type === 'department') return '部门协作';
  return '个人队列';
}

interface EnterpriseShellProps {
  children?: ReactNode;
}

export function EnterpriseShell({ children }: EnterpriseShellProps) {
  const { state, dispatch } = useAppStore();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const activeRoleId = state.previewingRole ?? state.currentRole;
  const activeRole = state.roles.find((role) => role.id === activeRoleId) ?? state.roles[0];
  const signedInRole = state.roles.find((role) => role.id === state.currentRole) ?? activeRole;
  const tenant = state.tenants.find((item) => item.id === state.currentTenantId) ?? state.tenants[0];
  const unreadCount = state.notifications.filter((item) => !item.read).length;
  const todoCount =
    state.knowledge.filter((item) => item.status === 'pending-review').length +
    state.misses.filter((item) => item.status === 'unassigned').length +
    state.conversations.filter((item) => item.unread || item.status === 'queued').length;
  const visibleRoutes = activeRole.visibleRoutes.filter((route): route is string => typeof route === 'string');
  const currentLabel = routeLabel(state.route, state.roles);
  const currentRouteDescription =
    typeof state.route === 'string'
      ? routeDescriptions[state.route] ?? routeDescriptions[visibleRoutes[0]] ?? activeRole.description
      : activeRole.description;

  const metrics = useMemo(
    () => [
      { label: '可见菜单', value: visibleRoutes.length, hint: `${activeRole.name} 可访问入口` },
      { label: '会话', value: state.conversations.length, hint: `${state.conversations.filter((item) => item.hitStatus === 'miss').length} 条未命中` },
      { label: '知识', value: state.knowledge.length, hint: `${state.knowledge.filter((item) => item.status === 'pending-review').length} 条待审核` },
      { label: '审计', value: state.auditLogs.length, hint: `${state.auditLogs.filter((item) => item.riskLevel === 'high').length} 条高风险记录` },
    ],
    [activeRole.name, state.auditLogs, state.conversations, state.knowledge, visibleRoutes.length],
  );

  function navigate(route: Route) {
    dispatch({ type: 'navigate', route });
    setNotificationsOpen(false);
    setMenuOpen(false);
  }

  function switchRole(roleId: RoleId) {
    dispatch({ type: 'switch-role', roleId });
    setNotificationsOpen(false);
    setMenuOpen(false);
  }

  return (
    <div className="app-shell enterprise-shell">
      <aside className="sidebar enterprise-sidebar" aria-label="企业导航">
        <div className="brand-block">
          <div className="brand-mark">
            <Network size={22} aria-hidden="true" />
          </div>
          <div>
            <p className="brand-title">智能客服管理系统</p>
            <span className="brand-subtitle">{scopeLabels[activeRole.dataScope]}</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          <span className="sidebar-caption">{routeSection(activeRole)}</span>
          {visibleRoutes.map((route) => {
            const Icon = iconForRoute(route);
            const active = isRouteActive(state.route, route);

            return (
              <button
                className={`sidebar-link ${active ? 'is-active' : ''}`}
                type="button"
                key={route}
                aria-label={routeLabel(route, state.roles)}
                aria-current={active ? 'page' : undefined}
                onClick={() => navigate(route)}
              >
                <Icon size={18} aria-hidden="true" />
                <span>{routeLabel(route, state.roles)}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <strong>{activeRole.name}</strong>
          <p className="card-kicker">{activeRole.description}</p>
        </div>
      </aside>

      <div className="shell-main">
        <header className="topbar enterprise-topbar">
          <div>
            <p className="eyebrow">当前租户</p>
            <h1 className="topbar-title">{tenant?.name ?? state.merchant.name}</h1>
          </div>

          <div className="topbar-actions">
            <button className="btn btn-secondary enterprise-todo-button" type="button" onClick={() => navigate(defaultRoutes[activeRole.id])}>
              <ClipboardCheck size={16} aria-hidden="true" />
              待办 {todoCount}
            </button>

            <label className="enterprise-role-switcher">
              <span className="sr-only">切换角色</span>
              <select className="select" value={state.currentRole} onChange={(event) => switchRole(event.target.value as RoleId)}>
                {state.roles.map((role) => (
                  <option value={role.id} key={role.id}>
                    {role.name}
                  </option>
                ))}
              </select>
            </label>
            <StatusBadge tone={activeRole.riskLevel === 'high' ? 'danger' : activeRole.riskLevel === 'medium' ? 'warning' : 'success'} label={activeRole.name} />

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
                {unreadCount > 0 ? <span className="notification-count" aria-hidden="true">{unreadCount}</span> : null}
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
                    <div className="enterprise-account-summary">
                      <strong>{state.merchant.contact}</strong>
                      <span>{signedInRole.name}</span>
                    </div>
                    <button className="menu-item" type="button" onClick={() => navigate(defaultRoutes[state.currentRole])}>
                      <UserCog size={16} aria-hidden="true" />
                      返回默认工作台
                    </button>
                    <button
                      className="menu-item"
                      type="button"
                      onClick={() => {
                        dispatch({ type: 'toast', toast: { message: '已退出企业演示账户', tone: 'info' } });
                        navigate('/login');
                      }}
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

        <main className="content enterprise-content">
          <RolePreviewBanner />
          <DataScopeNotice scope={activeRole.dataScope} label={scopeLabels[activeRole.dataScope]} />

          {children ?? (
            <section className="page-stack">
              <div className="page-header enterprise-page-header">
                <div>
                  <p className="eyebrow">{activeRole.name} / {scopeLabels[activeRole.dataScope]}</p>
                  <h2 className="page-title">{currentLabel}</h2>
                  <p className="page-description">{currentRouteDescription}</p>
                </div>
                <button className="btn btn-secondary" type="button" onClick={() => navigate(defaultRoutes[activeRole.id])}>
                  <LayoutDashboard size={16} aria-hidden="true" />
                  默认页
                </button>
              </div>

              <div className="grid four enterprise-metrics">
                {metrics.map((metric) => (
                  <div key={metric.label}>
                    <MetricCard label={metric.label} value={metric.value} hint={metric.hint} />
                  </div>
                ))}
              </div>

              <div className="grid two enterprise-dashboard-grid">
                <section className="card">
                  <div className="card-header">
                    <div>
                      <h3 className="card-title">数据范围</h3>
                      <p className="card-kicker">{scopeLabels[activeRole.dataScope]}</p>
                    </div>
                    <Activity size={18} aria-hidden="true" />
                  </div>
                  <dl className="enterprise-definition-list">
                    <div>
                      <dt>租户</dt>
                      <dd>{tenant?.name ?? '未选择'}</dd>
                    </div>
                    <div>
                      <dt>角色</dt>
                      <dd>{activeRole.name}</dd>
                    </div>
                    <div>
                      <dt>成员绑定</dt>
                      <dd>{activeRole.boundUsers} 人</dd>
                    </div>
                    <div>
                      <dt>允许动作</dt>
                      <dd>{activeRole.allowedActions.slice(0, 3).join(' / ')}</dd>
                    </div>
                  </dl>
                </section>

                <section className="card">
                  <div className="card-header">
                    <div>
                      <h3 className="card-title">当前可见入口</h3>
                      <p className="card-kicker">由 active role visibleRoutes 过滤</p>
                    </div>
                    <ClipboardCheck size={18} aria-hidden="true" />
                  </div>
                  <div className="enterprise-route-list">
                    {visibleRoutes.slice(0, 8).map((route) => (
                      <button className="enterprise-route-pill" type="button" key={route} onClick={() => navigate(route)}>
                        {routeLabel(route, state.roles)}
                      </button>
                    ))}
                  </div>
                </section>
              </div>

              <EnterpriseTable ariaLabel="最近审计">
                <thead>
                  <tr>
                    <th>最近审计</th>
                    <th>动作</th>
                    <th>风险</th>
                    <th>时间</th>
                  </tr>
                </thead>
                <tbody>
                  {state.auditLogs.slice(0, 5).map((log) => (
                    <tr key={log.id}>
                      <td>{log.target}</td>
                      <td>{log.action}</td>
                      <td>
                        <RiskBadge level={log.riskLevel} />
                      </td>
                      <td>{log.createdAt}</td>
                    </tr>
                  ))}
                </tbody>
              </EnterpriseTable>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

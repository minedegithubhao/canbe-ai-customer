import { useMemo, useState } from 'react';
import { EnterpriseTable } from '../components/EnterpriseTable';
import { PermissionBadge } from '../components/PermissionBadge';
import { RiskBadge } from '../components/RiskBadge';
import { useAppStore } from '../store';
import type { DataScope, PermissionState, RoleId, Route } from '../types';

type RoleDetailTab = 'base' | 'menus' | 'actions' | 'data' | 'members' | 'preview' | 'logs';

const tabs: Array<{ id: RoleDetailTab; label: string }> = [
  { id: 'base', label: '基础信息' },
  { id: 'menus', label: '菜单权限' },
  { id: 'actions', label: '操作权限' },
  { id: 'data', label: '数据权限' },
  { id: 'members', label: '成员绑定' },
  { id: 'preview', label: '角色预览' },
  { id: 'logs', label: '变更记录' },
];

const dataScopeLabels: Record<DataScope, string> = {
  'all-tenants': '全平台企业',
  tenant: '本企业',
  'department-tree': '本部门及下级',
  department: '本部门',
  self: '仅本人',
  custom: '自定义范围',
};

const menuCatalog: Array<{ route: Route; label: string; group: string; parent?: boolean }> = [
  { route: '/platform', label: '平台总览', group: '平台运营', parent: true },
  { route: '/platform/tenants', label: '企业租户', group: '平台运营' },
  { route: '/enterprise', label: '企业总览', group: '企业管理', parent: true },
  { route: '/enterprise/org', label: '组织权限', group: '企业管理' },
  { route: '/enterprise/users', label: '成员管理', group: '企业管理' },
  { route: '/enterprise/roles', label: '角色治理', group: '企业管理' },
  { route: '/enterprise/permissions', label: '权限矩阵', group: '企业管理' },
  { route: '/department', label: '部门工作台', group: '部门协同', parent: true },
  { route: '/department/conversations', label: '部门会话', group: '部门协同' },
  { route: '/department/review', label: '知识审核', group: '部门协同' },
  { route: '/agent', label: '客服工作台', group: '一线处理', parent: true },
  { route: '/agent/conversations', label: '我的会话', group: '一线处理' },
  { route: '/agent/knowledge', label: '知识查询', group: '一线处理' },
];

const dataObjects: Array<{ name: string; description: string; states: Record<RoleId, PermissionState> }> = [
  {
    name: '客户资料',
    description: '姓名、手机号、订单线索等客户信息。',
    states: { 'platform-admin': 'deny', 'enterprise-admin': 'full', 'department-lead': 'department-only', agent: 'masked' },
  },
  {
    name: '会话记录',
    description: 'AI 与人工客服的完整对话上下文。',
    states: { 'platform-admin': 'deny', 'enterprise-admin': 'full', 'department-lead': 'department-only', agent: 'self-only' },
  },
  {
    name: '知识库',
    description: '知识文档、FAQ、审核状态和版本记录。',
    states: { 'platform-admin': 'deny', 'enterprise-admin': 'full', 'department-lead': 'department-only', agent: 'allow' },
  },
  {
    name: '审计日志',
    description: '权限、数据、渠道密钥等敏感操作记录。',
    states: { 'platform-admin': 'full', 'enterprise-admin': 'full', 'department-lead': 'department-only', agent: 'deny' },
  },
];

function routeKey(route: Route) {
  if (typeof route === 'string') return route;
  if (route.name === 'role-detail' || route.name === 'role-preview') return `${route.name}:${route.roleId}`;
  return `${route.name}:${route.agentId}`;
}

function menuState(visibleRoutes: Route[], item: (typeof menuCatalog)[number]) {
  if (visibleRoutes.some((route) => routeKey(route) === routeKey(item.route))) return 'checked';
  if (item.parent && visibleRoutes.some((route) => typeof route === 'string' && typeof item.route === 'string' && route.startsWith(`${item.route}/`))) return 'partial';
  return 'unchecked';
}

function menuMark(state: 'checked' | 'partial' | 'unchecked') {
  if (state === 'checked') return '☑';
  if (state === 'partial') return '◩';
  return '☐';
}

export function RoleDetailPage({ roleId, mode = 'detail' }: { roleId: RoleId; mode?: 'detail' | 'preview' }) {
  const { state, dispatch } = useAppStore();
  const [activeTab, setActiveTab] = useState<RoleDetailTab>(mode === 'preview' ? 'preview' : 'base');
  const role = state.roles.find((item) => item.id === roleId);
  const boundUsers = state.users.filter((user) => user.roleIds.includes(roleId));
  const actionRows = state.permissionRows.slice(0, 8);
  const changeLogs = useMemo(() => {
    if (!role) return [];
    const logs = state.auditLogs.filter((log) => log.roleId === roleId || log.target === role.name);
    return logs.length > 0 ? logs : state.auditLogs.slice(0, 4);
  }, [role, roleId, state.auditLogs]);

  if (!role) {
    return (
      <section className="empty-state">
        <h2 className="empty-title">角色不存在</h2>
        <p className="page-description">未找到对应角色，请返回角色治理列表重新选择。</p>
        <button className="btn btn-primary" type="button" onClick={() => dispatch({ type: 'navigate', route: '/enterprise/roles' })}>
          返回角色治理
        </button>
      </section>
    );
  }

  const submitRole = () => {
    dispatch({ type: 'save-role', role });
  };

  return (
    <section className="page-stack">
      <div className="page-header enterprise-page-header">
        <div>
          <p className="eyebrow">角色治理 / {mode === 'preview' || state.previewingRole === roleId ? '预览模式' : '详情配置'}</p>
          <h2 className="page-title">{role.name}</h2>
          <p className="page-description">{role.description}</p>
        </div>
        <div className="button-row">
          <button className="btn btn-secondary" type="button" onClick={() => dispatch({ type: 'toast', toast: { message: '角色草稿已保存', tone: 'success' } })}>
            保存草稿
          </button>
          <button className="btn btn-primary" type="button" onClick={submitRole}>
            提交变更
          </button>
          <button className="btn btn-ghost" type="button" onClick={() => dispatch({ type: 'enter-role-preview', roleId, returnTo: state.route })}>
            进入预览
          </button>
        </div>
      </div>

      <div className="grid three">
        <article className="card">
          <p className="card-kicker">数据范围</p>
          <h3 className="card-title">{dataScopeLabels[role.dataScope]}</h3>
        </article>
        <article className="card">
          <p className="card-kicker">绑定成员</p>
          <h3 className="card-title">{boundUsers.length} 人</h3>
        </article>
        <article className="card">
          <p className="card-kicker">风险等级</p>
          <RiskBadge level={role.riskLevel} />
        </article>
      </div>

      <section className="card page-stack">
        <div className="tab-bar" role="tablist" aria-label="角色详情标签">
          {tabs.map((tab) => (
            <button
              className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'base' ? (
          <div className="split-detail">
            <div className="page-stack">
              <h3 className="card-title">基础信息</h3>
              <dl className="enterprise-definition-list">
                <div>
                  <dt>角色类型</dt>
                  <dd>{role.type}</dd>
                </div>
                <div>
                  <dt>可见菜单</dt>
                  <dd>{role.visibleRoutes.length} 项</dd>
                </div>
                <div>
                  <dt>授权动作</dt>
                  <dd>{role.allowedActions.join('、')}</dd>
                </div>
              </dl>
            </div>
            <aside className="risk-panel">
              <strong>配置原则</strong>
              <p>先控制菜单入口，再控制操作动作，最后用数据范围限制可见对象。高风险角色的变更会写入审计日志。</p>
            </aside>
          </div>
        ) : null}

        {activeTab === 'menus' ? (
          <div className="page-stack">
            <h3 className="card-title">菜单权限树</h3>
            <div className="permission-grid">
              {menuCatalog.map((item) => {
                const stateLabel = menuState(role.visibleRoutes, item);
                return (
                  <article className="card" key={`${item.group}-${routeKey(item.route)}`}>
                    <p className="card-kicker">{item.group}</p>
                    <h4 className="card-title">
                      {menuMark(stateLabel)} {item.label}
                    </h4>
                    <p className="page-description">{stateLabel === 'checked' ? '已勾选' : stateLabel === 'partial' ? '部分子菜单可见' : '未授权'}</p>
                  </article>
                );
              })}
            </div>
          </div>
        ) : null}

        {activeTab === 'actions' ? (
          <div className="page-stack">
            <h3 className="card-title">操作权限矩阵</h3>
            <EnterpriseTable minWidth={760} ariaLabel="角色操作权限">
              <thead>
                <tr>
                  <th>模块</th>
                  <th>动作</th>
                  <th>当前角色权限</th>
                  <th>风险说明</th>
                </tr>
              </thead>
              <tbody>
                {actionRows.map((row) => (
                  <tr key={row.id}>
                    <td>{row.module}</td>
                    <td>{row.action}</td>
                    <td>
                      <PermissionBadge state={row.states[role.id]} />
                    </td>
                    <td>{row.riskReason ?? '常规操作，按角色范围记录。'}</td>
                  </tr>
                ))}
              </tbody>
            </EnterpriseTable>
          </div>
        ) : null}

        {activeTab === 'data' ? (
          <div className="page-stack">
            <h3 className="card-title">数据权限控制</h3>
            <div className="permission-grid">
              {dataObjects.map((object) => (
                <article className="card" key={object.name}>
                  <p className="card-kicker">{object.name}</p>
                  <PermissionBadge state={object.states[role.id]} />
                  <p className="page-description">{object.description}</p>
                </article>
              ))}
            </div>
          </div>
        ) : null}

        {activeTab === 'members' ? (
          <div className="page-stack">
            <h3 className="card-title">成员绑定</h3>
            <EnterpriseTable minWidth={720} ariaLabel="角色绑定成员">
              <thead>
                <tr>
                  <th>成员</th>
                  <th>邮箱</th>
                  <th>状态</th>
                  <th>最近登录</th>
                </tr>
              </thead>
              <tbody>
                {boundUsers.map((user) => (
                  <tr key={user.id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.status === 'active' ? '启用' : '停用'}</td>
                    <td>{user.lastLogin}</td>
                  </tr>
                ))}
              </tbody>
            </EnterpriseTable>
          </div>
        ) : null}

        {activeTab === 'preview' ? (
          <div className="split-detail">
            <div className="page-stack">
              <h3 className="card-title">角色预览</h3>
              <p className="page-description">预览后，左侧菜单会按该角色的可见路由收缩，顶部会出现退出预览入口。</p>
              <div className="enterprise-route-list">
                {role.visibleRoutes.map((route) => (
                  <span className="enterprise-route-pill" key={routeKey(route)}>
                    {typeof route === 'string' ? route : route.name}
                  </span>
                ))}
              </div>
              <button className="btn btn-primary" type="button" onClick={() => dispatch({ type: 'enter-role-preview', roleId, returnTo: state.route })}>
                以此角色预览
              </button>
            </div>
            <aside className="risk-panel">
              <strong>{state.previewingRole === roleId ? '正在预览' : '尚未进入预览'}</strong>
              <p>预览不会修改真实登录角色，只用于验证菜单、数据范围和关键动作是否符合预期。</p>
            </aside>
          </div>
        ) : null}

        {activeTab === 'logs' ? (
          <div className="page-stack">
            <h3 className="card-title">变更记录</h3>
            <EnterpriseTable minWidth={800} ariaLabel="角色变更记录">
              <thead>
                <tr>
                  <th>时间</th>
                  <th>操作者</th>
                  <th>动作</th>
                  <th>摘要</th>
                  <th>风险</th>
                </tr>
              </thead>
              <tbody>
                {changeLogs.map((log) => (
                  <tr key={log.id}>
                    <td>{log.createdAt}</td>
                    <td>{log.actor}</td>
                    <td>{log.action}</td>
                    <td>{log.summary}</td>
                    <td>
                      <RiskBadge level={log.riskLevel} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </EnterpriseTable>
          </div>
        ) : null}
      </section>
    </section>
  );
}

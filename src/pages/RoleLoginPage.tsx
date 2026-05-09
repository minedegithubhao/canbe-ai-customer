import { Building2, LogIn, ShieldCheck, UsersRound } from 'lucide-react';
import { useState } from 'react';
import { useAppStore } from '../store';
import type { RoleId } from '../types';

const roleTone: Record<RoleId, string> = {
  'platform-admin': '平台',
  'enterprise-admin': '企业',
  'department-lead': '部门',
  agent: '一线',
};

export function RoleLoginPage() {
  const { state, dispatch } = useAppStore();
  const [selectedRole, setSelectedRole] = useState<RoleId>(state.currentRole);
  const [selectedTenant, setSelectedTenant] = useState(state.currentTenantId);

  const activeTenant = state.tenants.find((tenant) => tenant.id === selectedTenant) ?? state.tenants[0];

  function login(roleId = selectedRole) {
    dispatch({ type: 'login-as-role', roleId, tenantId: selectedTenant });
  }

  return (
    <main className="auth-screen role-login-screen">
      <section className="role-login-panel" aria-labelledby="role-login-title">
        <div className="role-login-hero">
          <div className="brand-block role-login-brand">
            <div className="brand-mark">
              <ShieldCheck size={22} aria-hidden="true" />
            </div>
            <div>
              <p className="brand-title">Canbe Enterprise</p>
              <span className="brand-subtitle">Role-aware console</span>
            </div>
          </div>

          <div>
            <h1 className="page-title" id="role-login-title">
              选择角色进入企业控制台
            </h1>
            <p className="page-description">
              原型会按角色加载菜单、数据范围与默认工作台。注册流程和旧版商户工作台仍保留。
            </p>
          </div>

          <label className="field">
            <span className="field-label">登录租户</span>
            <select className="select" value={selectedTenant} onChange={(event) => setSelectedTenant(event.target.value)}>
              {state.tenants.map((tenant) => (
                <option value={tenant.id} key={tenant.id}>
                  {tenant.name} / {tenant.plan}
                </option>
              ))}
            </select>
          </label>

          <div className="role-login-summary" aria-label="当前租户概览">
            <div>
              <Building2 size={18} aria-hidden="true" />
              <span>{activeTenant?.status === 'active' ? '服务中' : activeTenant?.status === 'trial' ? '试用中' : '已暂停'}</span>
            </div>
            <div>
              <UsersRound size={18} aria-hidden="true" />
              <span>{state.users.filter((user) => user.status === 'active').length} 位启用成员</span>
            </div>
          </div>

          <div className="button-row">
            <button className="btn btn-primary" type="button" onClick={() => login()}>
              <LogIn size={16} aria-hidden="true" />
              进入所选角色
            </button>
            <button className="btn btn-ghost" type="button" onClick={() => dispatch({ type: 'navigate', route: '/register' })}>
              注册新商户
            </button>
          </div>
        </div>

        <div className="role-login-grid" aria-label="角色列表">
          {state.roles.map((role) => {
            const selected = role.id === selectedRole;

            return (
              <article className={`role-login-card ${selected ? 'is-selected' : ''}`} key={role.id}>
                <div className="card-header">
                  <div>
                    <p className="eyebrow">{roleTone[role.id]}</p>
                    <h2 className="card-title">{role.name}</h2>
                  </div>
                  <span className={`badge ${role.riskLevel === 'high' ? 'badge-danger' : role.riskLevel === 'medium' ? 'badge-warning' : 'badge-success'}`}>
                    {role.riskLevel}
                  </span>
                </div>
                <p className="page-description">{role.description}</p>
                <dl className="role-login-meta">
                  <div>
                    <dt>数据范围</dt>
                    <dd>{role.dataScope}</dd>
                  </div>
                  <div>
                    <dt>菜单</dt>
                    <dd>{role.visibleRoutes.length} 项</dd>
                  </div>
                  <div>
                    <dt>成员</dt>
                    <dd>{role.boundUsers} 人</dd>
                  </div>
                </dl>
                <div className="button-row">
                  <button className="btn btn-secondary" type="button" aria-pressed={selected} onClick={() => setSelectedRole(role.id)}>
                    选择
                  </button>
                  <button className="btn btn-primary" type="button" onClick={() => login(role.id)}>
                    直接进入
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}

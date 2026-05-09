import { useState } from 'react';
import { GitBranch, ShieldCheck, UsersRound } from 'lucide-react';
import { EnterpriseTable } from '../components/EnterpriseTable';
import { MetricCard } from '../components/MetricCard';
import { RiskBadge } from '../components/RiskBadge';
import { useAppStore } from '../store';
import type { RoleId, Route } from '../types';

const secondaryNav: Array<{ label: string; route: Route }> = [
  { label: '组织架构', route: '/enterprise/org' },
  { label: '用户管理', route: '/enterprise/users' },
  { label: '角色管理', route: '/enterprise/roles' },
  { label: '权限矩阵', route: '/enterprise/permissions' },
  { label: '数据范围', route: { name: 'role-detail', roleId: 'enterprise-admin' } },
  { label: '安全策略', route: '/enterprise/settings' },
];

export function OrganizationPermissionsPage() {
  const { state, dispatch } = useAppStore();
  const [selectedDepartmentId, setSelectedDepartmentId] = useState(state.departments[0]?.id);
  const selectedDepartment = state.departments.find((department) => department.id === selectedDepartmentId) ?? state.departments[0];
  const departmentUsers = state.users.filter((user) => user.departmentId === selectedDepartment?.id);
  const childDepartments = state.departments.filter((department) => department.parentId === selectedDepartment?.id);
  const selectedModules = new Set(
    selectedDepartment?.id === 'dept-knowledge'
      ? ['知识建设', '知识审核', 'AI 助手']
      : selectedDepartment?.id === 'dept-risk'
        ? ['客户资料', '渠道配置', '审计日志', '数据分析']
        : selectedDepartment?.id === 'dept-after-sales'
          ? ['会话中心', '接管队列', '知识建设']
          : ['角色权限', '客户资料', '会话中心', '数据分析'],
  );
  const riskyRows = state.permissionRows.filter(
    (row) => (row.riskLevel === 'high' || row.riskLevel === 'medium') && selectedModules.has(row.module),
  );
  const actorNames = new Set(departmentUsers.map((user) => user.name));
  const recentPermissionChanges = state.auditLogs.filter(
    (log) =>
      (log.action.includes('权限') || log.action.includes('数据范围')) &&
      (actorNames.has(log.actor) || log.summary.includes(selectedDepartment?.name ?? '')),
  );
  const visibleChanges = recentPermissionChanges.length > 0 ? recentPermissionChanges : state.auditLogs.filter((log) => log.action.includes('权限') || log.action.includes('数据范围')).slice(0, 2);

  return (
    <section className="page-stack">
      <div className="page-header enterprise-page-header">
        <div>
          <p className="eyebrow">企业治理 / 组织权限</p>
          <h2 className="page-title">组织与权限</h2>
          <p className="page-description">从部门树进入用户、角色、权限矩阵和数据范围治理。</p>
        </div>
        <button className="btn btn-primary" type="button" onClick={() => dispatch({ type: 'navigate', route: '/enterprise/users' })}>
          <UsersRound size={16} aria-hidden="true" />
          用户管理
        </button>
      </div>

      <div className="tab-bar">
        {secondaryNav.map((item) => (
          <button className="enterprise-route-pill" type="button" key={item.label} onClick={() => dispatch({ type: 'navigate', route: item.route })}>
            {item.label}
          </button>
        ))}
      </div>

      <div className="split-detail">
        <aside className="card page-stack">
          <div className="card-header">
            <div>
              <h3 className="card-title">部门树</h3>
              <p className="card-kicker">点击部门查看范围</p>
            </div>
            <GitBranch size={18} aria-hidden="true" />
          </div>
          <div className="card-stack">
            {state.departments.map((department) => (
              <button
                className={`sidebar-link org-tree-node ${department.id === selectedDepartment?.id ? 'is-active' : ''}`}
                type="button"
                key={department.id}
                onClick={() => setSelectedDepartmentId(department.id)}
              >
                <span>{department.parentId ? '└' : '●'}</span>
                <span>{department.name}</span>
                <span className="meta">{department.memberCount}</span>
              </button>
            ))}
          </div>
        </aside>

        <div className="page-stack">
          <div className="grid three">
            <MetricCard label="部门成员" value={departmentUsers.length} hint={selectedDepartment?.name} icon={<UsersRound size={17} />} />
            <MetricCard label="下级部门" value={childDepartments.length} hint="继承数据范围" tone="info" icon={<GitBranch size={17} />} />
            <MetricCard label="权限风险" value={riskyRows.length} hint="中高风险权限项" tone="warning" icon={<ShieldCheck size={17} />} onClick={() => dispatch({ type: 'navigate', route: '/enterprise/permissions' })} />
          </div>

          <section className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">风险摘要</h3>
                <p className="card-kicker">{selectedDepartment?.name} / 数据范围检查</p>
              </div>
              <RiskBadge level={riskyRows.some((row) => row.riskLevel === 'high') ? 'high' : 'medium'} />
            </div>
            <div className="risk-panel">
              当前共有 {riskyRows.length} 个中高风险权限项，重点关注角色权限修改、客户手机号可见性和渠道密钥查看。
            </div>
          </section>

          <EnterpriseTable ariaLabel="近期权限变更">
            <thead>
              <tr>
                <th>对象</th>
                <th>动作</th>
                <th>摘要</th>
                <th>风险</th>
              </tr>
            </thead>
            <tbody>
              {visibleChanges.slice(0, 6).map((log) => (
                <tr key={log.id}>
                  <td>{log.target}</td>
                  <td>{log.action}</td>
                  <td>{log.summary}</td>
                  <td><RiskBadge level={log.riskLevel} /></td>
                </tr>
              ))}
            </tbody>
          </EnterpriseTable>
        </div>
      </div>
    </section>
  );
}

import { UsersRound } from 'lucide-react';
import { EnterpriseTable } from '../components/EnterpriseTable';
import { MetricCard } from '../components/MetricCard';
import { RiskBadge } from '../components/RiskBadge';
import { StatusBadge } from '../components/StatusBadge';
import { useAppStore } from '../store';
import type { RoleId } from '../types';

const scopeLabels = {
  'all-tenants': '全部租户',
  tenant: '当前租户',
  'department-tree': '本部门及下级',
  department: '本部门',
  self: '仅本人',
  custom: '自定义范围',
};

export function UsersPage() {
  const { state, dispatch } = useAppStore();
  const activeUsers = state.users.filter((user) => user.status === 'active').length;
  const disabledUsers = state.users.length - activeUsers;

  function roleName(roleId: RoleId) {
    return state.roles.find((role) => role.id === roleId)?.name ?? roleId;
  }

  function roleScope(roleId: RoleId) {
    const role = state.roles.find((item) => item.id === roleId);
    return role ? scopeLabels[role.dataScope] : '未知范围';
  }

  return (
    <section className="page-stack">
      <div className="page-header enterprise-page-header">
        <div>
          <p className="eyebrow">企业治理 / 用户</p>
          <h2 className="page-title">用户管理</h2>
          <p className="page-description">查看企业成员、部门归属、角色绑定、数据范围和登录状态。</p>
        </div>
        <button className="btn btn-secondary" type="button" onClick={() => dispatch({ type: 'navigate', route: '/enterprise/org' })}>
          <UsersRound size={16} aria-hidden="true" />
          组织权限
        </button>
      </div>

      <div className="grid three">
        <MetricCard label="成员总数" value={state.users.length} hint="企业与平台演示成员" icon={<UsersRound size={17} />} />
        <MetricCard label="启用成员" value={activeUsers} hint="可登录账号" tone="success" />
        <MetricCard label="停用成员" value={disabledUsers} hint="不可登录账号" tone="warning" />
      </div>

      <EnterpriseTable ariaLabel="用户列表" minWidth={920}>
        <thead>
          <tr>
            <th>姓名</th>
            <th>部门</th>
            <th>角色</th>
            <th>状态</th>
            <th>数据范围</th>
            <th>最后登录</th>
          </tr>
        </thead>
        <tbody>
          {state.users.map((user) => {
            const department = state.departments.find((item) => item.id === user.departmentId);
            const highestRisk = user.roleIds.some((roleId) => state.roles.find((role) => role.id === roleId)?.riskLevel === 'high')
              ? 'high'
              : user.roleIds.some((roleId) => state.roles.find((role) => role.id === roleId)?.riskLevel === 'medium')
                ? 'medium'
                : 'low';

            return (
              <tr key={user.id}>
                <td>
                  <strong>{user.name}</strong>
                  <p className="meta">{user.email}</p>
                </td>
                <td>{department?.name ?? user.departmentId}</td>
                <td>
                  <div className="button-row">
                    {user.roleIds.map((roleId) => (
                      <button className="badge badge-info" type="button" key={roleId} onClick={() => dispatch({ type: 'navigate', route: { name: 'role-detail', roleId } })}>
                        {roleName(roleId)}
                      </button>
                    ))}
                  </div>
                </td>
                <td><StatusBadge status={user.status} /></td>
                <td>{user.roleIds.map(roleScope).join(' / ')}</td>
                <td>
                  <RiskBadge level={highestRisk} />
                  <p className="meta">{user.lastLogin}</p>
                </td>
              </tr>
            );
          })}
        </tbody>
      </EnterpriseTable>
    </section>
  );
}

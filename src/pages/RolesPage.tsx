import { EnterpriseTable } from '../components/EnterpriseTable';
import { RiskBadge } from '../components/RiskBadge';
import { useAppStore } from '../store';
import type { DataScope, RoleDefinition, RoleId } from '../types';

const roleTypeLabels: Record<RoleDefinition['type'], string> = {
  platform: '平台级',
  enterprise: '企业级',
  department: '部门级',
  frontline: '一线执行',
};

const dataScopeLabels: Record<DataScope, string> = {
  'all-tenants': '全平台企业',
  tenant: '本企业',
  'department-tree': '本部门及下级',
  department: '本部门',
  self: '仅本人',
  custom: '自定义范围',
};

function latestRoleChange(roleId: RoleId, roleName: string, auditLogs: ReturnType<typeof useAppStore>['state']['auditLogs']) {
  return auditLogs.find((log) => log.roleId === roleId || log.target === roleName)?.summary ?? '暂无最近变更';
}

export function RolesPage() {
  const { state, dispatch } = useAppStore();

  return (
    <section className="page-stack">
      <div className="page-header enterprise-page-header">
        <div>
          <p className="eyebrow">角色治理 / Role Governance</p>
          <h2 className="page-title">角色与权限边界</h2>
          <p className="page-description">从一个列表进入角色详情、预览菜单和数据范围，并对非系统角色做停用演练。</p>
        </div>
        <div className="button-row">
          <button className="btn btn-secondary" type="button" onClick={() => dispatch({ type: 'navigate', route: '/enterprise/permissions' })}>
            打开权限矩阵
          </button>
          <button className="btn btn-primary" type="button" onClick={() => dispatch({ type: 'toast', toast: { message: '已生成新角色草稿', tone: 'info' } })}>
            新建角色
          </button>
        </div>
      </div>

      <div className="grid three">
        <article className="card">
          <p className="card-kicker">角色总数</p>
          <h3 className="card-title">{state.roles.length} 个</h3>
          <p className="page-description">覆盖平台、企业、部门和一线客服。</p>
        </article>
        <article className="card">
          <p className="card-kicker">高风险角色</p>
          <h3 className="card-title">{state.roles.filter((role) => role.riskLevel === 'high').length} 个</h3>
          <p className="page-description">涉及租户、权限或全量数据能力。</p>
        </article>
        <article className="card">
          <p className="card-kicker">绑定成员</p>
          <h3 className="card-title">{state.users.filter((user) => user.roleIds.length > 0).length} 人</h3>
          <p className="page-description">角色绑定会影响菜单与数据范围。</p>
        </article>
      </div>

      <section className="card page-stack">
        <div>
          <h3 className="card-title">角色清单</h3>
          <p className="page-description">点击详情查看七类配置；点击预览会进入该角色看到的后台。</p>
        </div>
        <EnterpriseTable minWidth={980} ariaLabel="角色治理列表">
          <thead>
            <tr>
              <th>角色名称</th>
              <th>类型</th>
              <th>绑定用户</th>
              <th>数据范围</th>
              <th>风险</th>
              <th>最近变更</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {state.roles.map((role) => {
              const boundUsers = state.users.filter((user) => user.roleIds.includes(role.id));
              const canDisable = role.type === 'frontline';

              return (
                <tr key={role.id}>
                  <td>
                    <strong>{role.name}</strong>
                    <p className="table-subtext">{role.description}</p>
                  </td>
                  <td>{roleTypeLabels[role.type]}</td>
                  <td>{boundUsers.map((user) => user.name).join('、') || `${role.boundUsers} 人`}</td>
                  <td>{dataScopeLabels[role.dataScope]}</td>
                  <td>
                    <RiskBadge level={role.riskLevel} />
                  </td>
                  <td>{latestRoleChange(role.id, role.name, state.auditLogs)}</td>
                  <td>
                    <div className="button-row">
                      <button className="btn btn-secondary" type="button" onClick={() => dispatch({ type: 'navigate', route: { name: 'role-detail', roleId: role.id } })}>
                        详情
                      </button>
                      <button className="btn btn-ghost" type="button" onClick={() => dispatch({ type: 'enter-role-preview', roleId: role.id, returnTo: state.route })}>
                        预览
                      </button>
                      <button className="btn btn-ghost" type="button" onClick={() => dispatch({ type: 'toast', toast: { message: `已复制「${role.name}」为新角色草稿`, tone: 'success' } })}>
                        复制
                      </button>
                      <button
                        className="btn btn-secondary"
                        type="button"
                        disabled={!canDisable}
                        title={canDisable ? '模拟停用非系统角色' : '系统内置角色不可停用'}
                        onClick={() => dispatch({ type: 'toast', toast: { message: `已模拟停用「${role.name}」`, tone: 'info' } })}
                      >
                        停用
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </EnterpriseTable>
      </section>
    </section>
  );
}

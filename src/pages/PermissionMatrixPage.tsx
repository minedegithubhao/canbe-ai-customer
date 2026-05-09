import { useMemo, useState } from 'react';
import { EnterpriseTable } from '../components/EnterpriseTable';
import { PermissionBadge } from '../components/PermissionBadge';
import { RiskBadge } from '../components/RiskBadge';
import { useAppStore } from '../store';
import type { PermissionMatrixRow, PermissionState, RiskLevel, RoleId } from '../types';

const permissionCycle: PermissionState[] = ['deny', 'masked', 'self-only', 'department-only', 'approval', 'allow', 'full'];
const roleOrder: RoleId[] = ['platform-admin', 'enterprise-admin', 'department-lead', 'agent'];

function nextPermissionState(current: PermissionState) {
  const index = permissionCycle.indexOf(current);
  return permissionCycle[(index + 1) % permissionCycle.length];
}

function rowRisk(row: PermissionMatrixRow): RiskLevel {
  return row.riskLevel ?? 'low';
}

export function PermissionMatrixPage() {
  const { state, dispatch } = useAppStore();
  const [moduleFilter, setModuleFilter] = useState('全部模块');
  const [riskFilter, setRiskFilter] = useState<'all' | RiskLevel>('all');
  const [selectedRowId, setSelectedRowId] = useState(state.permissionRows.find((row) => row.riskLevel === 'high')?.id ?? state.permissionRows[0]?.id);
  const [selectedRoleId, setSelectedRoleId] = useState<RoleId>('enterprise-admin');
  const modules = ['全部模块', ...Array.from(new Set(state.permissionRows.map((row) => row.module)))];
  const roles = roleOrder.map((roleId) => state.roles.find((role) => role.id === roleId)).filter(Boolean);
  const filteredRows = useMemo(
    () =>
      state.permissionRows.filter((row) => {
        const moduleMatches = moduleFilter === '全部模块' || row.module === moduleFilter;
        const riskMatches = riskFilter === 'all' || rowRisk(row) === riskFilter;
        return moduleMatches && riskMatches;
      }),
    [moduleFilter, riskFilter, state.permissionRows],
  );
  const selectedRow = state.permissionRows.find((row) => row.id === selectedRowId) ?? filteredRows[0] ?? state.permissionRows[0];
  const selectedRole = state.roles.find((role) => role.id === selectedRoleId);
  const selectedState = selectedRow?.states[selectedRoleId];

  return (
    <section className="page-stack">
      <div className="page-header enterprise-page-header">
        <div>
          <p className="eyebrow">权限矩阵 / Permission Matrix</p>
          <h2 className="page-title">角色 × 动作权限矩阵</h2>
          <p className="page-description">用一张矩阵查看所有关键动作在不同角色下的授权、审批、脱敏和数据范围。</p>
        </div>
        <button className="btn btn-secondary" type="button" onClick={() => dispatch({ type: 'navigate', route: '/enterprise/roles' })}>
          返回角色治理
        </button>
      </div>

      <div className="toolbar">
        <label className="field compact-field">
          <span>模块</span>
          <select className="select" value={moduleFilter} onChange={(event) => setModuleFilter(event.target.value)}>
            {modules.map((module) => (
              <option key={module} value={module}>
                {module}
              </option>
            ))}
          </select>
        </label>
        <label className="field compact-field">
          <span>风险</span>
          <select className="select" value={riskFilter} onChange={(event) => setRiskFilter(event.target.value as 'all' | RiskLevel)}>
            <option value="all">全部风险</option>
            <option value="high">高风险</option>
            <option value="medium">中风险</option>
            <option value="low">低风险</option>
          </select>
        </label>
      </div>

      <div className="split-detail">
        <section className="card page-stack">
          <EnterpriseTable minWidth={980} ariaLabel="权限矩阵表">
            <thead>
              <tr>
                <th>模块</th>
                <th>动作</th>
                {roles.map((role) => (
                  <th key={role?.id}>{role?.name}</th>
                ))}
                <th>风险</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((row) => (
                <tr key={row.id}>
                  <td>{row.module}</td>
                  <td>{row.action}</td>
                  {roles.map((role) =>
                    role ? (
                      <td key={role.id}>
                        <button
                          className="btn btn-ghost"
                          type="button"
                          onClick={() => {
                            setSelectedRowId(row.id);
                            setSelectedRoleId(role.id);
                          }}
                        >
                          <PermissionBadge state={row.states[role.id]} />
                        </button>
                      </td>
                    ) : null,
                  )}
                  <td>
                    <RiskBadge level={rowRisk(row)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </EnterpriseTable>
        </section>

        <aside className="risk-panel page-stack">
          <div>
            <strong>选中权限详情</strong>
            <p>{selectedRow ? `${selectedRow.module} / ${selectedRow.action}` : '请选择一个矩阵单元格。'}</p>
          </div>
          {selectedRow && selectedRole && selectedState ? (
            <>
              <dl className="enterprise-definition-list">
                <div>
                  <dt>角色</dt>
                  <dd>{selectedRole.name}</dd>
                </div>
                <div>
                  <dt>当前状态</dt>
                  <dd>
                    <PermissionBadge state={selectedState} />
                  </dd>
                </div>
                <div>
                  <dt>风险</dt>
                  <dd>
                    <RiskBadge level={rowRisk(selectedRow)} />
                  </dd>
                </div>
              </dl>
              <p>{selectedRow.riskReason ?? '常规权限项，按角色数据范围和审计规则执行。'}</p>
              <div className="button-row">
                <button
                  className="btn btn-secondary"
                  type="button"
                  onClick={() =>
                    dispatch({
                      type: 'update-permission-state',
                      rowId: selectedRow.id,
                      roleId: selectedRole.id,
                      state: nextPermissionState(selectedState),
                    })
                  }
                >
                  循环调整状态
                </button>
                <button className="btn btn-primary" type="button" onClick={() => dispatch({ type: 'navigate', route: { name: 'role-detail', roleId: selectedRole.id } })}>
                  打开角色详情
                </button>
              </div>
            </>
          ) : null}
        </aside>
      </div>
    </section>
  );
}

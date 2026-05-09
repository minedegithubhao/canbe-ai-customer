import { useMemo, useState } from 'react';
import { EnterpriseTable } from '../components/EnterpriseTable';
import { StatusBadge } from '../components/StatusBadge';
import { useAppStore } from '../store';
import type { DataScope, KnowledgeItem } from '../types';

const statusLabels: Record<KnowledgeItem['status'], string> = {
  draft: '草稿',
  parsing: '解析中',
  failed: '解析失败',
  'pending-review': '待审核',
  published: '已发布',
  rejected: '已驳回',
  withdrawn: '已撤回',
};

const visibilityLabels: Record<DataScope, string> = {
  'all-tenants': '全平台企业',
  tenant: '本企业',
  'department-tree': '本部门及下级',
  department: '本部门',
  self: '仅本人',
  custom: '自定义范围',
};

function statusTone(status: KnowledgeItem['status']) {
  if (status === 'published') return 'success';
  if (status === 'pending-review' || status === 'parsing') return 'warning';
  if (status === 'failed' || status === 'rejected') return 'danger';
  return 'neutral';
}

export function KnowledgeBuildPage() {
  const { state, dispatch } = useAppStore();
  const [departmentFilter, setDepartmentFilter] = useState('全部部门');
  const [categoryFilter, setCategoryFilter] = useState('全部分类');
  const [statusFilter, setStatusFilter] = useState<'all' | KnowledgeItem['status']>('all');
  const [versionPanelId, setVersionPanelId] = useState<string | undefined>();
  const departments = ['全部部门', ...state.departments.map((department) => department.name)];
  const categories = ['全部分类', ...Array.from(new Set(state.knowledge.map((item) => item.category)))];
  const filteredKnowledge = useMemo(
    () =>
      state.knowledge.filter((item) => {
        const department = state.departments.find((entry) => entry.id === item.departmentId);
        const departmentMatches = departmentFilter === '全部部门' || department?.name === departmentFilter;
        const categoryMatches = categoryFilter === '全部分类' || item.category === categoryFilter;
        const statusMatches = statusFilter === 'all' || item.status === statusFilter;
        return departmentMatches && categoryMatches && statusMatches;
      }),
    [categoryFilter, departmentFilter, state.departments, state.knowledge, statusFilter],
  );
  const versionItem = state.knowledge.find((item) => item.id === versionPanelId);

  return (
    <section className="page-stack">
      <div className="page-header enterprise-page-header">
        <div>
          <p className="eyebrow">AI 治理 / 知识建设</p>
          <h2 className="page-title">知识建设</h2>
          <p className="page-description">管理文档分类、部门范围、版本状态和提交审核流程。</p>
        </div>
        <button className="btn btn-primary" type="button" onClick={() => dispatch({ type: 'toast', toast: { message: '已模拟上传知识文档，解析任务已创建', tone: 'success' } })}>
          上传知识
        </button>
      </div>

      <div className="toolbar">
        <label className="field compact-field">
          <span>部门</span>
          <select className="select" value={departmentFilter} onChange={(event) => setDepartmentFilter(event.target.value)}>
            {departments.map((department) => (
              <option key={department} value={department}>
                {department}
              </option>
            ))}
          </select>
        </label>
        <label className="field compact-field">
          <span>分类</span>
          <select className="select" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
        <label className="field compact-field">
          <span>状态</span>
          <select className="select" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as 'all' | KnowledgeItem['status'])}>
            <option value="all">全部状态</option>
            {Object.entries(statusLabels).map(([value, label]) => (
              <option value={value} key={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="split-detail">
        <section className="card page-stack">
          <EnterpriseTable minWidth={980} ariaLabel="知识建设列表">
            <thead>
              <tr>
                <th>知识名称</th>
                <th>部门</th>
                <th>分类</th>
                <th>状态</th>
                <th>版本</th>
                <th>可见范围</th>
                <th>最近更新</th>
                <th>提交人</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredKnowledge.map((item) => {
                const department = state.departments.find((entry) => entry.id === item.departmentId);
                return (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.title}</strong>
                      {item.status === 'failed' ? <p className="table-subtext">解析失败：表格列头无法识别</p> : null}
                    </td>
                    <td>{department?.name ?? item.departmentId}</td>
                    <td>{item.category}</td>
                    <td>
                      <StatusBadge label={statusLabels[item.status]} tone={statusTone(item.status)} />
                    </td>
                    <td>{item.version}</td>
                    <td>{visibilityLabels[item.visibility]}</td>
                    <td>{item.updatedAt}</td>
                    <td>{item.owner}</td>
                    <td>
                      <div className="button-row">
                        <button className="btn btn-ghost" type="button" onClick={() => setVersionPanelId(item.id)}>
                          查看版本
                        </button>
                        {item.status === 'draft' || item.status === 'rejected' ? (
                          <button className="btn btn-secondary" type="button" onClick={() => dispatch({ type: 'submit-knowledge', knowledgeId: item.id })}>
                            提交审核
                          </button>
                        ) : null}
                        {item.status === 'failed' ? (
                          <button className="btn btn-secondary" type="button" onClick={() => dispatch({ type: 'toast', toast: { message: '已重新发起解析任务', tone: 'info' } })}>
                            重试解析
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </EnterpriseTable>
        </section>

        <aside className="risk-panel page-stack">
          <div>
            <strong>版本面板</strong>
            <p>{versionItem ? `${versionItem.title} ${versionItem.version}` : '点击列表中的查看版本。'}</p>
          </div>
          {versionItem ? (
            <>
              <p>当前版本由 {versionItem.owner} 更新，状态为 {statusLabels[versionItem.status]}，可见范围为 {visibilityLabels[versionItem.visibility]}。</p>
              <div className="enterprise-route-list">
                <span className="enterprise-route-pill">{versionItem.version}</span>
                <span className="enterprise-route-pill">上一版 v{Math.max(Number(versionItem.version.replace(/[^\d.]/g, '').split('.')[0]) - 1, 0)}.x</span>
                <span className="enterprise-route-pill">变更摘要</span>
              </div>
            </>
          ) : null}
        </aside>
      </div>
    </section>
  );
}

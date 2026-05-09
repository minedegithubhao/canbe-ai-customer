import { useState } from 'react';
import { EnterpriseTable } from '../components/EnterpriseTable';
import { StatusBadge } from '../components/StatusBadge';
import { useAppStore } from '../store';
import type { MissQuestion } from '../types';

const priorityLabels: Record<MissQuestion['priority'], string> = {
  high: '高',
  medium: '中',
  low: '低',
};

const statusLabels: Record<MissQuestion['status'], string> = {
  unassigned: '待分派',
  'in-progress': '处理中',
  'pending-review': '待审核',
  converted: '已转知识',
  closed: '已关闭',
};

function statusTone(status: MissQuestion['status']) {
  if (status === 'converted') return 'success';
  if (status === 'unassigned' || status === 'pending-review') return 'warning';
  if (status === 'closed') return 'neutral';
  return 'info';
}

export function MissOptimizationPage() {
  const { state, dispatch } = useAppStore();
  const [assignee, setAssignee] = useState('user-qin');
  const [statusFilter, setStatusFilter] = useState<'all' | MissQuestion['status']>('all');
  const currentUser = state.users.find((user) => user.roleIds.includes(state.currentRole));
  const scopedDepartmentIds =
    state.currentRole === 'department-lead' && currentUser
      ? new Set([
          currentUser.departmentId,
          ...state.departments.filter((department) => department.parentId === currentUser.departmentId).map((department) => department.id),
        ])
      : undefined;
  const misses = state.misses.filter((miss) => {
    const scopeMatches = !scopedDepartmentIds || scopedDepartmentIds.has(miss.departmentId);
    const statusMatches = statusFilter === 'all' || miss.status === statusFilter;
    return scopeMatches && statusMatches;
  });

  function userName(userId?: string) {
    return state.users.find((user) => user.id === userId)?.name ?? userId ?? '未分派';
  }

  return (
    <section className="page-stack">
      <div className="page-header enterprise-page-header">
        <div>
          <p className="eyebrow">AI 治理 / 未命中优化</p>
          <h2 className="page-title">未命中优化</h2>
          <p className="page-description">把未回答、低置信和客服反馈转成知识补全任务。</p>
        </div>
        <button className="btn btn-primary" type="button" onClick={() => dispatch({ type: 'navigate', route: '/enterprise/evaluation' })}>
          查看效果诊断
        </button>
      </div>

      <div className="toolbar">
        <label className="field compact-field">
          <span>状态</span>
          <select className="select" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as 'all' | MissQuestion['status'])}>
            <option value="all">全部状态</option>
            {Object.entries(statusLabels).map(([value, label]) => (
              <option value={value} key={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label className="field compact-field">
          <span>负责人</span>
          <select className="select" value={assignee} onChange={(event) => setAssignee(event.target.value)}>
            {state.users.map((user) => (
              <option value={user.id} key={user.id}>
                {user.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <section className="card page-stack">
        <EnterpriseTable minWidth={1080} ariaLabel="未命中问题列表">
          <thead>
            <tr>
              <th>问题</th>
              <th>来源会话</th>
              <th>部门</th>
              <th>AI 助手</th>
              <th>渠道</th>
              <th>频次</th>
              <th>优先级</th>
              <th>状态</th>
              <th>处理人</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {misses.map((miss) => {
              const department = state.departments.find((item) => item.id === miss.departmentId);
              const assistant = state.assistants.find((item) => item.id === miss.assistantId);
              const channel = state.channels.find((item) => item.id === miss.channelId);
              return (
                <tr key={miss.id}>
                  <td>
                    <strong>{miss.question}</strong>
                  </td>
                  <td>{miss.sourceConversationId}</td>
                  <td>{department?.name ?? miss.departmentId}</td>
                  <td>{assistant?.name ?? miss.assistantId}</td>
                  <td>{channel?.name ?? miss.channelId}</td>
                  <td>{miss.frequency}</td>
                  <td>{priorityLabels[miss.priority]}</td>
                  <td>
                    <StatusBadge label={statusLabels[miss.status]} tone={statusTone(miss.status)} />
                  </td>
                  <td>{userName(miss.assignee)}</td>
                  <td>
                    <button className="btn btn-secondary" type="button" disabled={miss.status === 'converted' || miss.status === 'closed'} onClick={() => dispatch({ type: 'create-miss-task', missId: miss.id, assignee })}>
                      生成补全任务
                    </button>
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

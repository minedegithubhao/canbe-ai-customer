import { useMemo, useState } from 'react';
import { EnterpriseTable } from '../components/EnterpriseTable';
import { RiskBadge } from '../components/RiskBadge';
import { StatusBadge } from '../components/StatusBadge';
import { useAppStore } from '../store';
import type { KnowledgeItem } from '../types';

type ReviewTab = 'pending-review' | 'published' | 'rejected' | 'withdrawn' | 'logs';

const tabs: Array<{ id: ReviewTab; label: string }> = [
  { id: 'pending-review', label: '待审核' },
  { id: 'published', label: '已发布' },
  { id: 'rejected', label: '驳回' },
  { id: 'withdrawn', label: '撤回' },
  { id: 'logs', label: '审核记录' },
];

const statusLabels: Record<KnowledgeItem['status'], string> = {
  draft: '草稿',
  parsing: '解析中',
  failed: '解析失败',
  'pending-review': '待审核',
  published: '已发布',
  rejected: '已驳回',
  withdrawn: '已撤回',
};

function statusTone(status: KnowledgeItem['status']) {
  if (status === 'published') return 'success';
  if (status === 'pending-review') return 'warning';
  if (status === 'rejected' || status === 'failed') return 'danger';
  return 'neutral';
}

export function KnowledgeReviewPage() {
  const { state, dispatch } = useAppStore();
  const [activeTab, setActiveTab] = useState<ReviewTab>('pending-review');
  const [rejectReason, setRejectReason] = useState('');
  const [impactId, setImpactId] = useState<string | undefined>();
  const currentUser = state.users.find((user) => user.roleIds.includes(state.currentRole));
  const scopedDepartmentIds = useMemo(() => {
    if (state.currentRole !== 'department-lead' || !currentUser) return undefined;
    const childIds = state.departments.filter((department) => department.parentId === currentUser.departmentId).map((department) => department.id);
    return new Set([currentUser.departmentId, ...childIds]);
  }, [currentUser, state.currentRole, state.departments]);
  const scopedKnowledge = useMemo(
    () => (scopedDepartmentIds ? state.knowledge.filter((item) => scopedDepartmentIds.has(item.departmentId)) : state.knowledge),
    [scopedDepartmentIds, state.knowledge],
  );
  const items = useMemo(() => {
    if (activeTab === 'logs') return [];
    return scopedKnowledge.filter((item) => item.status === activeTab);
  }, [activeTab, scopedKnowledge]);
  const impactItem = scopedKnowledge.find((item) => item.id === impactId);
  const impactedAssistants = impactItem ? state.assistants.filter((assistant) => assistant.knowledgeIds.includes(impactItem.id)) : [];
  const impactedChannels = state.channels.filter((channel) => impactedAssistants.some((assistant) => assistant.id === channel.assistantId));

  function rejectKnowledge(item: KnowledgeItem) {
    if (!rejectReason.trim()) {
      dispatch({ type: 'toast', toast: { message: '请先填写驳回原因', tone: 'error' } });
      return;
    }

    dispatch({ type: 'review-knowledge', knowledgeId: item.id, status: 'rejected', reason: rejectReason.trim() });
    setRejectReason('');
  }

  return (
    <section className="page-stack">
      <div className="page-header enterprise-page-header">
        <div>
          <p className="eyebrow">AI 治理 / 审核发布</p>
          <h2 className="page-title">审核发布</h2>
          <p className="page-description">部门主管可审核本部门知识，企业管理员可查看全企业发布状态。</p>
        </div>
        <button className="btn btn-secondary" type="button" onClick={() => dispatch({ type: 'navigate', route: '/enterprise/knowledge' })}>
          返回知识建设
        </button>
      </div>

      <section className="card page-stack">
        <div className="tab-bar" role="tablist" aria-label="知识审核状态">
          {tabs.map((tab) => (
            <button className={`tab-button ${activeTab === tab.id ? 'active' : ''}`} type="button" role="tab" aria-selected={activeTab === tab.id} key={tab.id} onClick={() => setActiveTab(tab.id)}>
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'logs' ? (
          <EnterpriseTable minWidth={780} ariaLabel="审核记录">
            <thead>
              <tr>
                <th>时间</th>
                <th>操作者</th>
                <th>动作</th>
                <th>对象</th>
                <th>风险</th>
              </tr>
            </thead>
            <tbody>
              {state.auditLogs
                .filter((log) => log.action.includes('知识') || log.summary.includes('知识'))
                .filter((log) => !scopedDepartmentIds || scopedKnowledge.some((item) => item.title === log.target || log.summary.includes(item.title)))
                .map((log) => (
                  <tr key={log.id}>
                    <td>{log.createdAt}</td>
                    <td>{log.actor}</td>
                    <td>{log.action}</td>
                    <td>{log.target}</td>
                    <td>
                      <RiskBadge level={log.riskLevel} />
                    </td>
                  </tr>
                ))}
            </tbody>
          </EnterpriseTable>
        ) : (
          <div className="split-detail">
            <div className="page-stack">
              <label className="field">
                <span>驳回原因</span>
                <textarea className="textarea" value={rejectReason} onChange={(event) => setRejectReason(event.target.value)} placeholder="例如：缺少质检规则、引用资料不足或适用范围不清。" />
              </label>
              <EnterpriseTable minWidth={920} ariaLabel="知识审核列表">
                <thead>
                  <tr>
                    <th>知识名称</th>
                    <th>提交人</th>
                    <th>所属部门</th>
                    <th>影响 AI 助手</th>
                    <th>变更摘要</th>
                    <th>状态</th>
                    <th>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => {
                    const department = state.departments.find((entry) => entry.id === item.departmentId);
                    const assistants = state.assistants.filter((assistant) => assistant.knowledgeIds.includes(item.id));
                    return (
                      <tr key={item.id}>
                        <td>{item.title}</td>
                        <td>{item.owner}</td>
                        <td>{department?.name ?? item.departmentId}</td>
                        <td>{assistants.map((assistant) => assistant.name).join('、') || '暂未绑定'}</td>
                        <td>{item.version} 更新，范围 {item.visibility}</td>
                        <td>
                          <StatusBadge label={statusLabels[item.status]} tone={statusTone(item.status)} />
                        </td>
                        <td>
                          <div className="button-row">
                            <button className="btn btn-ghost" type="button" onClick={() => setImpactId(item.id)}>
                              查看影响
                            </button>
                            {item.status === 'pending-review' ? (
                              <>
                                <button className="btn btn-primary" type="button" onClick={() => dispatch({ type: 'review-knowledge', knowledgeId: item.id, status: 'published' })}>
                                  通过发布
                                </button>
                                <button className="btn btn-secondary" type="button" onClick={() => rejectKnowledge(item)}>
                                  驳回
                                </button>
                              </>
                            ) : null}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </EnterpriseTable>
            </div>

            <aside className="risk-panel page-stack">
              <div>
                <strong>影响范围</strong>
                <p>{impactItem ? impactItem.title : '点击查看影响，确认发布会影响哪些助手和渠道。'}</p>
              </div>
              {impactItem ? (
                <>
                  <p>AI 助手：{impactedAssistants.map((assistant) => assistant.name).join('、') || '暂无绑定'}</p>
                  <p>渠道：{impactedChannels.map((channel) => channel.name).join('、') || '暂无渠道'}</p>
                </>
              ) : null}
            </aside>
          </div>
        )}
      </section>
    </section>
  );
}

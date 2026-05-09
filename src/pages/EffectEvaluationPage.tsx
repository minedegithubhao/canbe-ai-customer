import { useMemo, useState } from 'react';
import { EnterpriseTable } from '../components/EnterpriseTable';
import { MetricCard } from '../components/MetricCard';
import { RiskBadge } from '../components/RiskBadge';
import { useAppStore } from '../store';

export function EffectEvaluationPage() {
  const { state, dispatch } = useAppStore();
  const [departmentFilter, setDepartmentFilter] = useState('全部部门');
  const [assistantFilter, setAssistantFilter] = useState('全部助手');
  const departments = ['全部部门', ...state.departments.map((department) => department.name)];
  const assistants = ['全部助手', ...state.assistants.map((assistant) => assistant.name)];
  const filteredAssistants = useMemo(
    () =>
      state.assistants.filter((assistant) => {
        const department = state.departments.find((item) => item.id === assistant.departmentId);
        const departmentMatches = departmentFilter === '全部部门' || department?.name === departmentFilter;
        const assistantMatches = assistantFilter === '全部助手' || assistant.name === assistantFilter;
        return departmentMatches && assistantMatches;
      }),
    [assistantFilter, departmentFilter, state.assistants, state.departments],
  );
  const avgHitRate = filteredAssistants.length
    ? Math.round(filteredAssistants.reduce((sum, assistant) => sum + assistant.hitRate, 0) / filteredAssistants.length)
    : 0;
  const missedQuestions = state.misses.filter((miss) => {
    const assistant = state.assistants.find((item) => item.id === miss.assistantId);
    return filteredAssistants.some((item) => item.id === assistant?.id);
  });
  const handoffRate = Math.round((state.conversations.filter((conversation) => conversation.status === 'human-handling' || conversation.status === 'queued').length / state.conversations.length) * 100);
  const lowConfidence = state.conversations.filter((conversation) => conversation.hitStatus === 'miss').length;

  return (
    <section className="page-stack">
      <div className="page-header enterprise-page-header">
        <div>
          <p className="eyebrow">AI 治理 / 效果评估</p>
          <h2 className="page-title">效果评估</h2>
          <p className="page-description">按部门、助手、渠道和知识维度诊断命中率、未命中、人工接管和低置信回答。</p>
        </div>
        <button className="btn btn-primary" type="button" onClick={() => dispatch({ type: 'navigate', route: '/enterprise/misses' })}>
          处理未命中
        </button>
      </div>

      <div className="toolbar">
        <label className="field compact-field">
          <span>部门</span>
          <select className="select" value={departmentFilter} onChange={(event) => setDepartmentFilter(event.target.value)}>
            {departments.map((department) => (
              <option value={department} key={department}>
                {department}
              </option>
            ))}
          </select>
        </label>
        <label className="field compact-field">
          <span>助手</span>
          <select className="select" value={assistantFilter} onChange={(event) => setAssistantFilter(event.target.value)}>
            {assistants.map((assistant) => (
              <option value={assistant} key={assistant}>
                {assistant}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid three">
        <MetricCard label="命中率趋势" value={`${avgHitRate}%`} hint="筛选范围内助手平均值" tone={avgHitRate < 75 ? 'danger' : 'success'} />
        <MetricCard label="未命中问题" value={missedQuestions.length} hint="仍需知识补全" tone="warning" onClick={() => dispatch({ type: 'navigate', route: '/enterprise/misses' })} />
        <MetricCard label="人工接管率" value={`${handoffRate}%`} hint="排队或人工处理中会话" tone="info" />
        <MetricCard label="低置信回答" value={lowConfidence} hint="按未命中样本估算" tone="danger" />
        <MetricCard label="已发布知识" value={state.knowledge.filter((item) => item.status === 'published').length} hint="可被 AI 助手引用" tone="success" onClick={() => dispatch({ type: 'navigate', route: '/enterprise/knowledge' })} />
        <MetricCard label="风险渠道" value={state.channels.filter((channel) => channel.status === 'risk').length} hint="需要检查接入策略" tone="warning" />
      </div>

      <div className="grid two enterprise-dashboard-grid">
        <section className="card page-stack">
          <h3 className="card-title">助手效果明细</h3>
          <EnterpriseTable minWidth={720} ariaLabel="助手效果明细">
            <thead>
              <tr>
                <th>助手</th>
                <th>部门</th>
                <th>命中率</th>
                <th>未命中数</th>
                <th>诊断</th>
              </tr>
            </thead>
            <tbody>
              {filteredAssistants.map((assistant) => {
                const department = state.departments.find((item) => item.id === assistant.departmentId);
                const missCount = state.misses.filter((miss) => miss.assistantId === assistant.id).length;
                return (
                  <tr key={assistant.id}>
                    <td>{assistant.name}</td>
                    <td>{department?.name ?? assistant.departmentId}</td>
                    <td>{assistant.hitRate}%</td>
                    <td>{missCount}</td>
                    <td>
                      <RiskBadge level={assistant.hitRate < 75 ? 'high' : assistant.hitRate < 82 ? 'medium' : 'low'} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </EnterpriseTable>
        </section>

        <section className="card page-stack">
          <h3 className="card-title">建议动作</h3>
          <button className="onboarding-step is-clickable" type="button" onClick={() => dispatch({ type: 'navigate', route: '/enterprise/misses' })}>
            <span className="step-marker">1</span>
            <span>
              <span className="step-title">将高频未命中转知识补全任务</span>
              <span className="step-description">优先处理 A 醇搭配、孕期使用、泛红停用。</span>
            </span>
            <span className="badge badge-warning">建议</span>
          </button>
          <button className="onboarding-step is-clickable" type="button" onClick={() => dispatch({ type: 'navigate', route: '/enterprise/assistants' })}>
            <span className="step-marker">2</span>
            <span>
              <span className="step-title">清理助手未发布知识绑定</span>
              <span className="step-description">避免线上回答引用草稿、失败或待审核知识。</span>
            </span>
            <span className="badge badge-danger">风险</span>
          </button>
          <button className="onboarding-step is-clickable" type="button" onClick={() => dispatch({ type: 'navigate', route: '/enterprise/review' })}>
            <span className="step-marker">3</span>
            <span>
              <span className="step-title">发布已审核知识后再评估命中率</span>
              <span className="step-description">发布动作会进入审计记录，并更新 AI 可引用范围。</span>
            </span>
            <span className="badge badge-info">闭环</span>
          </button>
        </section>
      </div>
    </section>
  );
}

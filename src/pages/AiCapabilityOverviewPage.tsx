import { Bot, ClipboardCheck, FileWarning, Gauge, LibraryBig } from 'lucide-react';
import { EnterpriseTable } from '../components/EnterpriseTable';
import { MetricCard } from '../components/MetricCard';
import { RiskBadge } from '../components/RiskBadge';
import { StatusBadge } from '../components/StatusBadge';
import { useAppStore } from '../store';

function percent(value: number) {
  return `${Math.round(value)}%`;
}

export function AiCapabilityOverviewPage() {
  const { state, dispatch } = useAppStore();
  const pendingReviews = state.knowledge.filter((item) => item.status === 'pending-review').length;
  const openMisses = state.misses.filter((item) => item.status !== 'converted' && item.status !== 'closed').length;
  const avgHitRate = state.assistants.reduce((sum, item) => sum + item.hitRate, 0) / state.assistants.length;
  const lowConfidenceAnswers = state.conversations.filter((item) => item.hitStatus === 'miss' || item.status === 'queued').length;
  const riskAssistants = state.assistants.filter((assistant) =>
    assistant.knowledgeIds.some((knowledgeId) => state.knowledge.find((item) => item.id === knowledgeId)?.status !== 'published'),
  );

  return (
    <section className="page-stack">
      <div className="page-header enterprise-page-header">
        <div>
          <p className="eyebrow">AI 治理 / Capability Center</p>
          <h2 className="page-title">AI 能力中心</h2>
          <p className="page-description">把知识建设、审核发布、未命中优化、助手配置和效果评估放在同一条治理链路里。</p>
        </div>
        <div className="button-row">
          <button className="btn btn-secondary" type="button" onClick={() => dispatch({ type: 'navigate', route: '/enterprise/knowledge' })}>
            知识建设
          </button>
          <button className="btn btn-primary" type="button" onClick={() => dispatch({ type: 'navigate', route: '/enterprise/evaluation' })}>
            效果评估
          </button>
        </div>
      </div>

      <div className="grid three">
        <MetricCard label="知识库数量" value={state.knowledge.length} hint="含草稿、审核中与已发布" icon={<LibraryBig size={17} />} onClick={() => dispatch({ type: 'navigate', route: '/enterprise/knowledge' })} />
        <MetricCard label="待审核知识" value={pendingReviews} hint="等待通过或驳回" tone="warning" icon={<ClipboardCheck size={17} />} onClick={() => dispatch({ type: 'navigate', route: '/enterprise/review' })} />
        <MetricCard label="未命中问题" value={openMisses} hint="需要生成知识补全任务" tone="warning" icon={<FileWarning size={17} />} onClick={() => dispatch({ type: 'navigate', route: '/enterprise/misses' })} />
        <MetricCard label="命中率" value={percent(avgHitRate)} hint="全部 AI 助手平均值" tone="success" icon={<Bot size={17} />} onClick={() => dispatch({ type: 'navigate', route: '/enterprise/evaluation' })} />
        <MetricCard label="低置信回答" value={lowConfidenceAnswers} hint="未命中或已排队人工确认" tone="danger" icon={<Gauge size={17} />} onClick={() => dispatch({ type: 'navigate', route: '/enterprise/evaluation' })} />
        <MetricCard label="风险助手" value={riskAssistants.length} hint="绑定了未发布知识" tone="danger" onClick={() => dispatch({ type: 'navigate', route: '/enterprise/assistants' })} />
      </div>

      <div className="grid two enterprise-dashboard-grid">
        <section className="card page-stack">
          <div>
            <h3 className="card-title">诊断提示</h3>
            <p className="page-description">点击提示进入对应诊断页面。</p>
          </div>
          <div className="card-stack">
            <button className="onboarding-step is-clickable" type="button" onClick={() => dispatch({ type: 'navigate', route: '/enterprise/evaluation' })}>
              <span className="step-marker">1</span>
              <span>
                <span className="step-title">合规问答助手命中率偏低</span>
                <span className="step-description">命中率 69%，低于 75% 预警线。</span>
              </span>
              <RiskBadge level="high" />
            </button>
            <button className="onboarding-step is-clickable" type="button" onClick={() => dispatch({ type: 'navigate', route: '/enterprise/misses' })}>
              <span className="step-marker">2</span>
              <span>
                <span className="step-title">VIP 客户组覆盖不足</span>
                <span className="step-description">A 醇搭配、孕期使用两个高频问题未沉淀。</span>
              </span>
              <RiskBadge level="medium" />
            </button>
            <button className="onboarding-step is-clickable" type="button" onClick={() => dispatch({ type: 'navigate', route: '/enterprise/assistants' })}>
              <span className="step-marker">3</span>
              <span>
                <span className="step-title">售后助手绑定未发布知识</span>
                <span className="step-description">退换货政策质检版、活动赠品规则仍未发布。</span>
              </span>
              <RiskBadge level="high" />
            </button>
          </div>
        </section>

        <section className="card page-stack">
          <div>
            <h3 className="card-title">AI 助手健康度</h3>
            <p className="page-description">高风险助手需要先处理知识审核或未命中任务。</p>
          </div>
          <EnterpriseTable minWidth={620} ariaLabel="AI 助手健康度">
            <thead>
              <tr>
                <th>助手</th>
                <th>命中率</th>
                <th>状态</th>
                <th>动作</th>
              </tr>
            </thead>
            <tbody>
              {state.assistants.map((assistant) => (
                <tr key={assistant.id}>
                  <td>{assistant.name}</td>
                  <td>{assistant.hitRate}%</td>
                  <td>
                    <StatusBadge status={assistant.status} label={assistant.status === 'risk' ? '风险' : assistant.status === 'enabled' ? '启用' : '停用'} tone={assistant.status === 'risk' ? 'danger' : assistant.status === 'enabled' ? 'success' : 'neutral'} />
                  </td>
                  <td>
                    <button className="btn btn-ghost" type="button" onClick={() => dispatch({ type: 'navigate', route: '/enterprise/assistants' })}>
                      配置
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </EnterpriseTable>
        </section>
      </div>
    </section>
  );
}

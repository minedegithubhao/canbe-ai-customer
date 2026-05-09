import { Bot, ClipboardCheck, FileWarning, ShieldAlert, UsersRound } from 'lucide-react';
import { EnterpriseTable } from '../components/EnterpriseTable';
import { MetricCard } from '../components/MetricCard';
import { RiskBadge } from '../components/RiskBadge';
import { useAppStore } from '../store';
import type { Route } from '../types';

const checklist: Array<{ label: string; route: Route; done: (state: ReturnType<typeof useAppStore>['state']) => boolean }> = [
  { label: '创建企业组织架构', route: '/enterprise/org', done: (state) => state.departments.length > 0 },
  { label: '导入用户', route: '/enterprise/users', done: (state) => state.users.length > 0 },
  { label: '配置角色与权限', route: '/enterprise/roles', done: (state) => state.roles.length >= 4 },
  { label: '配置数据范围', route: '/enterprise/permissions', done: (state) => state.permissionRows.length > 0 },
  { label: '上传并发布知识库', route: '/enterprise/knowledge', done: (state) => state.knowledge.some((item) => item.status === 'published') },
  { label: '配置 AI 助手', route: '/enterprise/assistants', done: (state) => state.assistants.some((item) => item.status === 'enabled') },
  { label: '绑定渠道', route: '/enterprise/channels', done: (state) => state.channels.some((item) => item.status === 'connected') },
  { label: '完成安全策略', route: '/enterprise/settings', done: (state) => state.auditLogs.some((item) => item.riskLevel === 'high') },
  { label: '完成试运行', route: '/enterprise/channels', done: (state) => state.conversations.length > 0 },
];

export function EnterpriseOverviewPage() {
  const { state, dispatch } = useAppStore();
  const permissionRiskCount = state.permissionRows.filter((row) => row.riskLevel === 'high').length;
  const pendingKnowledge = state.knowledge.filter((item) => item.status === 'pending-review').length;
  const openMisses = state.misses.filter((item) => item.status === 'unassigned' || item.status === 'in-progress').length;
  const avgHitRate = Math.round(state.assistants.reduce((sum, item) => sum + item.hitRate, 0) / state.assistants.length);
  const healthyKnowledge = state.knowledge.filter((item) => item.status === 'published').length;
  const handoffRate = Math.round((state.conversations.filter((item) => item.status === 'human-handling').length / state.conversations.length) * 100);

  return (
    <section className="page-stack">
      <div className="page-header enterprise-page-header">
        <div>
          <p className="eyebrow">企业管理员</p>
          <h2 className="page-title">企业总览</h2>
          <p className="page-description">从组织权限、AI 能力、知识治理和客服运营四个方向检查上线准备度。</p>
        </div>
        <button className="btn btn-primary" type="button" onClick={() => dispatch({ type: 'navigate', route: '/enterprise/org' })}>
          <UsersRound size={16} aria-hidden="true" />
          进入组织治理
        </button>
      </div>

      <div className="grid three">
        <MetricCard label="权限风险" value={permissionRiskCount} hint="高风险权限项" tone="danger" icon={<ShieldAlert size={17} />} onClick={() => dispatch({ type: 'navigate', route: '/enterprise/permissions' })} />
        <MetricCard label="待审核知识" value={pendingKnowledge} hint="等待发布或驳回" tone="warning" icon={<ClipboardCheck size={17} />} onClick={() => dispatch({ type: 'navigate', route: '/enterprise/review' })} />
        <MetricCard label="未命中问题" value={openMisses} hint="需要补全知识" tone="warning" icon={<FileWarning size={17} />} onClick={() => dispatch({ type: 'navigate', route: '/enterprise/misses' })} />
        <MetricCard label="AI 命中率" value={`${avgHitRate}%`} hint="全部助手平均值" tone="success" icon={<Bot size={17} />} onClick={() => dispatch({ type: 'navigate', route: '/enterprise/evaluation' })} />
        <MetricCard label="知识健康度" value={`${healthyKnowledge}/${state.knowledge.length}`} hint="已发布知识占比" tone="info" onClick={() => dispatch({ type: 'navigate', route: '/enterprise/knowledge' })} />
        <MetricCard label="人工接管率" value={`${handoffRate}%`} hint="当前样本会话" tone="info" onClick={() => dispatch({ type: 'navigate', route: '/enterprise/handoff' })} />
      </div>

      <div className="grid two enterprise-dashboard-grid">
        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">上线准备清单</h3>
              <p className="card-kicker">按企业管理员路径推进</p>
            </div>
            <ClipboardCheck size={18} aria-hidden="true" />
          </div>
          <div className="card-stack">
            {checklist.map((item) => {
              const done = item.done(state);
              return (
                <button className="onboarding-step is-clickable" type="button" key={item.label} onClick={() => dispatch({ type: 'navigate', route: item.route })}>
                  <span className={`step-marker ${done ? 'is-complete' : ''}`}>{done ? '✓' : '·'}</span>
                  <span>
                    <span className="step-title">{item.label}</span>
                    <span className="step-description">{done ? '已具备基础数据' : '继续配置'}</span>
                  </span>
                  <span className={`badge ${done ? 'badge-success' : 'badge-warning'}`}>{done ? '完成' : '待办'}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">近期风险</h3>
              <p className="card-kicker">权限、知识和渠道相关审计</p>
            </div>
            <ShieldAlert size={18} aria-hidden="true" />
          </div>
          <EnterpriseTable ariaLabel="近期风险" minWidth={560}>
            <thead>
              <tr>
                <th>对象</th>
                <th>动作</th>
                <th>风险</th>
              </tr>
            </thead>
            <tbody>
              {state.auditLogs.slice(0, 5).map((log) => (
                <tr key={log.id}>
                  <td>{log.target}</td>
                  <td>{log.action}</td>
                  <td><RiskBadge level={log.riskLevel} /></td>
                </tr>
              ))}
            </tbody>
          </EnterpriseTable>
        </section>
      </div>
    </section>
  );
}

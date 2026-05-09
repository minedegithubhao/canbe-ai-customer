import { AlertTriangle, Building2, Database, MessageSquareText, ScrollText } from 'lucide-react';
import { EnterpriseTable } from '../components/EnterpriseTable';
import { MetricCard } from '../components/MetricCard';
import { RiskBadge } from '../components/RiskBadge';
import { useAppStore } from '../store';

export function PlatformOverviewPage() {
  const { state, dispatch } = useAppStore();
  const activeTenants = state.tenants.filter((tenant) => tenant.status === 'active').length;
  const conversationsUsed = state.tenants.reduce((sum, tenant) => sum + tenant.conversationsUsed, 0);
  const knowledgeUsedMb = state.tenants.reduce((sum, tenant) => sum + tenant.knowledgeUsedMb, 0);
  const platformLogs = state.auditLogs.filter((log) => log.dataScope === 'all-tenants' || log.roleId === 'platform-admin');

  return (
    <section className="page-stack">
      <div className="page-header enterprise-page-header">
        <div>
          <p className="eyebrow">平台超级管理员</p>
          <h2 className="page-title">平台总览</h2>
          <p className="page-description">跨企业查看租户状态、套餐使用量和平台级操作风险。</p>
        </div>
        <button className="btn btn-primary" type="button" onClick={() => dispatch({ type: 'navigate', route: '/platform/tenants' })}>
          <Building2 size={16} aria-hidden="true" />
          查看租户
        </button>
      </div>

      <div className="grid four">
        <MetricCard label="企业总数" value={state.tenants.length} hint="平台内全部租户" icon={<Building2 size={17} />} onClick={() => dispatch({ type: 'navigate', route: '/platform/tenants' })} />
        <MetricCard label="活跃企业" value={activeTenants} hint={`${state.tenants.length - activeTenants} 家非活跃`} tone="success" icon={<Database size={17} />} onClick={() => dispatch({ type: 'navigate', route: '/platform/tenants' })} />
        <MetricCard label="累计会话" value={conversationsUsed.toLocaleString('zh-CN')} hint="按租户用量汇总" tone="info" icon={<MessageSquareText size={17} />} onClick={() => dispatch({ type: 'navigate', route: '/platform/tenants' })} />
        <MetricCard label="知识容量" value={`${Math.round(knowledgeUsedMb / 1024)} GB`} hint={`${knowledgeUsedMb.toLocaleString('zh-CN')} MB 已使用`} tone="warning" icon={<Database size={17} />} onClick={() => dispatch({ type: 'navigate', route: '/platform/tenants' })} />
      </div>

      <div className="grid two enterprise-dashboard-grid">
        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">平台告警</h3>
              <p className="card-kicker">需要平台管理员关注的租户状态</p>
            </div>
            <AlertTriangle size={18} aria-hidden="true" />
          </div>
          <div className="card-stack">
            {state.tenants
              .filter((tenant) => tenant.status !== 'active')
              .map((tenant) => (
                <article className="risk-panel" key={tenant.id}>
                  <strong>{tenant.name}</strong>
                  <p className="page-description">
                    当前状态为 {tenant.status}，套餐 {tenant.plan}，知识容量已使用 {tenant.knowledgeUsedMb} MB。
                  </p>
                </article>
              ))}
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">最近平台日志</h3>
              <p className="card-kicker">平台级操作和跨租户审计</p>
            </div>
            <ScrollText size={18} aria-hidden="true" />
          </div>
          <div className="card-stack">
            {platformLogs.slice(0, 4).map((log) => (
              <article className="notification-item" key={log.id}>
                <div className="card-header">
                  <p className="notification-title">{log.action}</p>
                  <RiskBadge level={log.riskLevel} />
                </div>
                <p className="notification-body">{log.summary}</p>
                <span className="meta">{log.createdAt}</span>
              </article>
            ))}
          </div>
        </section>
      </div>

      <EnterpriseTable ariaLabel="租户用量概览">
        <thead>
          <tr>
            <th>企业</th>
            <th>状态</th>
            <th>套餐</th>
            <th>会话用量</th>
            <th>知识容量</th>
          </tr>
        </thead>
        <tbody>
          {state.tenants.map((tenant) => (
            <tr key={tenant.id}>
              <td>{tenant.name}</td>
              <td>{tenant.status}</td>
              <td>{tenant.plan}</td>
              <td>{tenant.conversationsUsed.toLocaleString('zh-CN')}</td>
              <td>{tenant.knowledgeUsedMb.toLocaleString('zh-CN')} MB</td>
            </tr>
          ))}
        </tbody>
      </EnterpriseTable>
    </section>
  );
}

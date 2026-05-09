import { useState } from 'react';
import { Building2, Eye, Power } from 'lucide-react';
import { EnterpriseTable } from '../components/EnterpriseTable';
import { MetricCard } from '../components/MetricCard';
import { RiskBadge } from '../components/RiskBadge';
import { useAppStore } from '../store';
import type { Tenant } from '../types';

const statusLabels: Record<Tenant['status'], string> = {
  active: '服务中',
  trial: '试用中',
  paused: '已暂停',
};

const planLabels: Record<Tenant['plan'], string> = {
  basic: '基础版',
  pro: '专业版',
  enterprise: '企业版',
};

export function TenantsPage() {
  const { state, dispatch } = useAppStore();
  const [selectedTenantId, setSelectedTenantId] = useState(state.tenants[0]?.id);
  const selectedTenant = state.tenants.find((tenant) => tenant.id === selectedTenantId) ?? state.tenants[0];
  const activeCount = state.tenants.filter((tenant) => tenant.status === 'active').length;

  return (
    <section className="page-stack">
      <div className="page-header enterprise-page-header">
        <div>
          <p className="eyebrow">平台运营 / 租户</p>
          <h2 className="page-title">租户管理</h2>
          <p className="page-description">查看企业状态、套餐、管理员和资源使用量，并模拟启停企业。</p>
        </div>
        <button className="btn btn-secondary" type="button" onClick={() => dispatch({ type: 'navigate', route: '/platform' })}>
          <Building2 size={16} aria-hidden="true" />
          回平台总览
        </button>
      </div>

      <div className="grid three">
        <MetricCard label="租户总数" value={state.tenants.length} hint="平台内全部企业" icon={<Building2 size={17} />} />
        <MetricCard label="服务中" value={activeCount} hint="当前可正常使用" tone="success" />
        <MetricCard label="非活跃" value={state.tenants.length - activeCount} hint="试用或暂停状态" tone="warning" />
      </div>

      <div className="split-detail">
        <EnterpriseTable ariaLabel="租户列表" minWidth={820}>
          <thead>
            <tr>
              <th>名称</th>
              <th>状态</th>
              <th>套餐</th>
              <th>管理员</th>
              <th>会话</th>
              <th>知识</th>
              <th>开通日期</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {state.tenants.map((tenant) => (
              <tr key={tenant.id}>
                <td>{tenant.name}</td>
                <td>{statusLabels[tenant.status]}</td>
                <td>{planLabels[tenant.plan]}</td>
                <td>{tenant.adminName}</td>
                <td>{tenant.conversationsUsed.toLocaleString('zh-CN')}</td>
                <td>{tenant.knowledgeUsedMb.toLocaleString('zh-CN')} MB</td>
                <td>{tenant.openedAt}</td>
                <td>
                  <div className="button-row">
                    <button className="icon-button" type="button" aria-label={`查看 ${tenant.name}`} onClick={() => setSelectedTenantId(tenant.id)}>
                      <Eye size={16} aria-hidden="true" />
                    </button>
                    <button className="icon-button" type="button" aria-label={`${tenant.status === 'paused' ? '恢复' : '停用'} ${tenant.name}`} onClick={() => dispatch({ type: 'toggle-tenant-status', tenantId: tenant.id })}>
                      <Power size={16} aria-hidden="true" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </EnterpriseTable>

        <aside className="card page-stack">
          <div className="card-header">
            <div>
              <h3 className="card-title">{selectedTenant?.name ?? '未选择租户'}</h3>
              <p className="card-kicker">租户详情</p>
            </div>
            {selectedTenant?.status === 'paused' ? <RiskBadge level="medium" /> : <RiskBadge level="low" />}
          </div>

          {selectedTenant ? (
            <dl className="enterprise-definition-list">
              <div>
                <dt>状态</dt>
                <dd>{statusLabels[selectedTenant.status]}</dd>
              </div>
              <div>
                <dt>套餐</dt>
                <dd>{planLabels[selectedTenant.plan]}</dd>
              </div>
              <div>
                <dt>管理员</dt>
                <dd>{selectedTenant.adminName}</dd>
              </div>
              <div>
                <dt>会话用量</dt>
                <dd>{selectedTenant.conversationsUsed.toLocaleString('zh-CN')}</dd>
              </div>
              <div>
                <dt>知识容量</dt>
                <dd>{selectedTenant.knowledgeUsedMb.toLocaleString('zh-CN')} MB</dd>
              </div>
            </dl>
          ) : null}
        </aside>
      </div>
    </section>
  );
}

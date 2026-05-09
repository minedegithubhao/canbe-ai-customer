import { useState } from 'react';
import { CheckCircle2, CreditCard, MessageCircle, ShieldCheck, Zap } from 'lucide-react';
import { Modal } from '../components/Modal';
import { StatusBadge } from '../components/StatusBadge';
import { plans } from '../mockData';
import { useAppStore } from '../store';
import type { Plan, PlanId } from '../types';

const planIcon: Record<PlanId, typeof Zap> = {
  basic: MessageCircle,
  pro: Zap,
  enterprise: ShieldCheck,
};

export function BillingPage() {
  const { state, dispatch } = useAppStore();
  const [contactPlan, setContactPlan] = useState<Plan | null>(null);
  const currentPlan = plans.find((plan) => plan.id === state.currentPlan) ?? plans[0];
  const usagePercent = Math.min(100, Math.round((state.conversations.length / 10000) * 100));
  const knowledgePercent = Math.min(100, Math.round((state.documents.reduce((total, item) => total + item.chunks, 0) / 1000) * 100));

  function activate(plan: Plan) {
    if (plan.id === 'enterprise') {
      setContactPlan(plan);
      return;
    }

    dispatch({ type: 'set-plan', plan: plan.id });
  }

  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <h1 className="page-title">套餐计费</h1>
          <p className="page-description">用演示数据理解套餐差异，不接真实支付。</p>
        </div>
        <StatusBadge tone="info" label={currentPlan.name} showDot={false} />
      </header>

      <section className="grid two">
        <article className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">当前套餐</h2>
              <p className="card-kicker">{currentPlan.name} · {currentPlan.price}</p>
            </div>
            <CreditCard size={18} aria-hidden="true" />
          </div>
          <div className="usage-list">
            <div>
              <div className="button-row" style={{ justifyContent: 'space-between' }}>
                <span>本月对话</span>
                <strong>{state.conversations.length} / 10,000</strong>
              </div>
              <div className="progress-bar"><span style={{ width: `${usagePercent}%` }} /></div>
            </div>
            <div>
              <div className="button-row" style={{ justifyContent: 'space-between' }}>
                <span>知识片段</span>
                <strong>{state.documents.reduce((total, item) => total + item.chunks, 0)} / 1,000</strong>
              </div>
              <div className="progress-bar"><span style={{ width: `${knowledgePercent}%` }} /></div>
            </div>
          </div>
        </article>

        <article className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">价值提示</h2>
              <p className="card-kicker">未命中问题和完整记录是优化知识库的关键。</p>
            </div>
          </div>
          <div className="metric-row">
            <div><strong>{state.agents.length}</strong><span>客服</span></div>
            <div><strong>{state.conversations.filter((item) => item.hitStatus === 'miss').length}</strong><span>未命中</span></div>
            <div><strong>{state.documents.length}</strong><span>文档</span></div>
          </div>
        </article>
      </section>

      <section className="plan-grid">
        {plans.map((plan) => {
          const Icon = planIcon[plan.id];
          const active = plan.id === state.currentPlan;

          return (
            <article className={`plan-card ${active ? 'is-active' : ''}`} key={plan.id}>
              <div className="card-header">
                <div>
                  <Icon size={22} aria-hidden="true" />
                  <h2 className="card-title">{plan.name}</h2>
                  <p className="plan-price">{plan.price}</p>
                </div>
                {active ? <StatusBadge tone="success" label="当前" /> : null}
              </div>
              <div className="plan-limits">
                <span>{plan.agents}</span>
                <span>{plan.conversations}</span>
                <span>{plan.knowledge}</span>
              </div>
              <ul className="feature-list">
                {plan.features.map((feature) => (
                  <li key={feature}>
                    <CheckCircle2 size={15} aria-hidden="true" />
                    {feature}
                  </li>
                ))}
              </ul>
              <button className="btn btn-primary" type="button" disabled={active} onClick={() => activate(plan)}>
                {plan.id === 'enterprise' ? '联系开通' : '模拟开通此套餐'}
              </button>
            </article>
          );
        })}
      </section>

      <Modal
        open={Boolean(contactPlan)}
        title="联系开通企业版"
        onClose={() => setContactPlan(null)}
        footer={
          <>
            <button className="btn btn-secondary" type="button" onClick={() => setContactPlan(null)}>
              稍后再说
            </button>
            <button
              className="btn btn-primary"
              type="button"
              onClick={() => {
                if (contactPlan) {
                  dispatch({ type: 'set-plan', plan: contactPlan.id });
                }
                setContactPlan(null);
              }}
            >
              模拟开通此套餐
            </button>
          </>
        }
      >
        <p className="page-description">
          我们会为 {state.merchant.name} 准备定制客服数量、知识库容量和服务支持。原型中点击确认会直接切换到企业版。
        </p>
      </Modal>
    </div>
  );
}

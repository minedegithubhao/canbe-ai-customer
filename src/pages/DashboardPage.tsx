import { Bot, Code2, FileUp, MessageSquareText, Plus, TrendingUp } from 'lucide-react';
import { OnboardingChecklist, type OnboardingStep } from '../components/OnboardingChecklist';
import { StatusBadge } from '../components/StatusBadge';
import { plans } from '../mockData';
import { useAppStore } from '../store';

export function DashboardPage() {
  const { state, dispatch } = useAppStore();
  const currentPlan = plans.find((plan) => plan.id === state.currentPlan);
  const firstAgent = state.agents[0];
  const readyDocuments = state.documents.filter((document) => document.status === 'ready').length;
  const hitCount = state.conversations.filter((conversation) => conversation.hitStatus === 'hit').length;
  const hitRate = state.conversations.length > 0 ? Math.round((hitCount / state.conversations.length) * 100) : 0;
  const onboardingDone = state.agents.length > 0 && state.documents.length > 0 && Boolean(state.copiedEmbedFor);
  const usagePercent = Math.min(100, Math.round((state.conversations.length / 10000) * 100));

  const steps: OnboardingStep[] = [
    {
      id: 'agent',
      title: '创建第一个 AI 客服',
      description: state.agents.length > 0 ? `${state.agents.length} 个客服已创建` : '设置名称、欢迎语和外观主题。',
      status: state.agents.length > 0 ? 'complete' : 'current',
      actionLabel: state.agents.length > 0 ? '继续管理' : '去创建',
      onClick: () => dispatch({ type: 'navigate', route: state.agents.length > 0 ? '/app/agents' : '/app/agents/new' }),
    },
    {
      id: 'knowledge',
      title: '上传知识文档',
      description: state.documents.length > 0 ? `${readyDocuments} 份文档可用于回答` : '导入产品、物流和售后资料。',
      status: state.documents.length > 0 ? 'complete' : state.agents.length > 0 ? 'current' : 'pending',
      actionLabel: '上传',
      onClick: () => dispatch({ type: 'navigate', route: '/app/knowledge/upload' }),
    },
    {
      id: 'preview',
      title: '预览客服效果',
      description: firstAgent ? `查看 ${firstAgent.name} 的访客端样式。` : '创建客服后即可预览。',
      status: firstAgent ? 'current' : 'pending',
      actionLabel: '预览',
      onClick: firstAgent ? () => dispatch({ type: 'navigate', route: { name: 'agent-embed', agentId: firstAgent.id } }) : undefined,
    },
    {
      id: 'embed',
      title: '安装网页插件',
      description: state.copiedEmbedFor ? '嵌入代码已复制过。' : '复制脚本到官网或店铺页面。',
      status: state.copiedEmbedFor ? 'complete' : firstAgent ? 'current' : 'pending',
      actionLabel: '嵌入',
      onClick: firstAgent ? () => dispatch({ type: 'navigate', route: { name: 'agent-embed', agentId: firstAgent.id } }) : undefined,
    },
  ];

  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <h1 className="page-title">运营概览</h1>
          <p className="page-description">完成上线准备，观察客服、知识库和对话表现。</p>
        </div>
        <div className="button-row">
          <button className="btn btn-secondary" type="button" onClick={() => dispatch({ type: 'navigate', route: '/app/knowledge/upload' })}>
            <FileUp size={16} aria-hidden="true" />
            上传知识
          </button>
          <button className="btn btn-primary" type="button" onClick={() => dispatch({ type: 'navigate', route: '/app/agents/new' })}>
            <Plus size={16} aria-hidden="true" />
            新建客服
          </button>
        </div>
      </header>

      {!onboardingDone ? (
        <OnboardingChecklist title="上线清单" description="按顺序完成这几步，就能把客服放到店铺里试跑。" steps={steps} />
      ) : (
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">上线状态良好</h2>
              <p className="card-kicker">客服、知识库和嵌入代码已经完成基础配置。</p>
            </div>
            <StatusBadge tone="success" label="已完成" />
          </div>
        </section>
      )}

      <section className="grid three">
        <article className="stat-card">
          <p className="card-kicker">AI 客服</p>
          <p className="stat-value">{state.agents.length}</p>
          <span className="meta">可用 {state.agents.filter((agent) => agent.status === 'available').length} 个</span>
        </article>
        <article className="stat-card">
          <p className="card-kicker">知识文档</p>
          <p className="stat-value">{state.documents.length}</p>
          <span className="meta">已解析 {readyDocuments} 份</span>
        </article>
        <article className="stat-card">
          <p className="card-kicker">问答命中率</p>
          <p className="stat-value">{hitRate}%</p>
          <span className="meta">{state.conversations.length} 条对话样本</span>
        </article>
      </section>

      <section className="grid two">
        <article className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">最近对话</h2>
              <p className="card-kicker">优先查看未命中和新问题。</p>
            </div>
            <MessageSquareText size={18} aria-hidden="true" />
          </div>
          <div className="card-stack">
            {state.conversations.slice(0, 4).map((conversation) => (
              <div className="card" style={{ boxShadow: 'none', padding: 12 }} key={conversation.id}>
                <div className="card-header" style={{ marginBottom: 6 }}>
                  <strong>{conversation.question}</strong>
                  <StatusBadge status={conversation.hitStatus} />
                </div>
                <p className="card-kicker">{conversation.createdAt}</p>
              </div>
            ))}
          </div>
        </article>

        <article className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">套餐用量</h2>
              <p className="card-kicker">{currentPlan?.name ?? state.currentPlan} · {currentPlan?.conversations}</p>
            </div>
            <TrendingUp size={18} aria-hidden="true" />
          </div>
          <div className="card-stack">
            <div>
              <div className="button-row" style={{ justifyContent: 'space-between' }}>
                <span className="field-label">本月对话</span>
                <span className="meta">{state.conversations.length} / 10,000</span>
              </div>
              <div style={{ height: 8, borderRadius: 999, background: 'var(--surface-muted)', overflow: 'hidden', marginTop: 8 }}>
                <div style={{ width: `${usagePercent}%`, height: '100%', background: 'var(--brand)' }} />
              </div>
            </div>
            <button className="btn btn-secondary" type="button" onClick={() => dispatch({ type: 'navigate', route: '/app/billing' })}>
              查看套餐
            </button>
          </div>
        </article>
      </section>

      <section className="grid three">
        <button className="card" type="button" onClick={() => dispatch({ type: 'navigate', route: '/app/agents/new' })}>
          <Bot size={20} aria-hidden="true" />
          <h2 className="card-title">创建客服</h2>
          <p className="card-kicker">配置品牌问候语和转人工兜底。</p>
        </button>
        <button className="card" type="button" onClick={() => dispatch({ type: 'navigate', route: '/app/knowledge/upload' })}>
          <FileUp size={20} aria-hidden="true" />
          <h2 className="card-title">导入文档</h2>
          <p className="card-kicker">上传 PDF、MD、TXT 或 DOCX。</p>
        </button>
        <button
          className="card"
          type="button"
          disabled={!firstAgent}
          onClick={() => firstAgent && dispatch({ type: 'navigate', route: { name: 'agent-embed', agentId: firstAgent.id } })}
        >
          <Code2 size={20} aria-hidden="true" />
          <h2 className="card-title">预览嵌入</h2>
          <p className="card-kicker">检查访客端插件和安装代码。</p>
        </button>
      </section>
    </div>
  );
}

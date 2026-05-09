import { useMemo, useState, type FormEvent } from 'react';
import { Save } from 'lucide-react';
import { StatusBadge } from '../components/StatusBadge';
import { useAppStore } from '../store';
import type { Agent } from '../types';

const avatars = ['🌿', '✨', '🧴', '💬'];
const themeColors = ['#276a73', '#c45d4d', '#6f7f52', '#3b6ea8'];

function formatNow() {
  const now = new Date();
  const date = now.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '-');
  const time = now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  return `${date} ${time}`;
}

function makeAgentId() {
  return `agent-${Math.random().toString(36).slice(2, 8)}`;
}

export function AgentFormPage({ agentId }: { agentId?: string }) {
  const { state, dispatch } = useAppStore();
  const editingAgent = useMemo(() => state.agents.find((agent) => agent.id === agentId), [agentId, state.agents]);
  const [name, setName] = useState(editingAgent?.name ?? '');
  const [avatar, setAvatar] = useState(editingAgent?.avatar ?? avatars[0]);
  const [themeColor, setThemeColor] = useState(editingAgent?.themeColor ?? themeColors[0]);
  const [welcome, setWelcome] = useState(editingAgent?.welcome ?? '你好，我是你的 AI 客服。可以帮你查询产品、物流和售后问题。');
  const [fallback, setFallback] = useState(editingAgent?.fallback ?? '这个问题我还不确定，可以联系人工客服继续处理。');
  const [humanPhone, setHumanPhone] = useState(editingAgent?.humanPhone ?? state.merchant.defaultHumanPhone);
  const [submitted, setSubmitted] = useState(false);

  const nameInvalid = submitted && !name.trim();
  const welcomeInvalid = submitted && !welcome.trim();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);

    if (!name.trim() || !welcome.trim()) {
      return;
    }

    const agent: Agent = {
      id: editingAgent?.id ?? makeAgentId(),
      name: name.trim(),
      avatar,
      themeColor,
      welcome: welcome.trim(),
      fallback: fallback.trim() || '这个问题我还不确定，可以联系人工客服继续处理。',
      humanPhone: humanPhone.trim() || undefined,
      status: editingAgent?.status ?? 'available',
      createdAt: editingAgent?.createdAt ?? formatNow(),
    };

    dispatch({ type: 'save-agent', agent, next: editingAgent ? '/app/agents' : '/app/knowledge/upload' });
  }

  if (agentId && !editingAgent) {
    return (
      <section className="empty-state">
        <h1 className="empty-title">未找到客服</h1>
        <p className="empty-copy">该客服可能已被删除。</p>
        <button className="btn btn-secondary" type="button" onClick={() => dispatch({ type: 'navigate', route: '/app/agents' })}>
          返回列表
        </button>
      </section>
    );
  }

  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <h1 className="page-title">{editingAgent ? '编辑 AI 客服' : '新建 AI 客服'}</h1>
          <p className="page-description">配置访客看到的名称、欢迎语、主题和转人工方式。</p>
        </div>
        {editingAgent ? <StatusBadge status={editingAgent.status} /> : <StatusBadge tone="info" label="新客服" />}
      </header>

      <section className="grid two">
        <form className="card form-stack" onSubmit={submit} noValidate>
          <label className="field">
            <span className="field-label">客服名称</span>
            <input className="input" value={name} aria-invalid={nameInvalid} onChange={(event) => setName(event.target.value)} />
            {nameInvalid ? <span className="field-hint" role="alert">请输入客服名称。</span> : null}
          </label>

          <label className="field">
            <span className="field-label">欢迎语</span>
            <textarea className="textarea" value={welcome} aria-invalid={welcomeInvalid} onChange={(event) => setWelcome(event.target.value)} />
            {welcomeInvalid ? <span className="field-hint" role="alert">请输入欢迎语。</span> : null}
          </label>

          <label className="field">
            <span className="field-label">兜底回复</span>
            <textarea className="textarea" value={fallback} onChange={(event) => setFallback(event.target.value)} />
          </label>

          <label className="field">
            <span className="field-label">人工客服电话</span>
            <input className="input" value={humanPhone} onChange={(event) => setHumanPhone(event.target.value)} />
          </label>

          <div className="field">
            <span className="field-label">头像</span>
            <div className="button-row">
              {avatars.map((item) => (
                <button className={`icon-button ${avatar === item ? 'badge-info' : ''}`} type="button" key={item} onClick={() => setAvatar(item)}>
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <span className="field-label">主题色</span>
            <div className="button-row">
              {themeColors.map((color) => (
                <button
                  className="icon-button"
                  type="button"
                  key={color}
                  aria-label={`选择主题色 ${color}`}
                  onClick={() => setThemeColor(color)}
                  style={{ background: color, borderColor: themeColor === color ? 'var(--ink-strong)' : color }}
                />
              ))}
            </div>
          </div>

          <div className="button-row">
            <button className="btn btn-primary" type="submit">
              <Save size={16} aria-hidden="true" />
              保存客服
            </button>
            <button className="btn btn-secondary" type="button" onClick={() => dispatch({ type: 'navigate', route: '/app/agents' })}>
              取消
            </button>
          </div>
        </form>

        <aside className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">实时预览</h2>
              <p className="card-kicker">轻量模拟访客端插件样式。</p>
            </div>
          </div>
          <div className="widget-shell">
            <div className="widget-header" style={{ background: themeColor }}>
              <span className="avatar">{avatar}</span>
              <strong>{name || 'AI 客服'}</strong>
            </div>
            <div className="widget-body">
              <div className="chat-bubble">{welcome || '欢迎语会显示在这里。'}</div>
              <div className="chat-bubble is-user" style={{ background: themeColor }}>敏感肌可以用吗？</div>
              <div className="chat-bubble">{fallback || '兜底回复会显示在这里。'}</div>
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}

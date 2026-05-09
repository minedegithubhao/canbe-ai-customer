import { useEffect, useMemo, useState } from 'react';
import { MessageSquareText, Search } from 'lucide-react';
import { Drawer } from '../components/Drawer';
import { EmptyState } from '../components/EmptyState';
import { StatusBadge } from '../components/StatusBadge';
import { useAppStore } from '../store';
import type { Conversation, HitStatus } from '../types';

export function ConversationsPage() {
  const { state } = useAppStore();
  const [agentId, setAgentId] = useState('all');
  const [status, setStatus] = useState<HitStatus | 'all'>('all');
  const [keyword, setKeyword] = useState('');
  const [selected, setSelected] = useState<Conversation | null>(state.conversations[0] ?? null);

  const conversations = useMemo(() => {
    const normalized = keyword.trim().toLowerCase();

    return state.conversations.filter((conversation) => {
      const matchesAgent = agentId === 'all' || conversation.agentId === agentId;
      const matchesStatus = status === 'all' || conversation.hitStatus === status;
      const searchable = `${conversation.question} ${conversation.answer}`.toLowerCase();
      const matchesKeyword = !normalized || searchable.includes(normalized);
      return matchesAgent && matchesStatus && matchesKeyword;
    });
  }, [agentId, keyword, state.conversations, status]);

  useEffect(() => {
    if (selected && !conversations.some((conversation) => conversation.id === selected.id)) {
      setSelected(null);
    }
  }, [conversations, selected]);

  function agentName(id: string) {
    return state.agents.find((agent) => agent.id === id)?.name ?? '已删除客服';
  }

  function agentHumanPhone(id: string) {
    return state.agents.find((agent) => agent.id === id)?.humanPhone || state.merchant.defaultHumanPhone;
  }

  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <h1 className="page-title">对话记录</h1>
          <p className="page-description">查看访客问题、AI 回答、命中状态和引用片段。</p>
        </div>
        <StatusBadge tone="info" label={`${state.conversations.filter((item) => item.unread).length} 条未读`} showDot />
      </header>

      <section className="card">
        <div className="toolbar">
          <label className="field compact-field">
            <span className="field-label">客服</span>
            <select className="select" value={agentId} onChange={(event) => setAgentId(event.target.value)}>
              <option value="all">全部客服</option>
              {state.agents.map((agent) => (
                <option key={agent.id} value={agent.id}>
                  {agent.name}
                </option>
              ))}
            </select>
          </label>
          <label className="field compact-field">
            <span className="field-label">命中状态</span>
            <select className="select" value={status} onChange={(event) => setStatus(event.target.value as HitStatus | 'all')}>
              <option value="all">全部</option>
              <option value="hit">命中</option>
              <option value="miss">未命中</option>
            </select>
          </label>
          <label className="field compact-field search-field">
            <span className="field-label">关键词</span>
            <span className="input-with-icon">
              <Search size={16} aria-hidden="true" />
              <input value={keyword} placeholder="搜索问题或回答" onChange={(event) => setKeyword(event.target.value)} />
            </span>
          </label>
        </div>
      </section>

      {conversations.length === 0 ? (
        <EmptyState title="没有匹配的对话" description="调整筛选条件，或去示例网站用插件发起一次咨询。" />
      ) : (
        <section className="table-wrap">
          <table className="data-table conversation-table">
            <thead>
              <tr>
                <th>问题</th>
                <th>回答摘要</th>
                <th>状态</th>
                <th>客服</th>
                <th>时间</th>
              </tr>
            </thead>
            <tbody>
              {conversations.map((conversation) => (
                <tr
                  className={`${conversation.unread ? 'is-unread-row' : ''} ${conversation.hitStatus === 'miss' ? 'is-miss-row' : ''}`}
                  key={conversation.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`查看对话详情：${conversation.question}`}
                  onClick={() => setSelected(conversation)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      setSelected(conversation);
                    }
                  }}
                >
                  <td>
                    <div className="conversation-question">
                      {conversation.unread ? <span className="unread-dot" aria-label="未读" /> : null}
                      <strong>{conversation.question}</strong>
                    </div>
                  </td>
                  <td>{conversation.answer.slice(0, 46)}{conversation.answer.length > 46 ? '...' : ''}</td>
                  <td><StatusBadge status={conversation.hitStatus} /></td>
                  <td>{agentName(conversation.agentId)}</td>
                  <td>{conversation.createdAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <Drawer open={Boolean(selected)} title="对话详情" onClose={() => setSelected(null)}>
        {selected ? (
          <div className="card-stack">
            <div className="detail-summary">
              <StatusBadge status={selected.hitStatus} />
              <span className="meta">{agentName(selected.agentId)} · {selected.createdAt}</span>
            </div>

            <section className="message-transcript">
              {selected.messages.map((message) => (
                <article className={`transcript-message is-${message.role}`} key={message.id}>
                  <p>{message.text}</p>
                  <span>{message.timestamp}</span>
                </article>
              ))}
            </section>

            <section className="card" style={{ boxShadow: 'none' }}>
              <div className="card-header">
                <div>
                  <h3 className="card-title">命中片段</h3>
                  <p className="card-kicker">默认折叠展示标题、得分和摘要。</p>
                </div>
                <MessageSquareText size={18} aria-hidden="true" />
              </div>
              {selected.snippets.length === 0 ? (
                <div className="inline-callout">
                  本次未命中知识库，已进入待优化问题列表。人工客服电话：{agentHumanPhone(selected.agentId)}
                </div>
              ) : (
                <div className="snippet-list">
                  {selected.snippets.map((snippet) => (
                    <details key={snippet.title}>
                      <summary>
                        <span>{snippet.title}</span>
                        <strong>{Math.round(snippet.score * 100)}%</strong>
                      </summary>
                      <p>{snippet.summary}</p>
                    </details>
                  ))}
                </div>
              )}
            </section>
          </div>
        ) : null}
      </Drawer>
    </div>
  );
}

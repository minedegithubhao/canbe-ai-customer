import { useMemo, useState } from 'react';
import { Code2, Edit, Eye, Plus, Trash2 } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { Modal } from '../components/Modal';
import { StatusBadge } from '../components/StatusBadge';
import { useAppStore } from '../store';
import type { Agent, AgentStatus } from '../types';

const statusOptions: Array<{ label: string; value: AgentStatus | 'all' }> = [
  { label: '全部状态', value: 'all' },
  { label: '可用', value: 'available' },
  { label: '处理中', value: 'processing' },
  { label: '草稿', value: 'draft' },
  { label: '停用', value: 'disabled' },
];

export function AgentsPage() {
  const { state, dispatch } = useAppStore();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<AgentStatus | 'all'>('all');
  const [agentToDelete, setAgentToDelete] = useState<Agent | null>(null);

  const agents = useMemo(() => {
    return state.agents.filter((agent) => {
      const matchesStatus = status === 'all' || agent.status === status;
      const matchesQuery = agent.name.toLowerCase().includes(query.trim().toLowerCase());
      return matchesStatus && matchesQuery;
    });
  }, [query, state.agents, status]);

  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <h1 className="page-title">AI 客服</h1>
          <p className="page-description">管理客服配置、状态、预览入口和网页嵌入代码。</p>
        </div>
        <button className="btn btn-primary" type="button" onClick={() => dispatch({ type: 'navigate', route: '/app/agents/new' })}>
          <Plus size={16} aria-hidden="true" />
          新建客服
        </button>
      </header>

      <section className="card">
        <div className="toolbar">
          <input className="input" style={{ maxWidth: 320 }} value={query} placeholder="搜索客服名称" onChange={(event) => setQuery(event.target.value)} />
          <select className="select" style={{ maxWidth: 180 }} value={status} onChange={(event) => setStatus(event.target.value as AgentStatus | 'all')}>
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </section>

      {agents.length === 0 ? (
        <EmptyState
          title="没有匹配的客服"
          description="调整筛选条件，或创建一个新的 AI 客服。"
          action={
            <button className="btn btn-primary" type="button" onClick={() => dispatch({ type: 'navigate', route: '/app/agents/new' })}>
              <Plus size={16} aria-hidden="true" />
              新建客服
            </button>
          }
        />
      ) : (
        <section className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>客服</th>
                <th>状态</th>
                <th>知识文档</th>
                <th>创建时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {agents.map((agent) => {
                const documentCount = state.documents.filter((document) => document.agentId === agent.id).length;

                return (
                  <tr key={agent.id}>
                    <td>
                      <div className="button-row">
                        <span className="avatar">{agent.avatar}</span>
                        <div>
                          <strong>{agent.name}</strong>
                          <p className="card-kicker">{agent.welcome}</p>
                        </div>
                      </div>
                    </td>
                    <td><StatusBadge status={agent.status} /></td>
                    <td>{documentCount} 份</td>
                    <td>{agent.createdAt}</td>
                    <td>
                      <div className="button-row">
                        <button className="icon-button" type="button" title="编辑" aria-label="编辑客服" onClick={() => dispatch({ type: 'navigate', route: { name: 'agent-edit', agentId: agent.id } })}>
                          <Edit size={16} aria-hidden="true" />
                        </button>
                        <button className="icon-button" type="button" title="预览" aria-label="预览客服" onClick={() => dispatch({ type: 'navigate', route: { name: 'agent-embed', agentId: agent.id } })}>
                          <Eye size={16} aria-hidden="true" />
                        </button>
                        <button className="icon-button" type="button" title="嵌入" aria-label="查看嵌入代码" onClick={() => dispatch({ type: 'navigate', route: { name: 'agent-embed', agentId: agent.id } })}>
                          <Code2 size={16} aria-hidden="true" />
                        </button>
                        <button className="icon-button" type="button" title="删除" aria-label="删除客服" onClick={() => setAgentToDelete(agent)}>
                          <Trash2 size={16} aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      )}

      <Modal
        open={Boolean(agentToDelete)}
        title="删除 AI 客服"
        onClose={() => setAgentToDelete(null)}
        footer={
          <>
            <button className="btn btn-secondary" type="button" onClick={() => setAgentToDelete(null)}>
              取消
            </button>
            <button
              className="btn btn-danger"
              type="button"
              onClick={() => {
                if (agentToDelete) {
                  dispatch({ type: 'delete-agent', agentId: agentToDelete.id });
                }
                setAgentToDelete(null);
              }}
            >
              删除
            </button>
          </>
        }
      >
        <p className="page-description">
          删除后，与 {agentToDelete?.name} 关联的知识文档和对话记录也会从演示数据中移除。
        </p>
      </Modal>
    </div>
  );
}

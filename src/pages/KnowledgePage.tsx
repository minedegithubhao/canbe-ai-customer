import { useMemo, useState } from 'react';
import { FileUp, RefreshCw, Trash2 } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { StatusBadge } from '../components/StatusBadge';
import { useAppStore } from '../store';
import type { DocumentStatus } from '../types';

const statusOptions: Array<{ label: string; value: DocumentStatus | 'all' }> = [
  { label: '全部状态', value: 'all' },
  { label: '已就绪', value: 'ready' },
  { label: '解析中', value: 'parsing' },
  { label: '已上传', value: 'uploaded' },
  { label: '失败', value: 'failed' },
];

export function KnowledgePage() {
  const { state, dispatch } = useAppStore();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<DocumentStatus | 'all'>('all');
  const [agentId, setAgentId] = useState('all');

  const documents = useMemo(() => {
    return state.documents.filter((document) => {
      const matchesStatus = status === 'all' || document.status === status;
      const matchesAgent = agentId === 'all' || document.agentId === agentId;
      const matchesQuery = document.name.toLowerCase().includes(query.trim().toLowerCase());
      return matchesStatus && matchesAgent && matchesQuery;
    });
  }, [agentId, query, state.documents, status]);

  function agentName(id: string) {
    return state.agents.find((agent) => agent.id === id)?.name ?? '已删除客服';
  }

  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <h1 className="page-title">知识库</h1>
          <p className="page-description">查看上传文档、解析状态和生成的知识片段数量。</p>
        </div>
        <button className="btn btn-primary" type="button" onClick={() => dispatch({ type: 'navigate', route: '/app/knowledge/upload' })}>
          <FileUp size={16} aria-hidden="true" />
          上传文档
        </button>
      </header>

      <section className="card">
        <div className="toolbar">
          <input className="input" style={{ maxWidth: 320 }} value={query} placeholder="搜索文档名称" onChange={(event) => setQuery(event.target.value)} />
          <select className="select" style={{ maxWidth: 180 }} value={status} onChange={(event) => setStatus(event.target.value as DocumentStatus | 'all')}>
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <select className="select" style={{ maxWidth: 220 }} value={agentId} onChange={(event) => setAgentId(event.target.value)}>
            <option value="all">全部客服</option>
            {state.agents.map((agent) => (
              <option key={agent.id} value={agent.id}>
                {agent.name}
              </option>
            ))}
          </select>
        </div>
      </section>

      {documents.length === 0 ? (
        <EmptyState
          title="没有匹配的文档"
          description="调整筛选条件，或上传新的产品、物流、售后资料。"
          action={
            <button className="btn btn-primary" type="button" onClick={() => dispatch({ type: 'navigate', route: '/app/knowledge/upload' })}>
              <FileUp size={16} aria-hidden="true" />
              上传文档
            </button>
          }
        />
      ) : (
        <section className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>文档</th>
                <th>客服</th>
                <th>状态</th>
                <th>片段</th>
                <th>上传时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {documents.map((document) => (
                <tr key={document.id}>
                  <td>
                    <strong>{document.name}</strong>
                    <p className="card-kicker">{document.format} · {document.size}</p>
                  </td>
                  <td>{agentName(document.agentId)}</td>
                  <td><StatusBadge status={document.status} /></td>
                  <td>{document.chunks}</td>
                  <td>{document.uploadedAt}</td>
                  <td>
                    <div className="button-row">
                      <button
                        className="icon-button"
                        type="button"
                        title="重新解析"
                        aria-label="重新解析文档"
                        onClick={() => dispatch({ type: 'toast', toast: { message: '已模拟重新解析请求', tone: 'info' } })}
                      >
                        <RefreshCw size={16} aria-hidden="true" />
                      </button>
                      <button
                        className="icon-button"
                        type="button"
                        title="删除"
                        aria-label="删除文档"
                        onClick={() => dispatch({ type: 'delete-document', documentId: document.id })}
                      >
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}

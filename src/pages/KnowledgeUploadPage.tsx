import { useEffect, useRef, useState, type DragEvent } from 'react';
import { AlertCircle, CheckCircle2, FileUp, Loader2, Plus } from 'lucide-react';
import { useAppStore } from '../store';
import type { KnowledgeDocument } from '../types';

type UploadStage = 'idle' | 'uploading' | 'parsing' | 'success' | 'failed';

const maxSize = 10 * 1024 * 1024;
const supportedFormats = ['pdf', 'md', 'txt', 'docx'];

function formatSize(size: number) {
  if (size >= 1024 * 1024) {
    return `${(size / 1024 / 1024).toFixed(1)} MB`;
  }

  return `${Math.max(1, Math.round(size / 1024))} KB`;
}

function uploadedAt() {
  const now = new Date();
  const date = now.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' }).replace(/\//g, '-');
  const time = now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  return `${date} ${time}`;
}

export function KnowledgeUploadPage() {
  const { state, dispatch } = useAppStore();
  const inputRef = useRef<HTMLInputElement>(null);
  const timersRef = useRef<number[]>([]);
  const [agentId, setAgentId] = useState(state.agents[0]?.id ?? '');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [stage, setStage] = useState<UploadStage>('idle');
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    return () => {
      timersRef.current.forEach((timer) => window.clearTimeout(timer));
      timersRef.current = [];
    };
  }, []);

  if (state.agents.length === 0) {
    return (
      <section className="empty-state">
        <FileUp size={28} aria-hidden="true" />
        <h1 className="empty-title">先创建 AI 客服</h1>
        <p className="empty-copy">知识文档需要绑定到一个客服后才能上传和解析。</p>
        <button className="btn btn-primary" type="button" onClick={() => dispatch({ type: 'navigate', route: '/app/agents/new' })}>
          <Plus size={16} aria-hidden="true" />
          创建客服
        </button>
      </section>
    );
  }

  function validate(file: File) {
    const extension = file.name.split('.').pop()?.toLowerCase() ?? '';

    if (!supportedFormats.includes(extension)) {
      return '当前仅支持 PDF、MD、TXT、DOCX 文件。';
    }

    if (file.size > maxSize) {
      return '文件超过 10 MB，请拆分后再上传。';
    }

    return '';
  }

  function selectFile(file: File) {
    const validationError = validate(file);
    setSelectedFile(file);
    setProgress(0);
    setStage(validationError ? 'failed' : 'idle');
    setError(validationError);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file) {
      selectFile(file);
    }
  }

  function simulateUpload() {
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current = [];

    if (!selectedFile) {
      setError('请选择要上传的文件。');
      setStage('failed');
      return;
    }

    const validationError = validate(selectedFile);
    if (validationError) {
      setError(validationError);
      setStage('failed');
      return;
    }

    setError('');
    setStage('uploading');
    setProgress(35);

    const parsingTimer = window.setTimeout(() => {
      setStage('parsing');
      setProgress(72);
    }, 450);

    const completionTimer = window.setTimeout(() => {
      const failed = selectedFile.name.toLowerCase().includes('fail');
      if (failed) {
        setStage('failed');
        setProgress(100);
        setError('解析失败：演示中带有 fail 的文件名会触发失败状态。');
        return;
      }

      const extension = selectedFile.name.split('.').pop()?.toUpperCase() ?? 'FILE';
      const document: KnowledgeDocument = {
        id: `doc-${Math.random().toString(36).slice(2, 8)}`,
        name: selectedFile.name,
        agentId,
        size: formatSize(selectedFile.size),
        format: extension,
        status: 'ready',
        chunks: Math.max(8, Math.round(selectedFile.size / 8192)),
        uploadedAt: uploadedAt(),
      };

      setStage('success');
      setProgress(100);
      dispatch({ type: 'save-document', document, next: { name: 'agent-embed', agentId } });
    }, 1100);

    timersRef.current = [parsingTimer, completionTimer];
  }

  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <h1 className="page-title">上传知识文档</h1>
          <p className="page-description">模拟上传、解析、成功、失败和格式校验流程。</p>
        </div>
        <button className="btn btn-secondary" type="button" onClick={() => dispatch({ type: 'navigate', route: '/app/knowledge' })}>
          返回知识库
        </button>
      </header>

      <section className="grid two">
        <div className="card form-stack">
          <label className="field">
            <span className="field-label">绑定客服</span>
            <select className="select" value={agentId} onChange={(event) => setAgentId(event.target.value)}>
              {state.agents.map((agent) => (
                <option key={agent.id} value={agent.id}>
                  {agent.name}
                </option>
              ))}
            </select>
          </label>

          <div
            className="empty-state"
            onDragOver={(event) => event.preventDefault()}
            onDrop={handleDrop}
          >
            <FileUp size={28} aria-hidden="true" />
            <h2 className="empty-title">拖拽文件到这里</h2>
            <p className="empty-copy">支持 PDF、MD、TXT、DOCX，最大 10 MB。</p>
            <label className="btn btn-secondary" htmlFor="knowledge-file">
              选择文件
            </label>
            <input
              id="knowledge-file"
              ref={inputRef}
              className="sr-only"
              type="file"
              accept=".pdf,.md,.txt,.docx"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) {
                  selectFile(file);
                }
              }}
            />
          </div>

          <button className="btn btn-primary" type="button" disabled={stage === 'uploading' || stage === 'parsing' || stage === 'success'} onClick={simulateUpload}>
            <FileUp size={16} aria-hidden="true" />
            开始上传并解析
          </button>
        </div>

        <aside className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">文件状态</h2>
              <p className="card-kicker">进度会在本地模拟，不会发送真实文件。</p>
            </div>
          </div>

          {selectedFile ? (
            <div className="card-stack">
              <div>
                <strong>{selectedFile.name}</strong>
                <p className="card-kicker">
                  {formatSize(selectedFile.size)} · {(selectedFile.name.split('.').pop() ?? 'FILE').toUpperCase()}
                </p>
              </div>
              <div style={{ height: 8, borderRadius: 999, background: 'var(--surface-muted)', overflow: 'hidden' }}>
                <div style={{ width: `${progress}%`, height: '100%', background: stage === 'failed' ? 'var(--danger)' : 'var(--brand)' }} />
              </div>
              <div className="button-row">
                {stage === 'uploading' || stage === 'parsing' ? <Loader2 size={16} aria-hidden="true" /> : null}
                {stage === 'success' ? <CheckCircle2 size={16} aria-hidden="true" /> : null}
                {stage === 'failed' ? <AlertCircle size={16} aria-hidden="true" /> : null}
                <span className="meta">
                  {stage === 'idle' && '准备上传'}
                  {stage === 'uploading' && '上传中'}
                  {stage === 'parsing' && '解析中'}
                  {stage === 'success' && '解析成功'}
                  {stage === 'failed' && (error || '处理失败')}
                </span>
              </div>
              {stage === 'success' ? (
                <button className="btn btn-secondary" type="button" onClick={() => dispatch({ type: 'navigate', route: { name: 'agent-embed', agentId } })}>
                  继续预览插件
                </button>
              ) : null}
            </div>
          ) : (
            <p className="page-description">选择文件后会显示文件名、大小、格式和进度。</p>
          )}
        </aside>
      </section>
    </div>
  );
}

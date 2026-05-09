import { useMemo } from 'react';
import { ArrowRight, CheckCircle2, Code2, Copy, ExternalLink } from 'lucide-react';
import { ChatWidget } from '../components/ChatWidget';
import { EmptyState } from '../components/EmptyState';
import { StatusBadge } from '../components/StatusBadge';
import { useAppStore } from '../store';

export function EmbedPage({ agentId }: { agentId: string }) {
  const { state, dispatch } = useAppStore();
  const agent = state.agents.find((item) => item.id === agentId) ?? state.agents[0];
  const copied = Boolean(agent && state.copiedEmbedFor === agent.id);
  const code = useMemo(() => {
    const target = agent?.id ?? agentId;
    return `<script
  src="https://cdn.canbe.ai/widget.js"
  data-agent="${target}"
  data-position="bottom-right"
  async
></script>`;
  }, [agent?.id, agentId]);

  if (!agent) {
    return (
      <EmptyState
        title="还没有可嵌入的客服"
        description="请先创建 AI 客服，再生成网页插件脚本。"
        action={
          <button className="btn btn-primary" type="button" onClick={() => dispatch({ type: 'navigate', route: '/app/agents/new' })}>
            创建客服
          </button>
        }
      />
    );
  }

  async function copyCode() {
    let copiedToClipboard = false;

    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(code);
        copiedToClipboard = true;
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = code;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        copiedToClipboard = document.execCommand('copy');
        document.body.removeChild(textarea);
      }
    } catch {
      copiedToClipboard = false;
    }

    if (copiedToClipboard) {
      dispatch({ type: 'copy-embed', agentId: agent.id });
    } else {
      dispatch({ type: 'toast', toast: { message: '浏览器暂不允许自动复制，请手动选中代码复制', tone: 'error' } });
    }
  }

  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <h1 className="page-title">预览与嵌入</h1>
          <p className="page-description">复制一段脚本到官网，即可在页面右下角显示 AI 客服插件。</p>
        </div>
        <div className="button-row">
          <button className="btn btn-secondary" type="button" onClick={() => dispatch({ type: 'navigate', route: '/app/agents' })}>
            返回客服列表
          </button>
          <button
            className={`btn ${copied ? 'btn-primary cta-pulse' : 'btn-secondary'}`}
            type="button"
            onClick={() => dispatch({ type: 'navigate', route: '/demo-store' })}
          >
            <ExternalLink size={16} aria-hidden="true" />
            打开示例网站
          </button>
        </div>
      </header>

      <section className="grid two embed-layout">
        <article className="card form-stack">
          <div className="card-header">
            <div>
              <h2 className="card-title">嵌入代码</h2>
              <p className="card-kicker">把这段脚本放到网站 body 结束前。</p>
            </div>
            {copied ? <StatusBadge tone="success" label="已复制" /> : <Code2 size={18} aria-hidden="true" />}
          </div>

          <pre className="script-block"><code>{code}</code></pre>

          <div className="button-row">
            <button className="btn btn-primary" type="button" onClick={copyCode}>
              {copied ? <CheckCircle2 size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              {copied ? '已复制代码' : '复制嵌入代码'}
            </button>
            {copied ? (
              <button className="btn btn-secondary" type="button" onClick={() => dispatch({ type: 'navigate', route: '/demo-store' })}>
                去示例网站查看
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            ) : null}
          </div>

          {copied ? (
            <div className="inline-callout">
              复制完成。下一步打开示例网站，确认客服插件已经出现在店铺右下角。
            </div>
          ) : null}
        </article>

        <article className="card live-preview-card">
          <div className="card-header">
            <div>
              <h2 className="card-title">实时插件预览</h2>
              <p className="card-kicker">{agent.name} · 推荐问题、命中和未命中状态都会同步演示。</p>
            </div>
            <StatusBadge status={agent.status} />
          </div>
          <div className="preview-surface">
            <ChatWidget agent={agent} preview />
          </div>
        </article>
      </section>
    </div>
  );
}

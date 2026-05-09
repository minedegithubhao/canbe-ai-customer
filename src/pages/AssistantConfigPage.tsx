import { Bot, PlugZap } from 'lucide-react';
import { EnterpriseTable } from '../components/EnterpriseTable';
import { RiskBadge } from '../components/RiskBadge';
import { StatusBadge } from '../components/StatusBadge';
import { useAppStore } from '../store';

export function AssistantConfigPage() {
  const { state, dispatch } = useAppStore();

  return (
    <section className="page-stack">
      <div className="page-header enterprise-page-header">
        <div>
          <p className="eyebrow">AI 治理 / AI 助手配置</p>
          <h2 className="page-title">AI 助手配置</h2>
          <p className="page-description">查看助手绑定的知识、渠道、提示词策略和兜底话术，识别未发布知识带来的风险。</p>
        </div>
        <button className="btn btn-primary" type="button" onClick={() => dispatch({ type: 'toast', toast: { message: '已模拟创建 AI 助手草稿', tone: 'info' } })}>
          新建助手
        </button>
      </div>

      <div className="grid two">
        {state.assistants.map((assistant) => {
          const department = state.departments.find((item) => item.id === assistant.departmentId);
          const knowledgeItems = assistant.knowledgeIds.map((knowledgeId) => state.knowledge.find((item) => item.id === knowledgeId)).filter(Boolean);
          const channelItems = assistant.channelIds.map((channelId) => state.channels.find((item) => item.id === channelId)).filter(Boolean);
          const unpublished = knowledgeItems.filter((item) => item?.status !== 'published');
          return (
            <article className="card page-stack" key={assistant.id}>
              <div className="card-header">
                <div>
                  <p className="card-kicker">{department?.name ?? assistant.departmentId}</p>
                  <h3 className="card-title">{assistant.name}</h3>
                </div>
                <Bot size={20} aria-hidden="true" />
              </div>
              <div className="button-row">
                <StatusBadge
                  label={assistant.status === 'risk' ? '风险' : assistant.status === 'enabled' ? '启用' : '停用'}
                  tone={assistant.status === 'risk' ? 'danger' : assistant.status === 'enabled' ? 'success' : 'neutral'}
                />
                <span className="badge badge-info">命中率 {assistant.hitRate}%</span>
                {unpublished.length > 0 ? <RiskBadge level="high" /> : null}
              </div>
              <div>
                <p className="card-kicker">知识绑定</p>
                <div className="enterprise-route-list">
                  {knowledgeItems.map((item) =>
                    item ? (
                      <span className="enterprise-route-pill" key={item.id}>
                        {item.title} / {item.status === 'published' ? '已发布' : '未发布'}
                      </span>
                    ) : null,
                  )}
                </div>
              </div>
              <div>
                <p className="card-kicker">渠道绑定</p>
                <div className="enterprise-route-list">
                  {channelItems.map((channel) =>
                    channel ? (
                      <span className="enterprise-route-pill" key={channel.id}>
                        <PlugZap size={14} aria-hidden="true" /> {channel.name}
                      </span>
                    ) : null,
                  )}
                </div>
              </div>
              <div className="risk-panel">
                <strong>Prompt 预览</strong>
                <p>你是 {assistant.name}，仅引用已授权知识回答，低置信或高风险问题使用兜底策略：{assistant.fallback}</p>
              </div>
              {unpublished.length > 0 ? (
                <button className="btn btn-secondary" type="button" onClick={() => dispatch({ type: 'navigate', route: '/enterprise/review' })}>
                  处理未发布知识
                </button>
              ) : null}
            </article>
          );
        })}
      </div>

      <section className="card page-stack">
        <h3 className="card-title">渠道绑定视图</h3>
        <EnterpriseTable minWidth={760} ariaLabel="渠道绑定视图">
          <thead>
            <tr>
              <th>渠道</th>
              <th>类型</th>
              <th>绑定助手</th>
              <th>状态</th>
              <th>密钥可见性</th>
            </tr>
          </thead>
          <tbody>
            {state.channels.map((channel) => {
              const assistant = state.assistants.find((item) => item.id === channel.assistantId);
              return (
                <tr key={channel.id}>
                  <td>{channel.name}</td>
                  <td>{channel.type}</td>
                  <td>{assistant?.name ?? channel.assistantId}</td>
                  <td>
                    <StatusBadge label={channel.status === 'connected' ? '已连接' : channel.status === 'risk' ? '风险' : '未启用'} tone={channel.status === 'connected' ? 'success' : channel.status === 'risk' ? 'danger' : 'neutral'} />
                  </td>
                  <td>{channel.keyVisibility}</td>
                </tr>
              );
            })}
          </tbody>
        </EnterpriseTable>
      </section>
    </section>
  );
}

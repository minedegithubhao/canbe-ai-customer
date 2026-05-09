import type { Agent, Conversation, KnowledgeDocument, Merchant, NotificationItem, Plan } from './types';

export const initialMerchant: Merchant = {
  name: '星颜植萃护肤',
  contact: '林悦',
  phone: '138 0000 8821',
  email: 'hello@xingyan.example',
  defaultHumanPhone: '400-881-2036',
};

export const plans: Plan[] = [
  {
    id: 'basic',
    name: '基础版',
    price: '¥199/月',
    agents: '1 个客服',
    conversations: '1,000 次/月对话',
    knowledge: '100 个知识片段',
    features: ['网页插件', '基础聊天记录', '邮件支持'],
  },
  {
    id: 'pro',
    name: '专业版',
    price: '¥599/月',
    agents: '3 个客服',
    conversations: '10,000 次/月对话',
    knowledge: '1,000 个知识片段',
    features: ['完整聊天记录', '未命中问题', '插件外观配置', '优先支持'],
  },
  {
    id: 'enterprise',
    name: '企业版',
    price: '联系开通',
    agents: '客服数量自定义',
    conversations: '更高月对话额度',
    knowledge: '更高知识库容量',
    features: ['定制支持', '专属服务', '安全评估', '方案共创'],
  },
];

export const initialAgents: Agent[] = [
  {
    id: 'agent-skincare',
    name: '星颜护肤顾问',
    avatar: '🌿',
    themeColor: '#f08080',
    welcome: '你好，我是星颜护肤顾问。可以帮你查询产品、使用方法和售后政策。',
    fallback: '这个问题我还不确定，可以联系人工客服继续处理。',
    status: 'available',
    createdAt: '2026-05-09 10:20',
  },
];

export const initialDocuments: KnowledgeDocument[] = [
  {
    id: 'doc-product',
    name: '星颜舒缓精华产品说明.md',
    agentId: 'agent-skincare',
    size: '248 KB',
    format: 'MD',
    status: 'ready',
    chunks: 42,
    uploadedAt: '2026-05-09 10:25',
  },
  {
    id: 'doc-after-sales',
    name: '订单售后与退换货政策.pdf',
    agentId: 'agent-skincare',
    size: '1.8 MB',
    format: 'PDF',
    status: 'ready',
    chunks: 36,
    uploadedAt: '2026-05-09 10:28',
  },
];

export const suggestedQuestions = ['敏感肌可以用吗？', '多久可以发货？', '开封后还能退货吗？'];

export const cannedAnswers = [
  {
    keywords: ['敏感', '过敏', '肤质'],
    hitStatus: 'hit' as const,
    answer: '星颜舒缓精华主打低刺激配方，敏感肌建议先在耳后或手腕做 24 小时测试。若正在过敏期，建议暂停使用并咨询医生。',
    snippets: [
      {
        title: '舒缓精华使用说明',
        score: 0.94,
        summary: '敏感肌使用前建议局部测试，避开破损和强刺激护理后使用。',
      },
    ],
  },
  {
    keywords: ['发货', '物流', '多久'],
    hitStatus: 'hit' as const,
    answer: '工作日 16:00 前付款通常当天发货，偏远地区预计 3-5 天送达。大促期间可能延迟 24 小时。',
    snippets: [
      {
        title: '订单发货政策',
        score: 0.91,
        summary: '工作日截单时间、常规配送时效和大促延迟说明。',
      },
    ],
  },
  {
    keywords: ['退货', '退款', '换货', '开封'],
    hitStatus: 'hit' as const,
    answer: '未开封商品支持 7 天无理由退货。已开封商品如存在质量问题，可联系客服核验后处理退换货。',
    snippets: [
      {
        title: '退换货政策',
        score: 0.89,
        summary: '未开封支持 7 天无理由，开封后质量问题需人工核验。',
      },
    ],
  },
];

export const initialConversations: Conversation[] = [
  {
    id: 'conv-001',
    agentId: 'agent-skincare',
    question: '敏感肌可以用舒缓精华吗？',
    answer: cannedAnswers[0].answer,
    hitStatus: 'hit',
    messages: [
      { id: 'm1', role: 'customer', text: '敏感肌可以用舒缓精华吗？', timestamp: '10:41' },
      { id: 'm2', role: 'assistant', text: cannedAnswers[0].answer, timestamp: '10:41' },
    ],
    snippets: cannedAnswers[0].snippets,
    createdAt: '2026-05-09 10:41',
  },
];

export const initialNotifications: NotificationItem[] = [
  {
    id: 'notice-001',
    type: 'document',
    title: '文档解析完成',
    body: '订单售后与退换货政策.pdf 已生成 36 个知识片段。',
    createdAt: '10:28',
    read: false,
  },
];

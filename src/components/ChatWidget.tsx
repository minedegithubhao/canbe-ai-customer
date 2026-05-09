import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Bot, MessageCircle, Send, X } from 'lucide-react';
import { cannedAnswers, suggestedQuestions } from '../mockData';
import { useAppStore } from '../store';
import type { Agent, HitStatus, KnowledgeSnippet, Message } from '../types';

interface ChatWidgetProps {
  agent: Agent;
  docked?: boolean;
  preview?: boolean;
  className?: string;
}

interface AnswerResult {
  hitStatus: HitStatus;
  answer: string;
  snippets: KnowledgeSnippet[];
}

function nowTime() {
  return new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
}

function makeMessageId() {
  return `local-msg-${Math.random().toString(36).slice(2, 8)}`;
}

function matchAnswer(question: string): AnswerResult {
  const normalized = question.trim().toLowerCase();
  const matched = cannedAnswers.find((item) => item.keywords.some((keyword) => normalized.includes(keyword)));

  if (matched) {
    return {
      hitStatus: matched.hitStatus,
      answer: matched.answer,
      snippets: matched.snippets,
    };
  }

  return {
    hitStatus: 'miss',
    answer: '这个问题我还不确定。你可以联系人工客服继续处理，我也会把这个问题记录下来，方便商家补充知识库。',
    snippets: [],
  };
}

function relatedQuestions(question: string) {
  const normalized = question.toLowerCase();

  if (normalized.includes('退') || normalized.includes('换') || normalized.includes('售后')) {
    return ['未开封商品怎么退？', '质量问题怎么换货？', '退款多久到账？'];
  }

  if (normalized.includes('发') || normalized.includes('物流') || normalized.includes('快递')) {
    return ['今天下单多久发货？', '偏远地区几天到？', '大促会延迟吗？'];
  }

  return suggestedQuestions.filter((item) => item !== question).slice(0, 3);
}

export function ChatWidget({ agent, docked = false, preview = false, className = '' }: ChatWidgetProps) {
  const { state, dispatch } = useAppStore();
  const [open, setOpen] = useState(preview);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { id: 'welcome', role: 'assistant', text: agent.welcome, timestamp: nowTime() },
  ]);
  const [typing, setTyping] = useState(false);
  const [lastStatus, setLastStatus] = useState<HitStatus | null>(null);
  const [lastSuggestions, setLastSuggestions] = useState<string[]>(suggestedQuestions);
  const bodyRef = useRef<HTMLDivElement>(null);
  const typingTimerRef = useRef<number | null>(null);

  const humanPhone = agent.humanPhone || state.merchant.defaultHumanPhone;
  const launcherClass = `chat-widget ${docked ? 'is-docked' : ''} ${preview ? 'is-preview' : ''} ${className}`.trim();

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, typing, open]);

  useEffect(() => {
    return () => {
      if (typingTimerRef.current) {
        window.clearTimeout(typingTimerRef.current);
      }
    };
  }, []);

  const quickQuestions = useMemo(() => {
    const unique = new Set([...lastSuggestions, ...suggestedQuestions]);
    return Array.from(unique).slice(0, 4);
  }, [lastSuggestions]);

  function ask(question: string) {
    const trimmed = question.trim();
    if (!trimmed || typing) {
      return;
    }

    const customerMessage: Message = {
      id: makeMessageId(),
      role: 'customer',
      text: trimmed,
      timestamp: nowTime(),
    };
    const resolved = matchAnswer(trimmed);

    if (typingTimerRef.current) {
      window.clearTimeout(typingTimerRef.current);
    }

    setInput('');
    setMessages((current) => [...current, customerMessage]);
    setTyping(true);
    setLastStatus(null);

    typingTimerRef.current = window.setTimeout(() => {
      const fallbackSuffix =
        resolved.hitStatus === 'miss' && humanPhone
          ? `\n\n人工客服电话：${humanPhone}`
          : '';
      const assistantMessage: Message = {
        id: makeMessageId(),
        role: 'assistant',
        text: `${resolved.answer}${fallbackSuffix}`,
        timestamp: nowTime(),
      };

      setMessages((current) => [...current, assistantMessage]);
      setTyping(false);
      setLastStatus(resolved.hitStatus);
      setLastSuggestions(resolved.hitStatus === 'miss' ? relatedQuestions(trimmed) : suggestedQuestions);
      dispatch({ type: 'widget-question', agentId: agent.id, question: trimmed });
    }, 650);
  }

  function closeWidget() {
    if (typingTimerRef.current) {
      window.clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }
    setTyping(false);
    setOpen(false);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    ask(input);
  }

  return (
    <div className={launcherClass}>
      {!open ? (
        <button className="chat-launcher" type="button" style={{ background: agent.themeColor }} onClick={() => setOpen(true)}>
          <MessageCircle size={20} aria-hidden="true" />
          <span>在线咨询</span>
        </button>
      ) : (
        <section className="chat-panel" aria-label="在线客服">
          <header className="chat-panel-header" style={{ background: agent.themeColor }}>
            <span className="chat-avatar">{agent.avatar || <Bot size={18} aria-hidden="true" />}</span>
            <div>
              <strong>{agent.name}</strong>
              <p>通常立即回复</p>
            </div>
            {!preview ? (
              <button className="chat-close" type="button" aria-label="关闭客服" onClick={closeWidget}>
                <X size={16} aria-hidden="true" />
              </button>
            ) : null}
          </header>

          <div ref={bodyRef} className="chat-panel-body">
            {messages.map((message) => (
              <div className={`chat-message ${message.role === 'customer' ? 'is-customer' : 'is-assistant'}`} key={message.id}>
                <div className="chat-message-bubble" style={message.role === 'customer' ? { background: agent.themeColor } : undefined}>
                  {message.text.split('\n').map((line) => (
                    <p key={line || message.id}>{line}</p>
                  ))}
                </div>
                <span className="chat-time">{message.timestamp}</span>
              </div>
            ))}

            {typing ? (
              <div className="chat-message is-assistant">
                <div className="chat-message-bubble is-typing">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            ) : null}

            {lastStatus ? (
              <div className={`answer-treatment is-${lastStatus}`}>
                {lastStatus === 'hit' ? '已命中知识库回答' : '未命中知识库，已记录给商家优化'}
              </div>
            ) : null}
          </div>

          <div className="suggested-questions">
            {quickQuestions.map((question) => (
              <button type="button" key={question} onClick={() => ask(question)}>
                {question}
              </button>
            ))}
          </div>

          <form className="chat-input-row" onSubmit={submit}>
            <input
              value={input}
              aria-label="输入问题"
              placeholder="输入产品、物流或售后问题"
              onChange={(event) => setInput(event.target.value)}
            />
            <button type="submit" aria-label="发送问题" disabled={!input.trim() || typing}>
              <Send size={16} aria-hidden="true" />
            </button>
          </form>
        </section>
      )}
    </div>
  );
}

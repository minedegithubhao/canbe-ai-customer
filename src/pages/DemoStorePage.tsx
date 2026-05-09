import { ArrowLeft, Leaf, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { assets } from '../assets';
import { ChatWidget } from '../components/ChatWidget';
import { StatusBadge } from '../components/StatusBadge';
import { useAppStore } from '../store';

const products = [
  { name: '舒缓修护精华', price: '¥268', image: assets.product1, note: '敏感肌维稳' },
  { name: '植萃屏障面霜', price: '¥238', image: assets.product2, note: '夜间修护' },
  { name: '氨基酸洁面乳', price: '¥128', image: assets.product3, note: '温和清洁' },
];

export function DemoStorePage() {
  const { state, dispatch } = useAppStore();
  const agent = state.agents[0];

  return (
    <main className="demo-store warm-store">
      <header className="store-nav">
        <button className="btn btn-secondary" type="button" onClick={() => dispatch({ type: 'navigate', route: { name: 'agent-embed', agentId: agent?.id ?? 'agent-skincare' } })}>
          <ArrowLeft size={16} aria-hidden="true" />
          返回嵌入页
        </button>
        <strong>星颜植萃</strong>
        <div className="store-nav-links">
          <span>产品</span>
          <span>成分</span>
          <span>护理指南</span>
        </div>
      </header>

      <section className="store-hero">
        <div className="store-hero-copy">
          <StatusBadge tone="success" label="Natural skincare" showDot={false} />
          <h1>让敏感肌也安心的日常修护</h1>
          <p>以植萃舒缓成分和低刺激配方，覆盖清洁、修护、保湿三步护理。右下角客服插件已接入，可模拟真实顾客咨询。</p>
          <div className="button-row">
            <button className="btn btn-primary" type="button">查看明星套组</button>
            <button className="btn btn-secondary" type="button">了解配方理念</button>
          </div>
        </div>
        <img className="store-hero-image" src={assets.hero} alt="星颜植萃护肤产品陈列" />
      </section>

      <section className="store-promises">
        <article>
          <Leaf size={20} aria-hidden="true" />
          <strong>植萃舒缓</strong>
          <span>积雪草、燕麦提取物，减少护理负担。</span>
        </article>
        <article>
          <ShieldCheck size={20} aria-hidden="true" />
          <strong>低刺激测试</strong>
          <span>建议敏感肌先做局部 24 小时测试。</span>
        </article>
        <article>
          <Truck size={20} aria-hidden="true" />
          <strong>工作日发货</strong>
          <span>16:00 前付款通常当天发出。</span>
        </article>
      </section>

      <section className="store-section">
        <div className="store-section-heading">
          <div>
            <p className="eyebrow">Best sellers</p>
            <h2>店铺热卖</h2>
          </div>
          <Sparkles size={20} aria-hidden="true" />
        </div>
        <div className="store-products">
          {products.map((product) => (
            <article className="product-card" key={product.name}>
              <img src={product.image} alt={product.name} />
              <div>
                <p className="card-kicker">{product.note}</p>
                <h3>{product.name}</h3>
                <strong>{product.price}</strong>
              </div>
            </article>
          ))}
        </div>
      </section>

      {agent ? <ChatWidget agent={agent} docked /> : null}
    </main>
  );
}

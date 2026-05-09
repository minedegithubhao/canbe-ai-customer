import { useState, type FormEvent } from 'react';
import { Bot, LogIn, Store } from 'lucide-react';
import { useAppStore } from '../store';

const demoEmail = 'demo@canbe.ai';
const demoPassword = 'canbe-demo';

export function LoginPage() {
  const { dispatch } = useAppStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loginFailed, setLoginFailed] = useState(false);

  const emailInvalid = submitted && !email.trim();
  const passwordInvalid = submitted && !password;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    setLoginFailed(false);

    if (!email.trim() || !password) {
      return;
    }

    if (email.trim().toLowerCase() !== demoEmail || password !== demoPassword) {
      setLoginFailed(true);
      return;
    }

    dispatch({ type: 'login-demo' });
  }

  function enterDemo() {
    dispatch({ type: 'login-demo' });
  }

  return (
    <main className="auth-screen">
      <section className="auth-panel page-stack" style={{ width: 'min(460px, 100%)' }}>
        <div className="brand-block" style={{ padding: 0 }}>
          <div className="brand-mark">
            <Bot size={22} aria-hidden="true" />
          </div>
          <div>
            <h1 className="page-title">登录 Canbe 客服</h1>
            <p className="page-description">进入商户工作台，继续配置 AI 客服与知识库。</p>
          </div>
        </div>

        <form className="form-stack" onSubmit={submit} noValidate>
          <label className="field">
            <span className="field-label">邮箱</span>
            <input
              className="input"
              type="email"
              value={email}
              aria-invalid={emailInvalid}
              placeholder={demoEmail}
              onChange={(event) => setEmail(event.target.value)}
            />
            {emailInvalid ? <span className="field-hint" role="alert">请输入登录邮箱。</span> : null}
          </label>

          <label className="field">
            <span className="field-label">密码</span>
            <input
              className="input"
              type="password"
              value={password}
              aria-invalid={passwordInvalid}
              placeholder="请输入密码"
              onChange={(event) => setPassword(event.target.value)}
            />
            {passwordInvalid ? <span className="field-hint" role="alert">请输入密码。</span> : null}
          </label>

          {loginFailed ? (
            <div className="badge badge-danger" role="alert" style={{ justifyContent: 'flex-start', borderRadius: 6 }}>
              邮箱或密码不匹配。可使用演示账号快速进入。
            </div>
          ) : null}

          <button className="btn btn-primary" type="submit">
            <LogIn size={16} aria-hidden="true" />
            登录
          </button>
        </form>

        <div className="card" style={{ boxShadow: 'none' }}>
          <p className="card-title">演示账号</p>
          <p className="page-description" style={{ marginBottom: 12 }}>
            {demoEmail} / {demoPassword}
          </p>
          <button className="btn btn-secondary" type="button" onClick={enterDemo}>
            <Store size={16} aria-hidden="true" />
            使用示例账号进入
          </button>
        </div>

        <div className="button-row" style={{ justifyContent: 'space-between' }}>
          <button className="btn btn-ghost" type="button" onClick={() => dispatch({ type: 'navigate', route: '/register' })}>
            注册新商户
          </button>
          <button className="btn btn-ghost" type="button" onClick={() => dispatch({ type: 'navigate', route: '/forgot-password' })}>
            忘记密码
          </button>
        </div>
      </section>
    </main>
  );
}

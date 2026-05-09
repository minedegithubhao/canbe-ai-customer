import { useState, type FormEvent } from 'react';
import { Bot, UserPlus } from 'lucide-react';
import { useAppStore } from '../store';

export function RegisterPage() {
  const { dispatch } = useAppStore();
  const [merchantName, setMerchantName] = useState('');
  const [contact, setContact] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const missing = {
    merchantName: submitted && !merchantName.trim(),
    contact: submitted && !contact.trim(),
    email: submitted && !email.trim(),
    password: submitted && !password,
    confirmPassword: submitted && !confirmPassword,
  };
  const passwordMismatch = submitted && password && confirmPassword && password !== confirmPassword;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);

    if (!merchantName.trim() || !contact.trim() || !email.trim() || !password || !confirmPassword || password !== confirmPassword) {
      return;
    }

    dispatch({
      type: 'register',
      merchant: {
        name: merchantName.trim(),
        contact: contact.trim(),
        email: email.trim(),
        phone: phone.trim() || '未填写',
        defaultHumanPhone: phone.trim() || '400-000-0000',
      },
    });
  }

  return (
    <main className="auth-screen">
      <section className="auth-panel page-stack" style={{ width: 'min(560px, 100%)' }}>
        <div className="brand-block" style={{ padding: 0 }}>
          <div className="brand-mark">
            <Bot size={22} aria-hidden="true" />
          </div>
          <div>
            <h1 className="page-title">注册商户</h1>
            <p className="page-description">创建一个本地演示账户，立即进入客服配置流程。</p>
          </div>
        </div>

        <form className="form-stack" onSubmit={submit} noValidate>
          <div className="grid two">
            <label className="field">
              <span className="field-label">商户名称</span>
              <input className="input" value={merchantName} onChange={(event) => setMerchantName(event.target.value)} />
              {missing.merchantName ? <span className="field-hint" role="alert">请输入商户名称。</span> : null}
            </label>
            <label className="field">
              <span className="field-label">联系人</span>
              <input className="input" value={contact} onChange={(event) => setContact(event.target.value)} />
              {missing.contact ? <span className="field-hint" role="alert">请输入联系人。</span> : null}
            </label>
          </div>

          <div className="grid two">
            <label className="field">
              <span className="field-label">邮箱</span>
              <input className="input" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
              {missing.email ? <span className="field-hint" role="alert">请输入邮箱。</span> : null}
            </label>
            <label className="field">
              <span className="field-label">客服电话</span>
              <input className="input" value={phone} placeholder="可选" onChange={(event) => setPhone(event.target.value)} />
            </label>
          </div>

          <div className="grid two">
            <label className="field">
              <span className="field-label">密码</span>
              <input className="input" type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
              {missing.password ? <span className="field-hint" role="alert">请输入密码。</span> : null}
            </label>
            <label className="field">
              <span className="field-label">确认密码</span>
              <input
                className="input"
                type="password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
              />
              {missing.confirmPassword ? <span className="field-hint" role="alert">请再次输入密码。</span> : null}
              {passwordMismatch ? <span className="field-hint" role="alert">两次输入的密码不一致。</span> : null}
            </label>
          </div>

          <button className="btn btn-primary" type="submit">
            <UserPlus size={16} aria-hidden="true" />
            注册并进入
          </button>
        </form>

        <button className="btn btn-ghost" type="button" onClick={() => dispatch({ type: 'navigate', route: '/login' })}>
          已有账号，返回登录
        </button>
      </section>
    </main>
  );
}

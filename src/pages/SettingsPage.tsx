import { useEffect, useRef, useState, type FormEvent } from 'react';
import { LockKeyhole, Save, Store } from 'lucide-react';
import { useAppStore } from '../store';

export function SettingsPage() {
  const { state, dispatch } = useAppStore();
  const [name, setName] = useState(state.merchant.name);
  const [contact, setContact] = useState(state.merchant.contact);
  const [email, setEmail] = useState(state.merchant.email);
  const [phone, setPhone] = useState(state.merchant.phone);
  const [defaultHumanPhone, setDefaultHumanPhone] = useState(state.merchant.defaultHumanPhone);
  const [profileSaved, setProfileSaved] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordSaved, setPasswordSaved] = useState(false);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((timer) => window.clearTimeout(timer));
      timersRef.current = [];
    };
  }, []);

  function scheduleSavedReset(callback: () => void) {
    const timer = window.setTimeout(callback, 1600);
    timersRef.current.push(timer);
  }

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    dispatch({
      type: 'update-merchant',
      merchant: {
        name: name.trim() || state.merchant.name,
        contact: contact.trim() || state.merchant.contact,
        email: email.trim() || state.merchant.email,
        phone: phone.trim() || state.merchant.phone,
        defaultHumanPhone: defaultHumanPhone.trim() || state.merchant.defaultHumanPhone,
      },
    });
    setProfileSaved(true);
    scheduleSavedReset(() => setProfileSaved(false));
  }

  function savePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!currentPassword.trim() || newPassword.trim().length < 6) {
      dispatch({ type: 'toast', toast: { message: '请输入当前密码，并设置至少 6 位新密码', tone: 'error' } });
      return;
    }

    setPasswordSaved(true);
    setCurrentPassword('');
    setNewPassword('');
    dispatch({ type: 'toast', toast: { message: '密码已模拟更新', tone: 'success' } });
    scheduleSavedReset(() => setPasswordSaved(false));
  }

  return (
    <div className="page-stack">
      <header className="page-header">
        <div>
          <h1 className="page-title">账户设置</h1>
          <p className="page-description">维护商户资料、默认人工电话和演示密码状态。</p>
        </div>
      </header>

      <section className="grid two">
        <form className="card form-stack" onSubmit={saveProfile}>
          <div className="card-header">
            <div>
              <h2 className="card-title">商户资料</h2>
              <p className="card-kicker">商户名称会立即同步到顶部栏。</p>
            </div>
            <Store size={18} aria-hidden="true" />
          </div>

          <label className="field">
            <span className="field-label">商户名称</span>
            <input className="input" value={name} onChange={(event) => setName(event.target.value)} />
          </label>
          <label className="field">
            <span className="field-label">联系人</span>
            <input className="input" value={contact} onChange={(event) => setContact(event.target.value)} />
          </label>
          <label className="field">
            <span className="field-label">联系邮箱</span>
            <input className="input" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
          <label className="field">
            <span className="field-label">联系电话</span>
            <input className="input" value={phone} onChange={(event) => setPhone(event.target.value)} />
          </label>
          <label className="field">
            <span className="field-label">默认人工客服电话</span>
            <input className="input" value={defaultHumanPhone} onChange={(event) => setDefaultHumanPhone(event.target.value)} />
            <span className="field-hint">当客服未单独设置电话时，插件未命中回答会使用这里的号码。</span>
          </label>

          <button className="btn btn-primary" type="submit">
            <Save size={16} aria-hidden="true" />
            {profileSaved ? '已保存' : '保存资料'}
          </button>
        </form>

        <form className="card form-stack" onSubmit={savePassword}>
          <div className="card-header">
            <div>
              <h2 className="card-title">修改密码</h2>
              <p className="card-kicker">仅模拟保存状态，不接真实认证服务。</p>
            </div>
            <LockKeyhole size={18} aria-hidden="true" />
          </div>

          <label className="field">
            <span className="field-label">当前密码</span>
            <input className="input" type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} />
          </label>
          <label className="field">
            <span className="field-label">新密码</span>
            <input className="input" type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} />
          </label>

          <button className="btn btn-secondary" type="submit">
            {passwordSaved ? '密码已更新' : '保存新密码'}
          </button>
        </form>
      </section>
    </div>
  );
}

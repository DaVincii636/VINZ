import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { login } from '../../api/client.js';
import { useToast } from '../toast/Toast.jsx';
import './LoginModal.css';

function EyeIcon({ open }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
      {!open && <path d="M3 3l18 18" />}
    </svg>
  );
}

// Asked before edit mode opens. Email, username, and password.
export default function LoginModal({ onClose, onSuccess }) {
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const submit = async (event) => {
    event.preventDefault();
    if (!email.trim() || !username.trim() || !password) {
      toast.warning('Fill in your email, username, and password.');
      return;
    }
    setBusy(true);
    try {
      await login({ email: email.trim(), username: username.trim(), password });
      toast.success('Logged in. You can edit now.');
      onSuccess();
    } catch (err) {
      toast.error(err.message);
      setPassword('');
    } finally {
      setBusy(false);
    }
  };

  return createPortal(
    <div className="login__overlay" onClick={onClose} role="presentation">
      <div className="login__panel" role="dialog" aria-modal="true" aria-label="Log in to edit" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="login__close" onClick={onClose} aria-label="Close">
          &times;
        </button>
        <h3 className="login__title">Log in to edit</h3>

        <form className="login__form" onSubmit={submit} noValidate>
          <label className="login__field">
            <span>Email <b>*</b></span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email" autoComplete="email" />
          </label>

          <label className="login__field">
            <span>Username <b>*</b></span>
            <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Your username" autoComplete="username" />
          </label>

          <label className="login__field">
            <span>Password <b>*</b></span>
            <div className="login__pw">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Your password"
                autoComplete="current-password"
              />
              <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'}>
                <EyeIcon open={showPassword} />
              </button>
            </div>
          </label>

          <button type="submit" className="login__submit" disabled={busy}>
            {busy ? 'Logging in...' : 'Log in'}
          </button>
        </form>
      </div>
    </div>,
    document.body
  );
}

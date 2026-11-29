import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const redirect = params.get('redirect') || '/';
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await register(form);
      navigate(redirect, { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="page max-w-md py-16">
      <h1 className="text-3xl font-bold">Create your account</h1>
      <form onSubmit={submit} className="card mt-6 space-y-4 p-6">
        <div>
          <label htmlFor="name" className="label">Full name</label>
          <input id="name" className="input" required value={form.name} onChange={set('name')} />
        </div>
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" type="email" className="input" required value={form.email} onChange={set('email')} />
        </div>
        <div>
          <label htmlFor="phone" className="label">Phone number</label>
          <input id="phone" className="input" placeholder="03XX XXXXXXX" value={form.phone} onChange={set('phone')} />
        </div>
        <div>
          <label htmlFor="password" className="label">Password</label>
          <input id="password" type="password" minLength="6" className="input" required value={form.password} onChange={set('password')} />
          <p className="mt-1 text-xs text-muted">At least 6 characters.</p>
        </div>
        {error && <p className="error-box">{error}</p>}
        <button disabled={busy} className="btn-primary w-full py-3">{busy ? 'Creating account…' : 'Create account'}</button>
        <p className="text-center text-sm text-muted">
          Already have an account? <Link to={`/login?redirect=${encodeURIComponent(redirect)}`} className="font-semibold text-brand">Log in</Link>
        </p>
      </form>
    </div>
  );
}

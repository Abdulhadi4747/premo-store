import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const redirect = params.get('redirect') || '/';
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(form.email, form.password);
      navigate(redirect, { replace: true });
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="page max-w-md py-16">
      <h1 className="text-3xl font-bold">Log in</h1>
      <form onSubmit={submit} className="card mt-6 space-y-4 p-6">
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" type="email" className="input" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div>
          <label htmlFor="password" className="label">Password</label>
          <input id="password" type="password" className="input" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </div>
        {error && <p className="error-box">{error}</p>}
        <button disabled={busy} className="btn-primary w-full py-3">{busy ? 'Logging in…' : 'Log in'}</button>
        <p className="text-center text-sm text-muted">
          New to Premo? <Link to={`/register?redirect=${encodeURIComponent(redirect)}`} className="font-semibold text-brand">Create an account</Link>
        </p>
      </form>
    </div>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { STORE, waLink } from '../../store';

const SUBJECTS = ['Question about a product', 'Question about my order', 'Return or refund', 'Other'];

export default function Contact() {
  const { user } = useAuth();
  const blank = { name: user && !user.isAdmin ? user.name : '', contact: user && !user.isAdmin ? user.phone || user.email : '', subject: SUBJECTS[0], order: '', message: '' };
  const [form, setForm] = useState(blank);
  const [sent, setSent] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api('/messages', { method: 'POST', body: form });
      setSent(form.name.split(' ')[0]);
      setForm(blank);
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  };

  const info = [
    { icon: '✆', title: 'WhatsApp', text: `${STORE.phone} · usually replies within an hour`, href: waLink('Hi Premo, I have a question.'), external: true, green: true },
    { icon: '☎', title: 'Call us', text: STORE.phone, href: `tel:${STORE.phone.replace(/\s/g, '')}` },
    { icon: '✉', title: 'Email', text: STORE.email, href: `mailto:${STORE.email}` },
    { icon: '⌂', title: 'Address', text: STORE.address },
    { icon: '◷', title: 'Opening hours', text: STORE.hours },
  ];

  return (
    <div className="page max-w-6xl py-8">
      <h1 className="text-3xl font-bold sm:text-4xl">Contact us</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted">Questions about a product, an order or a return? Send us a message and we’ll reply within one working day. For the fastest reply, message us on WhatsApp.</p>

      <div className="mt-7 grid items-start gap-7 lg:grid-cols-[1fr_1.3fr]">
        <div className="space-y-3">
          {info.map((c) => {
            const body = (
              <>
                <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl text-lg ${c.green ? 'bg-[#25D366] text-white' : 'bg-mist'}`}>{c.icon}</span>
                <span><strong className="block">{c.title}</strong><span className="text-sm text-muted">{c.text}</span></span>
              </>
            );
            return c.href
              ? <a key={c.title} href={c.href} {...(c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="card flex items-start gap-3.5 p-4 hover:border-brand">{body}</a>
              : <div key={c.title} className="card flex items-start gap-3.5 p-4">{body}</div>;
          })}
        </div>

        {sent ? (
          <div className="card p-8 text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand text-2xl text-white">✓</div>
            <h2 className="mt-4 text-2xl font-bold">Message sent</h2>
            <p className="mt-2 text-muted">Thanks, {sent}. We’ll get back to you within one working day.</p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <button onClick={() => setSent('')} className="btn-outline">Send another message</button>
              <Link to="/shop" className="btn-primary">Continue shopping</Link>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="card grid gap-4 p-6 sm:grid-cols-2">
            <h2 className="text-xl font-bold sm:col-span-2">Send us a message</h2>
            <div><label htmlFor="cn" className="label">Your name</label><input id="cn" className="input" required value={form.name} onChange={set('name')} /></div>
            <div><label htmlFor="cc" className="label">Phone or email</label><input id="cc" className="input" required value={form.contact} onChange={set('contact')} /></div>
            <div><label htmlFor="cs" className="label">Subject</label><select id="cs" className="input" value={form.subject} onChange={set('subject')}>{SUBJECTS.map((s) => <option key={s}>{s}</option>)}</select></div>
            <div><label htmlFor="co" className="label">Order number (optional)</label><input id="co" className="input" value={form.order} onChange={set('order')} /></div>
            <div className="sm:col-span-2"><label htmlFor="cm" className="label">Message</label><textarea id="cm" rows="5" className="input" required value={form.message} onChange={set('message')} /></div>
            {error && <p className="error-box sm:col-span-2">{error}</p>}
            <div className="sm:col-span-2"><button disabled={busy} className="btn-primary">{busy ? 'Sending…' : 'Send message'}</button></div>
          </form>
        )}
      </div>
    </div>
  );
}

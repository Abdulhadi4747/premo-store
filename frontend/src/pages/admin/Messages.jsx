import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../api';
import Loading from '../../components/Loading';

// Reply link: WhatsApp for Pakistani mobile numbers, email for email addresses
function replyLink(m) {
  const digits = String(m.contact).replace(/\D/g, '');
  if (/^0?3\d{9}$/.test(digits)) {
    return { href: `https://wa.me/92${digits.slice(-10)}?text=${encodeURIComponent(`Hi ${m.name}, this is Premo replying to your message.`)}`, label: 'Reply on WhatsApp', external: true };
  }
  if (m.contact.includes('@')) return { href: `mailto:${m.contact}?subject=${encodeURIComponent('Re: ' + m.subject)}`, label: 'Reply by email' };
  return null;
}

export default function Messages() {
  const { request } = useAuth();
  const [list, setList] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    request('/admin/messages').then(setList).catch((e) => setError(e.message));
  }, [request]);

  const remove = async (id) => {
    if (!window.confirm('Delete this message?')) return;
    try {
      await request(`/admin/messages/${id}`, { method: 'DELETE' });
      setList((l) => l.filter((m) => m._id !== id));
    } catch (e) {
      setError(e.message);
    }
  };

  if (error) return <p className="error-box">{error}</p>;
  if (!list) return <Loading />;
  if (!list.length) return <div className="card p-10 text-center text-muted">No messages yet. Messages sent from the Contact page appear here.</div>;

  return (
    <div className="space-y-3">
      {list.map((m) => {
        const reply = replyLink(m);
        return (
          <div key={m._id} className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p><strong>{m.name}</strong> <span className="text-sm text-muted">· {m.contact}</span></p>
              <span className="text-xs text-muted">{formatDate(m.createdAt)}</span>
            </div>
            <p className="mt-1.5"><span className="badge bg-mist text-brand">{m.subject}</span>{m.order && <span className="ml-2 text-sm text-muted">Order #{m.order}</span>}</p>
            <p className="mt-2 whitespace-pre-wrap text-sm">{m.message}</p>
            <div className="mt-3 flex gap-4 text-sm font-semibold">
              {reply && <a href={reply.href} {...(reply.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="text-brand hover:underline">{reply.label}</a>}
              <button onClick={() => remove(m._id)} className="text-alert hover:underline">Delete</button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

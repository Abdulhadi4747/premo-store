import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../api';
import Loading from '../../components/Loading';

export default function Customers() {
  const { request } = useAuth();
  const [customers, setCustomers] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    request('/admin/customers').then(setCustomers).catch((e) => setError(e.message));
  }, [request]);

  if (error) return <p className="error-box">{error}</p>;
  if (!customers) return <Loading />;

  return (
    <div className="card overflow-x-auto">
      <table className="w-full min-w-[600px]">
        <thead className="border-b border-line">
          <tr><th className="th">Name</th><th className="th">Email</th><th className="th">Phone</th><th className="th">Joined</th></tr>
        </thead>
        <tbody className="divide-y divide-line">
          {customers.map((c) => (
            <tr key={c._id}><td className="td font-semibold">{c.name}</td><td className="td">{c.email}</td><td className="td">{c.phone || '—'}</td><td className="td">{formatDate(c.createdAt)}</td></tr>
          ))}
          {customers.length === 0 && <tr><td className="td text-muted" colSpan="4">No customers yet.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

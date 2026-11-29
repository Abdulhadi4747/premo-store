import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { rs } from '../../api';
import Loading from '../../components/Loading';

const monthName = (ym) => new Date(`${ym}-01`).toLocaleDateString('en-PK', { month: 'short' });

export default function Dashboard() {
  const { request } = useAuth();
  const [s, setS] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    request('/admin/stats').then(setS).catch((e) => setError(e.message));
  }, [request]);

  if (error) return <p className="error-box">{error}</p>;
  if (!s) return <Loading />;

  const cards = [
    ['Total sales', rs(s.totalRevenue)],
    ['Orders', s.totalOrders],
    ['Today', `${s.todayOrders} orders · ${rs(s.todayRevenue)}`],
    ['Products', s.totalProducts],
    ['Customers', s.totalCustomers],
  ];
  const maxRevenue = Math.max(1, ...s.monthly.map((m) => m.revenue));

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map(([label, value]) => (
          <div key={label} className="card p-4">
            <p className="text-sm text-muted">{label}</p>
            <p className="mt-1 font-display text-xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="card p-5">
          <h2 className="text-lg font-bold">Sales in the last 6 months (Rs)</h2>
          {s.monthly.length === 0 ? (
            <p className="mt-4 text-sm text-muted">No sales yet. Orders will appear here.</p>
          ) : (
            <div className="mt-6 flex h-48 items-end gap-4">
              {s.monthly.map((m) => (
                <div key={m._id} className="flex flex-1 flex-col items-center gap-2">
                  <span className="text-xs font-semibold">{Math.round(m.revenue / 1000)}k</span>
                  <div className="w-full rounded-t-md bg-brand" style={{ height: `${(m.revenue / maxRevenue) * 140}px` }} title={`${rs(m.revenue)} from ${m.orders} orders`} />
                  <span className="text-xs text-muted">{monthName(m._id)}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card p-5">
          <h2 className="text-lg font-bold">Low stock</h2>
          {s.lowStock.length === 0 ? (
            <p className="mt-3 text-sm text-muted">All products have more than 5 in stock.</p>
          ) : (
            <ul className="mt-3 divide-y divide-line text-sm">
              {s.lowStock.map((p) => (
                <li key={p._id} className="flex justify-between py-2">
                  <span>{p.name}</span>
                  <span className={`font-bold ${p.stock === 0 ? 'text-alert' : ''}`}>{p.stock} left</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="card overflow-x-auto">
        <h2 className="p-5 pb-0 text-lg font-bold">Best-selling products</h2>
        <table className="mt-3 w-full">
          <thead className="border-b border-line"><tr><th className="th">Product</th><th className="th">Units sold</th><th className="th">Sales</th></tr></thead>
          <tbody className="divide-y divide-line">
            {s.topProducts.map((p) => (
              <tr key={p._id}><td className="td">{p.name}</td><td className="td">{p.sold}</td><td className="td">{rs(p.revenue)}</td></tr>
            ))}
            {s.topProducts.length === 0 && <tr><td className="td text-muted" colSpan="3">No sales yet.</td></tr>}
          </tbody>
        </table>
      </section>
    </div>
  );
}

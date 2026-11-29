import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { formatDate, rs, shortId } from '../../api';
import Status from '../../components/Status';
import Loading from '../../components/Loading';

const STATUSES = ['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

export default function Orders() {
  const { request } = useAuth();
  const [orders, setOrders] = useState(null);
  const [filter, setFilter] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    request('/admin/orders').then(setOrders).catch((e) => setError(e.message));
  }, [request]);

  const changeStatus = async (id, status) => {
    setError('');
    try {
      const updated = await request(`/admin/orders/${id}/status`, { method: 'PUT', body: { status } });
      setOrders((list) => list.map((o) => (o._id === id ? updated : o)));
    } catch (e) {
      setError(e.message);
    }
  };

  if (!orders) return error ? <p className="error-box">{error}</p> : <Loading />;
  const shown = filter ? orders.filter((o) => o.status === filter) : orders;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <label htmlFor="filter" className="text-sm font-semibold">Show</label>
        <select id="filter" className="input w-auto" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All orders</option>
          {['Pending Payment', ...STATUSES].map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      {error && <p className="error-box">{error}</p>}
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[860px]">
          <thead className="border-b border-line">
            <tr><th className="th">Order</th><th className="th">Customer</th><th className="th">Date</th><th className="th">Total</th><th className="th">Payment</th><th className="th">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {shown.map((o) => (
              <tr key={o._id}>
                <td className="td"><Link to={`/order/${o._id}`} className="font-semibold text-brand hover:underline">#{shortId(o._id)}</Link></td>
                <td className="td">{o.user?.name || o.shippingAddress.fullName}<p className="text-xs text-muted">{o.shippingAddress.city}</p></td>
                <td className="td">{formatDate(o.createdAt)}</td>
                <td className="td font-semibold">{rs(o.total)}</td>
                <td className="td">{o.paymentMethod} <Status value={o.paymentStatus} /></td>
                <td className="td">
                  {o.status === 'Pending Payment' ? (
                    <Status value={o.status} />
                  ) : (
                    <select aria-label={`Status of order ${shortId(o._id)}`} className="input w-auto py-1.5" value={o.status} onChange={(e) => changeStatus(o._id, e.target.value)}>
                      {STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  )}
                </td>
              </tr>
            ))}
            {shown.length === 0 && <tr><td className="td text-muted" colSpan="6">No orders to show.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

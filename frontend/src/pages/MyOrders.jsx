import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { formatDate, rs, shortId } from '../api';
import Status from '../components/Status';
import Loading from '../components/Loading';

export default function MyOrders() {
  const { request } = useAuth();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    request('/orders/mine').then(setOrders).catch((e) => setError(e.message));
  }, [request]);

  return (
    <div className="page max-w-4xl py-8">
      <h1 className="text-3xl font-bold">My orders</h1>
      {error && <p className="error-box mt-4">{error}</p>}
      {!orders && !error && <Loading />}
      {orders?.length === 0 && (
        <div className="py-16 text-center">
          <p className="text-muted">You haven’t placed any orders yet.</p>
          <Link to="/shop" className="btn-primary mt-6">Start shopping</Link>
        </div>
      )}
      {orders?.length > 0 && (
        <ul className="mt-6 space-y-3">
          {orders.map((o) => (
            <li key={o._id}>
              <Link to={`/order/${o._id}`} className="card flex flex-wrap items-center gap-4 p-4 hover:border-brand">
                <div className="flex-1">
                  <p className="font-semibold">Order #{shortId(o._id)}</p>
                  <p className="text-sm text-muted">{formatDate(o.createdAt)} · {o.items.length} item{o.items.length > 1 ? 's' : ''}</p>
                </div>
                <Status value={o.status} />
                <p className="w-28 text-right font-bold">{rs(o.total)}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

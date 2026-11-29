import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { formatDate, rs, shortId } from '../api';
import Status from '../components/Status';
import Loading from '../components/Loading';

const STEPS = ['Placed', 'Confirmed', 'Shipped', 'Delivered'];

export default function OrderDetail() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { request } = useAuth();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    request(`/orders/${id}`).then(setOrder).catch((e) => setError(e.message));
  }, [id, request]);

  const payNow = async () => {
    setPaying(true);
    try {
      const { redirectUrl } = await request('/payments/create-session', { method: 'POST', body: { orderId: id } });
      window.location.href = redirectUrl;
    } catch (e) {
      setError(e.message);
      setPaying(false);
    }
  };

  if (error && !order) return <div className="page py-16"><p className="error-box">{error}</p></div>;
  if (!order) return <Loading />;

  const step = STEPS.indexOf(order.status);

  return (
    <div className="page max-w-4xl py-8">
      {params.get('placed') && (
        <div className="card mb-6 border-brand bg-mist p-5">
          <p className="font-display text-xl font-bold">Order placed. Thank you!</p>
          <p className="text-sm text-muted">Pay {rs(order.total)} in cash when your parcel arrives.</p>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">Order #{shortId(order._id)}</h1>
        <Status value={order.status} />
      </div>
      <p className="mt-1 text-sm text-muted">Placed on {formatDate(order.createdAt)}</p>

      {order.status === 'Pending Payment' && (
        <div className="card mt-6 flex flex-wrap items-center justify-between gap-4 border-amber-300 bg-amber-50 p-5">
          <p className="text-sm">This order is waiting for payment of <strong>{rs(order.total)}</strong>.</p>
          <button onClick={payNow} disabled={paying} className="btn-brand">{paying ? 'Opening payment…' : 'Pay now'}</button>
        </div>
      )}
      {error && <p className="error-box mt-4">{error}</p>}

      {step >= 0 && (
        <ol className="mt-8 grid grid-cols-4 gap-2 text-center text-xs font-semibold sm:text-sm">
          {STEPS.map((s, i) => (
            <li key={s}>
              <div className={`h-2 rounded-full ${i <= step ? 'bg-brand' : 'bg-line'}`} />
              <p className={`mt-2 ${i <= step ? 'text-ink' : 'text-muted'}`}>{s}</p>
            </li>
          ))}
        </ol>
      )}

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <section className="card p-5 text-sm">
          <h2 className="mb-2 text-lg font-bold">Delivery address</h2>
          <p className="font-semibold">{order.shippingAddress.fullName}</p>
          <p>{order.shippingAddress.phone}</p>
          <p>{order.shippingAddress.address}, {order.shippingAddress.city}</p>
        </section>
        <section className="card p-5 text-sm">
          <h2 className="mb-2 text-lg font-bold">Payment</h2>
          <p>Method: <strong>{order.paymentMethod === 'COD' ? 'Cash on Delivery' : order.paymentMethod}</strong></p>
          <p className="mt-1">Status: <Status value={order.paymentStatus} /></p>
          {order.transactionId && <p className="mt-1">Transaction ID: {order.transactionId}</p>}
        </section>
      </div>

      <section className="card mt-6">
        <ul className="divide-y divide-line">
          {order.items.map((i) => (
            <li key={i._id} className="flex items-center gap-4 p-4">
              <img src={i.image} alt="" className="h-16 w-20 rounded-lg bg-white object-contain" />
              <Link to={`/product/${i.product}`} className="flex-1 font-semibold hover:text-brand">{i.name}</Link>
              <span className="text-sm text-muted">{i.qty} × {rs(i.price)}</span>
              <span className="w-28 text-right font-bold">{rs(i.qty * i.price)}</span>
            </li>
          ))}
        </ul>
        <div className="space-y-1 border-t border-line p-4 text-right text-sm">
          <p>Subtotal: {rs(order.itemsTotal)}</p>
          <p>Delivery: {order.deliveryCharge ? rs(order.deliveryCharge) : 'Free'}</p>
          <p className="text-lg font-bold">Total: {rs(order.total)}</p>
        </div>
      </section>
    </div>
  );
}

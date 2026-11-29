import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { rs, shortId } from '../api';
import Loading from '../components/Loading';

export default function PaymentResult() {
  const [params] = useSearchParams();
  const { request } = useAuth();
  const { clear } = useCart();
  const [state, setState] = useState({ loading: true });

  useEffect(() => {
    const body = Object.fromEntries(['orderId', 'status', 'txnId', 'sig'].map((k) => [k, params.get(k)]));
    request('/payments/verify', { method: 'POST', body })
      .then((order) => {
        if (order.paymentStatus === 'Paid') clear();
        setState({ order });
      })
      .catch((e) => setState({ error: e.message }));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (state.loading) return <Loading text="Confirming your payment…" />;

  if (state.error) {
    return (
      <div className="page max-w-lg py-20 text-center">
        <h1 className="text-3xl font-bold">We couldn’t confirm this payment</h1>
        <p className="error-box mt-4">{state.error}</p>
        <Link to="/orders" className="btn-primary mt-6">Go to my orders</Link>
      </div>
    );
  }

  const { order } = state;
  const paid = order.paymentStatus === 'Paid';

  return (
    <div className="page max-w-lg py-20 text-center">
      <div className={`mx-auto grid h-16 w-16 place-items-center rounded-full text-3xl text-white ${paid ? 'bg-brand' : 'bg-alert'}`}>
        {paid ? '✓' : '!'}
      </div>
      <h1 className="mt-5 text-3xl font-bold">{paid ? 'Payment successful' : 'Payment declined'}</h1>
      <p className="mt-3 text-muted">
        {paid
          ? `We received ${rs(order.total)} for order #${shortId(order._id)}. Transaction ID: ${order.transactionId}.`
          : 'Your payment didn’t go through and you were not charged. Your cart is still saved.'}
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <Link to={`/order/${order._id}`} className="btn-primary">{paid ? 'View order' : 'Try paying again'}</Link>
        <Link to="/shop" className="btn-outline">Continue shopping</Link>
      </div>
    </div>
  );
}

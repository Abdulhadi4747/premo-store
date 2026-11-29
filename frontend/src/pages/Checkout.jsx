import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { rs } from '../api';

const METHODS = [
  { id: 'Card', title: 'Debit / Credit card', note: 'Visa or Mastercard' },
  { id: 'JazzCash', title: 'JazzCash', note: 'Pay from your JazzCash wallet' },
  { id: 'Easypaisa', title: 'Easypaisa', note: 'Pay from your Easypaisa wallet' },
  { id: 'COD', title: 'Cash on Delivery', note: 'Pay when your parcel arrives' },
];

export default function Checkout() {
  const { user, request } = useAuth();
  const { cart, subtotal, delivery, total, clear } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: user?.name || '', phone: user?.phone || '', city: '', address: '' });
  const [method, setMethod] = useState('Card');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (cart.length === 0) {
    return (
      <div className="page py-20 text-center">
        <h1 className="text-3xl font-bold">Your cart is empty</h1>
        <Link to="/shop" className="btn-primary mt-6">Start shopping</Link>
      </div>
    );
  }

  const field = (key) => ({ value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }), required: true });

  const placeOrder = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const order = await request('/orders', {
        method: 'POST',
        body: { items: cart.map((i) => ({ product: i._id, qty: i.qty })), shippingAddress: form, paymentMethod: method },
      });

      if (method === 'COD') {
        clear();
        navigate(`/order/${order._id}?placed=1`);
        return;
      }
      // Online payment: go to the secure payment gateway page
      const { redirectUrl } = await request('/payments/create-session', { method: 'POST', body: { orderId: order._id } });
      window.location.href = redirectUrl;
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="page py-8">
      <h1 className="text-3xl font-bold">Checkout</h1>
      <form onSubmit={placeOrder} className="mt-6 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <section className="card space-y-4 p-5">
            <h2 className="text-lg font-bold">Delivery details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="fullName" className="label">Full name</label>
                <input id="fullName" className="input" {...field('fullName')} />
              </div>
              <div>
                <label htmlFor="phone" className="label">Phone number</label>
                <input id="phone" className="input" placeholder="03XX XXXXXXX" pattern="03[0-9]{2}[ -]?[0-9]{7}" title="Enter a mobile number like 0300 1234567" {...field('phone')} />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="city" className="label">City</label>
                <input id="city" className="input" {...field('city')} />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="address" className="label">Full address</label>
                <textarea id="address" rows="3" className="input" placeholder="House, street, area" {...field('address')} />
              </div>
            </div>
          </section>

          <fieldset className="card space-y-3 p-5">
            <legend className="sr-only">Payment method</legend>
            <h2 className="text-lg font-bold">Payment method</h2>
            {METHODS.map((m) => (
              <label
                key={m.id}
                className={`flex cursor-pointer items-center gap-3 rounded-lg border p-4 ${method === m.id ? 'border-brand bg-mist' : 'border-line'}`}
              >
                <input type="radio" name="method" value={m.id} checked={method === m.id} onChange={() => setMethod(m.id)} className="accent-brand" />
                <span>
                  <span className="block font-semibold">{m.title}</span>
                  <span className="text-sm text-muted">{m.note}</span>
                </span>
              </label>
            ))}
          </fieldset>
        </div>

        <aside className="card h-fit space-y-3 p-5">
          <h2 className="text-lg font-bold">Your order</h2>
          <ul className="space-y-2 text-sm">
            {cart.map((i) => (
              <li key={i._id} className="flex justify-between gap-4">
                <span>{i.name} × {i.qty}</span>
                <span className="font-semibold">{rs(i.price * i.qty)}</span>
              </li>
            ))}
          </ul>
          <div className="space-y-2 border-t border-line pt-3 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{rs(subtotal)}</span></div>
            <div className="flex justify-between"><span>Delivery</span><span>{delivery ? rs(delivery) : 'Free'}</span></div>
          </div>
          <div className="flex justify-between border-t border-line pt-3 text-lg font-bold"><span>Total</span><span>{rs(total)}</span></div>
          {error && <p className="error-box">{error}</p>}
          <button disabled={busy} className="btn-brand w-full py-3">
            {busy ? 'Please wait…' : method === 'COD' ? 'Place order' : `Pay ${rs(total)}`}
          </button>
          <p className="text-center text-xs text-muted">🔒 Card and wallet details are entered on the payment gateway, not on Premo.</p>
        </aside>
      </form>
    </div>
  );
}

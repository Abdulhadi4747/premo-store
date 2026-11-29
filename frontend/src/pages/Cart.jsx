import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { FREE_DELIVERY_ABOVE, rs } from '../api';

export default function Cart() {
  const { cart, update, remove, subtotal, delivery, total } = useCart();

  if (cart.length === 0) {
    return (
      <div className="page py-20 text-center">
        <h1 className="text-3xl font-bold">Your cart is empty</h1>
        <p className="mt-2 text-muted">Browse the shop and add the products you like.</p>
        <Link to="/shop" className="btn-primary mt-6">Start shopping</Link>
      </div>
    );
  }

  return (
    <div className="page py-8">
      <h1 className="text-3xl font-bold">Your cart</h1>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_360px]">
        <ul className="card divide-y divide-line">
          {cart.map((i) => (
            <li key={i._id} className="flex gap-4 p-4">
              <img src={i.image} alt="" className="h-20 w-24 rounded-lg bg-white object-contain" />
              <div className="flex-1">
                <Link to={`/product/${i._id}`} className="font-semibold hover:text-brand">{i.name}</Link>
                <p className="text-sm text-muted">{rs(i.price)} each</p>
                <div className="mt-2 flex items-center gap-3">
                  <div className="flex items-center rounded-lg border border-line">
                    <button onClick={() => update(i._id, i.qty - 1)} className="px-3 py-1" aria-label={`Decrease ${i.name}`}>−</button>
                    <span className="w-8 text-center text-sm font-semibold">{i.qty}</span>
                    <button onClick={() => update(i._id, i.qty + 1)} className="px-3 py-1" aria-label={`Increase ${i.name}`}>+</button>
                  </div>
                  <button onClick={() => remove(i._id)} className="text-sm text-alert hover:underline">Remove</button>
                </div>
              </div>
              <p className="font-bold">{rs(i.price * i.qty)}</p>
            </li>
          ))}
        </ul>

        <aside className="card h-fit space-y-3 p-5">
          <h2 className="text-lg font-bold">Order summary</h2>
          <div className="flex justify-between text-sm"><span>Subtotal</span><span>{rs(subtotal)}</span></div>
          <div className="flex justify-between text-sm"><span>Delivery</span><span>{delivery ? rs(delivery) : 'Free'}</span></div>
          {delivery > 0 && (
            <p className="rounded-lg bg-mist px-3 py-2 text-xs">
              Add {rs(FREE_DELIVERY_ABOVE - subtotal)} more for free delivery.
            </p>
          )}
          <div className="flex justify-between border-t border-line pt-3 text-lg font-bold"><span>Total</span><span>{rs(total)}</span></div>
          <Link to="/checkout" className="btn-brand w-full py-3">Go to checkout</Link>
        </aside>
      </div>
    </div>
  );
}

import { createContext, useContext, useEffect, useState } from 'react';
import { DELIVERY_FEE, FREE_DELIVERY_ABOVE } from '../api';

const CartContext = createContext(null);

const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
};
const write = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable */
  }
};

export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => read('premoCart'));
  const [wishlist, setWishlist] = useState(() => read('premoWishlist'));

  useEffect(() => write('premoCart', cart), [cart]);
  useEffect(() => write('premoWishlist', wishlist), [wishlist]);

  const add = (p, qty = 1) =>
    setCart((c) => {
      const max = p.stock ?? 99;
      const existing = c.find((i) => i._id === p._id);
      if (existing) return c.map((i) => (i._id === p._id ? { ...i, qty: Math.min(i.qty + qty, max) } : i));
      return [...c, { _id: p._id, name: p.name, price: p.price, image: p.image, stock: p.stock, qty: Math.min(qty, max) }];
    });

  const update = (id, qty) =>
    setCart((c) =>
      qty <= 0 ? c.filter((i) => i._id !== id) : c.map((i) => (i._id === id ? { ...i, qty: Math.min(qty, i.stock ?? 99) } : i))
    );

  const remove = (id) => setCart((c) => c.filter((i) => i._id !== id));
  const clear = () => setCart([]);

  const toggleWish = (p) =>
    setWishlist((w) =>
      w.some((i) => i._id === p._id)
        ? w.filter((i) => i._id !== p._id)
        : [...w, { _id: p._id, name: p.name, brand: p.brand, price: p.price, oldPrice: p.oldPrice, image: p.image, stock: p.stock, rating: p.rating, numReviews: p.numReviews }]
    );
  const inWish = (id) => wishlist.some((i) => i._id === id);

  const count = cart.reduce((s, i) => s + i.qty, 0);
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE;

  return (
    <CartContext.Provider
      value={{ cart, add, update, remove, clear, count, subtotal, delivery, total: subtotal + delivery, wishlist, toggleWish, inWish }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);

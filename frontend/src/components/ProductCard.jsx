import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { rs } from '../api';
import { imageBg } from '../store';
import Stars from './Stars';

export default function ProductCard({ p }) {
  const { add, toggleWish, inWish } = useCart();
  const [added, setAdded] = useState(false);
  const off = p.oldPrice && p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
  const saved = inWish(p._id);

  const addToCart = () => {
    add(p);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <article className="card group flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="relative">
        <Link to={`/product/${p._id}`} className="block aspect-[4/3] overflow-hidden" style={{ background: imageBg(p.image, p.category) }}>
          <img src={p.image} alt={p.name} loading="lazy" className="h-full w-full object-contain p-2.5 transition duration-300 group-hover:scale-105" />
        </Link>
        {off > 0 && <span className="badge absolute left-3 top-3 bg-alert text-white">−{off}%</span>}
        <button
          onClick={() => toggleWish(p)}
          aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
          aria-pressed={saved}
          className={`absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white text-lg shadow ${saved ? 'text-alert' : 'text-muted'}`}
        >
          {saved ? '♥' : '♡'}
        </button>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-semibold text-muted">{p.brand}</p>
        <Link to={`/product/${p._id}`} className="mt-1 line-clamp-2 font-semibold leading-snug hover:text-brand">
          {p.name}
        </Link>
        <div className="mt-1.5"><Stars value={p.rating} count={p.numReviews} /></div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-lg font-bold">{rs(p.price)}</span>
          {off > 0 && <span className="text-sm text-muted line-through">{rs(p.oldPrice)}</span>}
        </div>
        <div className="mt-auto pt-4">
          <button onClick={addToCart} disabled={p.stock === 0} className="btn-primary w-full">
            {p.stock === 0 ? 'Out of stock' : added ? 'Added to cart' : 'Add to cart'}
          </button>
        </div>
      </div>
    </article>
  );
}

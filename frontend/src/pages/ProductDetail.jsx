import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, formatDate, rs } from '../api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import Stars from '../components/Stars';
import Loading from '../components/Loading';
import { imageBg } from '../store';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, request } = useAuth();
  const { add, toggleWish, inWish } = useCart();
  const [p, setP] = useState(null);
  const [error, setError] = useState('');
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [photo, setPhoto] = useState(0);
  const [review, setReview] = useState({ rating: 5, comment: '' });
  const [reviewMsg, setReviewMsg] = useState({ type: '', text: '' });

  const load = () => api(`/products/${id}`).then(setP).catch((e) => setError(e.message));
  useEffect(() => {
    setPhoto(0);
    load();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (error) return <div className="page py-16"><p className="error-box">{error}</p></div>;
  if (!p) return <Loading />;

  const off = p.oldPrice && p.oldPrice > p.price ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;

  const addToCart = () => {
    add(p, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      await request(`/products/${id}/reviews`, { method: 'POST', body: review });
      setReview({ rating: 5, comment: '' });
      setReviewMsg({ type: 'ok', text: 'Thanks! Your review is posted.' });
      load();
    } catch (err) {
      setReviewMsg({ type: 'error', text: err.message });
    }
  };

  return (
    <div className="page py-8">
      <nav className="text-sm text-muted">
        <Link to="/shop" className="hover:text-ink">Shop</Link> /{' '}
        <Link to={`/shop?category=${encodeURIComponent(p.category)}`} className="hover:text-ink">{p.category}</Link>
      </nav>

      <div className="mt-4 grid gap-10 md:grid-cols-2">
        <div>
          {(() => {
            const photos = p.images?.length ? p.images : [p.image];
            const current = photos[Math.min(photo, photos.length - 1)];
            return (
              <>
                <div className="card overflow-hidden" style={{ background: imageBg(current, p.category) }}>
                  <img src={current} alt={p.name} className="aspect-[4/3] w-full object-contain p-3" />
                </div>
                {photos.length > 1 && (
                  <div className="mt-3 flex gap-2.5">
                    {photos.map((src, n) => (
                      <button key={src} onClick={() => setPhoto(n)} aria-label={`Show photo ${n + 1}`}
                        className={`h-[72px] w-[72px] overflow-hidden rounded-lg border-2 bg-white ${n === photo ? 'border-brand' : 'border-line'}`}>
                        <img src={src} alt="" className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </>
            );
          })()}
        </div>

        <div>
          <p className="text-sm font-semibold text-muted">{p.brand}</p>
          <h1 className="mt-1 text-3xl font-bold leading-tight">{p.name}</h1>
          <div className="mt-2"><Stars value={p.rating} count={p.numReviews} /></div>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-3xl font-bold">{rs(p.price)}</span>
            {off > 0 && (
              <>
                <span className="text-lg text-muted line-through">{rs(p.oldPrice)}</span>
                <span className="badge bg-alert text-white">Save {off}%</span>
              </>
            )}
          </div>
          <p className={`mt-2 text-sm font-semibold ${p.stock > 0 ? 'text-green-700' : 'text-alert'}`}>
            {p.stock > 5 ? 'In stock' : p.stock > 0 ? `Only ${p.stock} left` : 'Out of stock'}
          </p>

          <p className="mt-5 leading-relaxed text-muted">{p.description}</p>

          {p.specs?.length > 0 && (
            <ul className="mt-5 space-y-1.5 text-sm">
              {p.specs.map((s) => (
                <li key={s} className="flex gap-2"><span className="text-brand">✓</span>{s}</li>
              ))}
            </ul>
          )}

          {p.stock > 0 && (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded-lg border border-line bg-white">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-3 py-2.5" aria-label="Decrease quantity">−</button>
                <span className="w-10 text-center font-semibold" aria-live="polite">{qty}</span>
                <button onClick={() => setQty((q) => Math.min(p.stock, q + 1))} className="px-3 py-2.5" aria-label="Increase quantity">+</button>
              </div>
              <button onClick={addToCart} className="btn-primary px-6">{added ? 'Added to cart' : 'Add to cart'}</button>
              <button
                onClick={() => {
                  add(p, qty);
                  navigate('/checkout');
                }}
                className="btn-brand px-6"
              >
                Buy now
              </button>
            </div>
          )}
          <button onClick={() => toggleWish(p)} className="mt-4 text-sm font-semibold text-brand hover:underline">
            {inWish(p._id) ? '♥ Saved to wishlist' : '♡ Save to wishlist'}
          </button>
        </div>
      </div>

      <section className="mt-14 grid gap-10 md:grid-cols-2">
        <div>
          <h2 className="text-2xl font-bold">Customer reviews</h2>
          {p.reviews.length === 0 && <p className="mt-3 text-muted">No reviews yet.</p>}
          <ul className="mt-4 space-y-4">
            {p.reviews.map((r) => (
              <li key={r._id} className="card p-4">
                <div className="flex items-center justify-between">
                  <strong>{r.name}</strong>
                  <span className="text-xs text-muted">{formatDate(r.createdAt)}</span>
                </div>
                <Stars value={r.rating} />
                {r.comment && <p className="mt-2 text-sm">{r.comment}</p>}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-2xl font-bold">Write a review</h2>
          {!user ? (
            <p className="mt-3 text-muted">
              <Link to={`/login?redirect=/product/${id}`} className="font-semibold text-brand">Log in</Link> to review a product you bought.
            </p>
          ) : (
            <form onSubmit={submitReview} className="card mt-4 space-y-4 p-5">
              <div>
                <label htmlFor="rating" className="label">Rating</label>
                <select id="rating" className="input" value={review.rating} onChange={(e) => setReview({ ...review, rating: Number(e.target.value) })}>
                  {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n > 1 ? 's' : ''}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="comment" className="label">Your review</label>
                <textarea id="comment" rows="3" className="input" value={review.comment} onChange={(e) => setReview({ ...review, comment: e.target.value })} />
              </div>
              {reviewMsg.text && (
                <p className={reviewMsg.type === 'error' ? 'error-box' : 'text-sm font-semibold text-green-700'}>{reviewMsg.text}</p>
              )}
              <button className="btn-primary">Post review</button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}

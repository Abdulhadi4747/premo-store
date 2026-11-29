import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { BRANDS, CATEGORIES } from '../store';
import Carousel from '../components/Carousel';
import CategoryRow from '../components/CategoryRow';
import Loading from '../components/Loading';

export default function Home() {
  const [products, setProducts] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/products').then(setProducts).catch((e) => setError(e.message));
  }, []);

  const byCat = (c) => (products || []).filter((p) => p.category === c);

  return (
    <>
      <section className="relative overflow-hidden bg-[#0B1424] text-white">
        <img src="/hero.svg" alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover object-right opacity-45 md:opacity-100" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B1424]/80 to-[#0B1424]/95 md:bg-gradient-to-r md:from-[#0B1424] md:via-[#0B1424]/85 md:to-transparent" />
        <div className="page relative flex flex-col justify-center py-14 md:min-h-[560px] md:py-20">
          <span className="inline-flex items-center gap-2.5 self-start rounded-full border border-[#3BB3BD]/45 bg-[#3BB3BD]/15 px-3.5 py-1.5 text-xs font-bold text-[#8FE1E7]">
            <i className="h-2 w-2 rounded-full bg-[#3BB3BD] shadow-[0_0_0_4px_rgba(59,179,189,.25)]" />
            New arrivals · Winter 2026
          </span>
          <h1 className="mt-5 max-w-[13ch] text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
            Tech you’ll love, <span className="text-[#5FD0D8]">delivered</span> to your door.
          </h1>
          <p className="mb-8 mt-5 max-w-xl text-lg text-white/80">
            Phones, watches, earbuds, speakers, chargers, creator gear and furniture from trusted brands, with secure online payment and delivery across Pakistan.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/shop" className="btn-brand px-6 py-3.5 text-base">Shop all products</Link>
            <Link to="/shop?sort=price-asc" className="btn border border-white/35 bg-white/5 px-6 py-3.5 text-base text-white hover:bg-white/10">See best prices</Link>
          </div>
          <div className="mt-11 flex flex-wrap gap-9">
            {[[products ? `${products.length}+` : '180+', `Products in ${CATEGORIES.length} categories`], ['Free', 'Delivery over Rs 5,000'], ['4 ways', 'To pay securely']].map(([b, s]) => (
              <div key={s}><b className="block font-display text-2xl">{b}</b><span className="text-sm text-white/65">{s}</span></div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-line bg-white">
        <div className="page grid gap-4 py-5 text-sm sm:grid-cols-3">
          <p><strong>Secure payment</strong> <span className="text-muted">Card, JazzCash, Easypaisa or Cash on Delivery</span></p>
          <p><strong>Free delivery</strong> <span className="text-muted">On orders over Rs 5,000</span></p>
          <p><strong>Genuine products</strong> <span className="text-muted">From trusted brands</span></p>
        </div>
      </section>

      <section className="page"><Carousel /></section>

      <section className="page pt-11">
        <h2 className="text-2xl font-bold">Shop by category</h2>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {CATEGORIES.map((c) => (
            <Link key={c.name} to={`/shop?category=${encodeURIComponent(c.name)}`} className="card flex items-center gap-3 p-4 font-semibold hover:border-brand">
              <span className="text-3xl" aria-hidden="true">{c.icon}</span>{c.name}
            </Link>
          ))}
        </div>
      </section>

      <section className="page">
        <div className="mt-12 flex flex-wrap items-center justify-center gap-x-11 gap-y-3 border-y border-line py-6">
          <small className="w-full text-center text-xs font-bold uppercase tracking-widest text-muted">Brands we carry</small>
          {BRANDS.map((b) => <span key={b} className="font-display text-xl font-bold text-muted/80">{b}</span>)}
        </div>
      </section>

      {error && <div className="page pt-8"><p className="error-box">{error}</p></div>}
      {!products && !error && <Loading />}

      {products && CATEGORIES.slice(0, 3).map((c) => <CategoryRow key={c.name} name={c.name} products={byCat(c.name)} />)}

      {products && (
        <section className="page">
          <div className="mt-12 flex flex-wrap items-center justify-between gap-6 overflow-hidden rounded-2xl p-8 text-white sm:p-11"
            style={{ background: 'radial-gradient(circle at 82% 40%,rgba(219,39,119,.55),transparent 42%),radial-gradient(circle at 10% 110%,rgba(14,124,134,.6),transparent 45%),linear-gradient(120deg,#1B2A4A,#35204F)' }}>
            <div>
              <h2 className="max-w-[17ch] text-2xl font-bold sm:text-4xl">Creator week: ring lights, gimbals and mics</h2>
              <p className="mb-5 mt-3 max-w-md text-white/80">Everything you need to shoot better videos for TikTok, YouTube and online classes.</p>
              <Link to="/shop?category=Content%20Creation" className="btn bg-white text-ink hover:bg-white/90">Shop creator gear</Link>
            </div>
            <div className="flex gap-3 text-7xl drop-shadow-xl sm:text-8xl" aria-hidden="true"><span>💡</span><span>🎤</span></div>
          </div>
        </section>
      )}

      {products && CATEGORIES.slice(3).map((c) => <CategoryRow key={c.name} name={c.name} products={byCat(c.name)} />)}
    </>
  );
}

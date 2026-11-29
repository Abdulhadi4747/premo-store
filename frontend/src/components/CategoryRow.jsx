import { useRef } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from './ProductCard';

export default function CategoryRow({ name, products }) {
  const box = useRef(null);
  if (!products.length) return null;
  const scroll = (d) => box.current?.scrollBy({ left: d * box.current.clientWidth * 0.9, behavior: 'smooth' });

  return (
    <section className="page pt-11">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">{name}</h2>
          <p className="text-sm text-muted">{products.length} products</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => scroll(-1)} aria-label={`Scroll ${name} left`} className="grid h-9 w-9 place-items-center rounded-full border border-line bg-white text-xl hover:border-ink">‹</button>
          <button onClick={() => scroll(1)} aria-label={`Scroll ${name} right`} className="grid h-9 w-9 place-items-center rounded-full border border-line bg-white text-xl hover:border-ink">›</button>
          <Link to={`/shop?category=${encodeURIComponent(name)}`} className="ml-1 text-sm font-semibold text-brand hover:underline">View all</Link>
        </div>
      </div>
      <div ref={box} className="mt-4 grid snap-x auto-cols-[minmax(220px,236px)] grid-flow-col gap-4 overflow-x-auto pb-4 pt-1">
        {products.map((p) => <div key={p._id} className="snap-start"><ProductCard p={p} /></div>)}
      </div>
    </section>
  );
}

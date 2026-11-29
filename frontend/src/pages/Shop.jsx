import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api';
import ProductCard from '../components/ProductCard';
import Loading from '../components/Loading';

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState(null);
  const [meta, setMeta] = useState({ categories: [], brands: [] });
  const [error, setError] = useState('');
  const [price, setPrice] = useState({ min: params.get('min') || '', max: params.get('max') || '' });

  useEffect(() => {
    api('/products/meta').then(setMeta).catch(() => {});
  }, []);

  useEffect(() => {
    setProducts(null);
    setError('');
    api(`/products?${params.toString()}`).then(setProducts).catch((e) => setError(e.message));
  }, [params]);

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  };

  const applyPrice = (e) => {
    e.preventDefault();
    const next = new URLSearchParams(params);
    ['min', 'max'].forEach((k) => (price[k] ? next.set(k, price[k]) : next.delete(k)));
    setParams(next);
  };

  const category = params.get('category') || '';
  const search = params.get('search') || '';

  return (
    <div className="page py-8">
      <h1 className="text-3xl font-bold">{search ? `Results for “${search}”` : category || 'All products'}</h1>

      <div className="mt-6 grid gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="space-y-6">
          <div>
            <p className="label">Category</p>
            <div className="flex flex-wrap gap-2 lg:flex-col lg:items-start">
              {['', ...meta.categories].map((c) => (
                <button
                  key={c || 'all'}
                  onClick={() => setParam('category', c)}
                  className={`rounded-lg px-3 py-1.5 text-sm ${category === c ? 'bg-ink text-white' : 'hover:bg-mist'}`}
                >
                  {c || 'All categories'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="brand" className="label">Brand</label>
            <select id="brand" className="input" value={params.get('brand') || ''} onChange={(e) => setParam('brand', e.target.value)}>
              <option value="">All brands</option>
              {meta.brands.map((b) => <option key={b}>{b}</option>)}
            </select>
          </div>

          <form onSubmit={applyPrice}>
            <p className="label">Price (Rs)</p>
            <div className="flex gap-2">
              <input className="input" type="number" min="0" placeholder="Min" aria-label="Minimum price" value={price.min} onChange={(e) => setPrice({ ...price, min: e.target.value })} />
              <input className="input" type="number" min="0" placeholder="Max" aria-label="Maximum price" value={price.max} onChange={(e) => setPrice({ ...price, max: e.target.value })} />
            </div>
            <button className="btn-outline mt-2 w-full">Apply price</button>
          </form>

          <button
            onClick={() => {
              setPrice({ min: '', max: '' });
              setParams({});
            }}
            className="text-sm font-semibold text-brand hover:underline"
          >
            Clear all filters
          </button>
        </aside>

        <section>
          <div className="mb-4 flex items-center justify-between gap-4">
            <p className="text-sm text-muted">{products ? `${products.length} products` : ''}</p>
            <select aria-label="Sort products" className="input w-auto" value={params.get('sort') || ''} onChange={(e) => setParam('sort', e.target.value)}>
              <option value="">Newest first</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="rating">Top rated</option>
            </select>
          </div>

          {error && <p className="error-box">{error}</p>}
          {!products && !error && <Loading />}
          {products?.length === 0 && (
            <div className="card p-10 text-center">
              <p className="font-semibold">No products match these filters.</p>
              <p className="mt-1 text-sm text-muted">Try another search word or clear the filters.</p>
            </div>
          )}
          {products?.length > 0 && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((p) => <ProductCard key={p._id} p={p} />)}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

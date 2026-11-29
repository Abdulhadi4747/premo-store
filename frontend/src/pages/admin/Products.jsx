import { useEffect, useState } from 'react';
import { api, rs } from '../../api';
import { useAuth } from '../../context/AuthContext';
import Loading from '../../components/Loading';

const EMPTY = { name: '', brand: '', category: '', price: '', oldPrice: '', stock: '', images: [], description: '', specs: '', featured: false };

// Resize an uploaded photo in the browser and return it as data the server can save
function readPhoto(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const k = Math.min(1, 800 / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * k);
        c.height = Math.round(img.height * k);
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', 0.82));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function Products() {
  const { request } = useAuth();
  const [products, setProducts] = useState(null);
  const [categories, setCategories] = useState([]);
  const [editing, setEditing] = useState(null); // null = closed, {} = new, product = edit
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');

  const load = () => {
    api('/products').then(setProducts).catch((e) => setError(e.message));
    api('/products/meta').then((m) => setCategories(m.categories)).catch(() => {});
  };
  useEffect(load, []);

  const [link, setLink] = useState('');

  const open = async (p) => {
    setError('');
    setLink('');
    if (!p) { setEditing({}); setForm(EMPTY); return; }
    try {
      const full = await api(`/products/${p._id}`); // the list doesn't include every photo
      setEditing(full);
      setForm({ ...EMPTY, ...full, oldPrice: full.oldPrice || '', specs: (full.specs || []).join('\n'), images: full.images?.length ? full.images : [full.image] });
    } catch (err) {
      setError(err.message);
    }
  };

  const addPhotos = async (files) => {
    try {
      const added = await Promise.all([...files].map(readPhoto));
      setForm((f) => ({ ...f, images: [...f.images, ...added] }));
    } catch {
      setError('One of the files could not be read as an image.');
    }
  };
  const removePhoto = (n) => setForm((f) => ({ ...f, images: f.images.filter((_, i) => i !== n) }));
  const makeMain = (n) => setForm((f) => ({ ...f, images: [f.images[n], ...f.images.filter((_, i) => i !== n)] }));

  const save = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.images.length) { setError('Add at least one photo.'); return; }
    try {
      if (editing._id) await request(`/products/${editing._id}`, { method: 'PUT', body: form });
      else await request('/products', { method: 'POST', body: form });
      setEditing(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const del = async (p) => {
    if (!window.confirm(`Delete “${p.name}”? This can’t be undone.`)) return;
    try {
      await request(`/products/${p._id}`, { method: 'DELETE' });
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const input = (key, props = {}) => (
    <input id={key} className="input" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} {...props} />
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted">{products ? `${products.length} products` : ''}</p>
        <button onClick={() => open(null)} className="btn-brand">Add product</button>
      </div>
      {error && !editing && <p className="error-box">{error}</p>}

      {editing && (
        <form onSubmit={save} className="card grid gap-4 p-5 sm:grid-cols-2">
          <h2 className="text-lg font-bold sm:col-span-2">{editing._id ? 'Edit product' : 'New product'}</h2>
          <div className="sm:col-span-2"><label htmlFor="name" className="label">Product name</label>{input('name', { required: true })}</div>
          <div><label htmlFor="brand" className="label">Brand</label>{input('brand', { required: true })}</div>
          <div>
            <label htmlFor="category" className="label">Category</label>
            {input('category', { required: true, list: 'category-list' })}
            <datalist id="category-list">{categories.map((c) => <option key={c} value={c} />)}</datalist>
          </div>
          <div><label htmlFor="price" className="label">Price (Rs)</label>{input('price', { type: 'number', min: 0, required: true })}</div>
          <div><label htmlFor="oldPrice" className="label">Old price (Rs, optional)</label>{input('oldPrice', { type: 'number', min: 0 })}</div>
          <div><label htmlFor="stock" className="label">Stock</label>{input('stock', { type: 'number', min: 0, required: true })}</div>
          <div className="sm:col-span-2">
            <span className="label">Photos (the first one is shown on the product card)</span>
            <div className="flex flex-wrap gap-3">
              {form.images.map((src, n) => (
                <div key={n} className="relative h-24 w-28 overflow-hidden rounded-lg border border-line bg-white">
                  <img src={src} alt="" className="h-full w-full object-contain" />
                  {n === 0 && <span className="badge absolute left-1 top-1 bg-brand text-white">Main</span>}
                  <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/55 px-1.5 py-0.5 text-[11px] text-white">
                    {n > 0 ? <button type="button" onClick={() => makeMain(n)}>Make main</button> : <span />}
                    <button type="button" onClick={() => removePhoto(n)} aria-label={`Remove photo ${n + 1}`}>Remove</button>
                  </div>
                </div>
              ))}
              <label className="grid h-24 w-28 cursor-pointer place-items-center rounded-lg border-2 border-dashed border-line text-center text-xs font-semibold text-muted hover:border-brand">
                + Upload photos
                <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { addPhotos(e.target.files); e.target.value = ''; }} />
              </label>
            </div>
            <div className="mt-2 flex gap-2">
              <input className="input" placeholder="…or paste an image link (https://…)" value={link} onChange={(e) => setLink(e.target.value)} aria-label="Image link" />
              <button type="button" className="btn-outline" onClick={() => { if (link.trim()) { setForm((f) => ({ ...f, images: [...f.images, link.trim()] })); setLink(''); } }}>Add</button>
            </div>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="description" className="label">Description</label>
            <textarea id="description" rows="3" className="input" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="specs" className="label">Specifications (one per line)</label>
            <textarea id="specs" rows="4" className="input" value={form.specs} onChange={(e) => setForm({ ...form, specs: e.target.value })} />
          </div>
          <label className="flex items-center gap-2 text-sm font-semibold sm:col-span-2">
            <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} className="accent-brand" />
            Show on home page as featured
          </label>
          {error && <p className="error-box sm:col-span-2">{error}</p>}
          <div className="flex gap-3 sm:col-span-2">
            <button className="btn-primary">{editing._id ? 'Save changes' : 'Add product'}</button>
            <button type="button" onClick={() => setEditing(null)} className="btn-outline">Cancel</button>
          </div>
        </form>
      )}

      {!products ? <Loading /> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[720px]">
            <thead className="border-b border-line">
              <tr><th className="th">Product</th><th className="th">Category</th><th className="th">Price</th><th className="th">Stock</th><th className="th"><span className="sr-only">Actions</span></th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {products.map((p) => (
                <tr key={p._id}>
                  <td className="td">
                    <div className="flex items-center gap-3">
                      <img src={p.image} alt="" className="h-10 w-12 rounded bg-white object-contain" />
                      <div><p className="font-semibold">{p.name}</p><p className="text-xs text-muted">{p.brand}</p></div>
                    </div>
                  </td>
                  <td className="td">{p.category}</td>
                  <td className="td">{rs(p.price)}</td>
                  <td className={`td font-semibold ${p.stock <= 5 ? 'text-alert' : ''}`}>{p.stock}</td>
                  <td className="td whitespace-nowrap text-right">
                    <button onClick={() => open(p)} className="font-semibold text-brand hover:underline">Edit</button>
                    <button onClick={() => del(p)} className="ml-4 font-semibold text-alert hover:underline">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

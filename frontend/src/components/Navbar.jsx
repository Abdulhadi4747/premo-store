import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count, wishlist } = useCart();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [menu, setMenu] = useState(false);

  const search = (e) => {
    e.preventDefault();
    navigate(q.trim() ? `/shop?search=${encodeURIComponent(q.trim())}` : '/shop');
  };

  const searchForm = (cls) => (
    <form onSubmit={search} className={cls} role="search">
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search phones, earbuds, chargers…"
        className="input rounded-r-none"
        aria-label="Search products"
      />
      <button className="btn-primary rounded-l-none">Search</button>
    </form>
  );

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
      <div className="page flex h-16 items-center gap-6">
        <Link to="/" className="font-display text-2xl font-bold tracking-tight text-ink">
          Premo
        </Link>
        {searchForm('hidden max-w-xl flex-1 md:flex')}
        <nav className="ml-auto flex items-center gap-1 text-sm font-semibold">
          <NavLink to="/shop" className="navlink">Shop</NavLink>
          <NavLink to="/wishlist" className="navlink hidden sm:block">
            Wishlist{wishlist.length > 0 && ` (${wishlist.length})`}
          </NavLink>
          <NavLink to="/cart" className="navlink flex items-center gap-1.5">
            Cart
            <span className="rounded-full bg-brand px-2 py-0.5 text-xs text-white">{count}</span>
          </NavLink>
          {user ? (
            <div className="relative">
              <button onClick={() => setMenu((m) => !m)} className="navlink" aria-expanded={menu}>
                {user.name.split(' ')[0]} ▾
              </button>
              {menu && (
                <div className="card absolute right-0 mt-2 w-48 py-1 shadow-lg" onMouseLeave={() => setMenu(false)}>
                  <Link to="/orders" onClick={() => setMenu(false)} className="menu-item">My orders</Link>
                  <Link to="/wishlist" onClick={() => setMenu(false)} className="menu-item sm:hidden">Wishlist</Link>
                  {user.isAdmin && (
                    <Link to="/admin" onClick={() => setMenu(false)} className="menu-item">Admin panel</Link>
                  )}
                  <button
                    onClick={() => {
                      logout();
                      setMenu(false);
                      navigate('/');
                    }}
                    className="menu-item"
                  >
                    Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <NavLink to="/login" className="navlink">Log in</NavLink>
          )}
        </nav>
      </div>
      <div className="page pb-3 md:hidden">{searchForm('flex')}</div>
    </header>
  );
}

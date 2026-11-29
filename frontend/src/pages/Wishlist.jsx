import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';

export default function Wishlist() {
  const { wishlist } = useCart();
  return (
    <div className="page py-8">
      <h1 className="text-3xl font-bold">Wishlist</h1>
      {wishlist.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-muted">Tap ♡ on any product to save it here for later.</p>
          <Link to="/shop" className="btn-primary mt-6">Browse products</Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {wishlist.map((p) => <ProductCard key={p._id} p={p} />)}
        </div>
      )}
    </div>
  );
}

import { Link } from 'react-router-dom';
import { STORE } from '../store';

const shopLinks = ['Mobile Phones', 'Watches', 'Audio', 'Charging', 'Furniture'];
const helpLinks = [['/contact', 'Contact us'], ['/returns', 'Returns and refunds'], ['/privacy', 'Privacy policy'], ['/terms', 'Terms and conditions'], ['/about', 'About Premo']];

export default function Footer() {
  return (
    <footer className="mt-16 bg-ink text-white/80">
      <div className="page grid gap-8 py-12 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-display text-2xl font-bold text-white">Premo</p>
          <p className="mt-2 max-w-xs">Phones, watches, audio, chargers, creator gear and furniture, delivered across Pakistan.</p>
          <p className="mt-3">{STORE.phone}<br />{STORE.email}</p>
        </div>
        <div>
          <p className="mb-3 font-semibold text-white">Shop</p>
          <ul className="space-y-2">
            {shopLinks.map((c) => (
              <li key={c}><Link to={`/shop?category=${encodeURIComponent(c)}`} className="hover:text-white hover:underline">{c}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-3 font-semibold text-white">Help</p>
          <ul className="space-y-2">
            {helpLinks.map(([to, label]) => (
              <li key={to}><Link to={to} className="hover:text-white hover:underline">{label}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-3 font-semibold text-white">We accept</p>
          <p>Visa and Mastercard, JazzCash, Easypaisa and Cash on Delivery.</p>
          <p className="mt-2">Free delivery on orders over Rs 5,000.</p>
          <p className="mt-2">7-day returns on eligible items.</p>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs">
        © {new Date().getFullYear()} Premo. University project by Abdul Hadi.
      </div>
    </footer>
  );
}

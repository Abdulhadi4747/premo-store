import { Link } from 'react-router-dom';
import InfoPage from './InfoPage';
import { CATEGORIES } from '../../store';

export default function About() {
  return (
    <InfoPage title="About Premo" lead="Premo is an online store for phones, watches, audio, chargers, creator gear and furniture, delivering to every major city in Pakistan.">
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[['180+', 'Products'], [CATEGORIES.length, 'Categories'], ['4', 'Ways to pay'], ['3–5 days', 'Delivery']].map(([b, s]) => (
          <div key={s} className="card p-4"><b className="block font-display text-2xl text-brand">{b}</b><span className="text-sm text-muted">{s}</span></div>
        ))}
      </div>
      <h2>What we do</h2>
      <p>We bring trusted brands like Apple, Samsung, Rolex, Rado, JBL, Anker and Logitech together in one place, with clear prices, real stock levels and honest product details. You can browse, compare and order in a few minutes, and pay the way that suits you.</p>
      <h2>Why shop with Premo</h2>
      <ul>
        <li><strong>Genuine products</strong> with the brand’s warranty card where the brand offers one.</li>
        <li><strong>Secure payment</strong> by card, JazzCash or Easypaisa. Your card and wallet details are entered on the payment gateway, never on Premo.</li>
        <li><strong>Cash on Delivery</strong> if you prefer to pay when your parcel arrives.</li>
        <li><strong>Free delivery</strong> on orders over Rs 5,000.</li>
        <li><strong>7-day returns</strong> on eligible items. See our <Link to="/returns">return policy</Link>.</li>
        <li><strong>Real people on WhatsApp</strong> to help you choose the right product.</li>
      </ul>
      <h2>Our story</h2>
      <p>Premo started as a final year university project by Abdul Hadi. Many electronics sellers in Pakistan still take orders through WhatsApp chats and Facebook pages, where prices are unclear, orders get mixed up and online payment is hard to verify. Premo shows how a single seller can run a modern online store with a full catalogue, secure checkout and an admin panel to manage products and orders.</p>
      <div className="mt-7 flex flex-wrap gap-3">
        <Link to="/shop" className="btn-primary">Start shopping</Link>
        <Link to="/contact" className="btn-outline">Contact us</Link>
      </div>
    </InfoPage>
  );
}

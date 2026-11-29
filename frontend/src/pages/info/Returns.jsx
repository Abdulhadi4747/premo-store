import { Link } from 'react-router-dom';
import InfoPage from './InfoPage';

export default function Returns() {
  return (
    <InfoPage title="Returns and refunds" updated lead="If something isn’t right with your order, we’ll fix it. You can return eligible items within 7 days of delivery.">
      <h2>What you can return</h2>
      <ul>
        <li>A wrong item, or the wrong model, colour or size.</li>
        <li>An item that arrived damaged or doesn’t work when you first use it.</li>
        <li>An unopened item in its original sealed box, if you change your mind.</li>
      </ul>
      <h2>What we can’t accept</h2>
      <ul>
        <li>Opened earbuds, earphones and headsets, for hygiene reasons, unless they are faulty.</li>
        <li>Screen protectors and lens protectors that have been applied.</li>
        <li>Items damaged by misuse, water or a fall after delivery.</li>
        <li>Items returned without the original box, accessories or warranty card.</li>
      </ul>
      <div className="mt-4 rounded-lg border-l-4 border-brand bg-mist px-4 py-3"><strong>Furniture:</strong> please check your furniture when it’s delivered. Report any damage within 48 hours with photos, so we can arrange a repair or replacement.</div>
      <h2>How to return an item</h2>
      <ol>
        <li>Message us on WhatsApp or the <Link to="/contact">contact form</Link> within 7 days, with your order number and a photo of the item.</li>
        <li>We’ll confirm your return and arrange a pickup in major cities, or share an address to send it to.</li>
        <li>We inspect the item within 3 working days of receiving it.</li>
        <li>We send a replacement or a refund, whichever you prefer.</li>
      </ol>
      <h2>Refunds</h2>
      <ul>
        <li><strong>Card, JazzCash or Easypaisa:</strong> refunded to the same account within 7 to 10 working days.</li>
        <li><strong>Cash on Delivery:</strong> refunded by bank transfer, JazzCash or Easypaisa within 7 working days.</li>
        <li>Delivery charges are refunded only if the return is because of our mistake or a faulty item.</li>
      </ul>
      <h2>Cancelling an order</h2>
      <p>You can cancel free of charge before your order is shipped. Message us with your order number. Once an order is shipped, please follow the return steps above.</p>
      <h2>Warranty</h2>
      <p>Many products come with the brand’s official warranty. Keep the warranty card and box. If a product develops a fault during its warranty period, contact us and we’ll help you make the claim with the brand or its service centre.</p>
    </InfoPage>
  );
}

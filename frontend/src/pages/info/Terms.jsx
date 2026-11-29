import { Link } from 'react-router-dom';
import InfoPage from './InfoPage';

export default function Terms() {
  return (
    <InfoPage title="Terms and conditions" updated lead="By using the Premo website or placing an order, you agree to these terms. Please read them carefully.">
      <h2>1. Your account</h2>
      <p>You’re responsible for keeping your password safe and for all activity on your account. Please give us correct and complete details so we can deliver your orders.</p>
      <h2>2. Prices and availability</h2>
      <p>All prices are in Pakistani Rupees. Prices and stock can change without notice. If we list a product at a wrong price by mistake, we’ll contact you before shipping, and you can cancel the order for a full refund.</p>
      <h2>3. Product information</h2>
      <p>We try to show every product accurately. Product photos are for illustration, and colours may look slightly different on your screen. Specifications are provided by the brands.</p>
      <h2>4. Orders</h2>
      <p>An order is confirmed when you receive an order number. We may cancel an order if a product is out of stock, the payment can’t be verified or the order looks fraudulent. If we cancel a paid order, we refund you in full.</p>
      <h2>5. Payment</h2>
      <p>You can pay by debit or credit card, JazzCash, Easypaisa or Cash on Delivery. Online payments are processed by a secure third-party payment gateway.</p>
      <h2>6. Delivery</h2>
      <p>We usually deliver in 3 to 5 working days in major cities and 5 to 7 working days elsewhere. Delivery is free on orders over Rs 5,000, otherwise a Rs 250 delivery charge applies. Delays caused by the courier, weather or public holidays may happen.</p>
      <h2>7. Returns and warranty</h2>
      <p>Returns are handled under our <Link to="/returns">return policy</Link>. Brand warranties are provided by the brand or its authorised service centre.</p>
      <h2>8. Limitation of liability</h2>
      <p>Premo is not responsible for indirect losses, such as loss of data, that result from using a product. Our total liability for any order is limited to the amount you paid for it.</p>
      <h2>9. Governing law</h2>
      <p>These terms are governed by the laws of Pakistan.</p>
      <h2>10. Changes and contact</h2>
      <p>We may update these terms from time to time. The latest version is always on this page. For any questions, <Link to="/contact">contact us</Link>.</p>
    </InfoPage>
  );
}

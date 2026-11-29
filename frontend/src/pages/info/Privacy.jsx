import { Link } from 'react-router-dom';
import InfoPage from './InfoPage';

export default function Privacy() {
  return (
    <InfoPage title="Privacy policy" updated lead="This policy explains what information Premo collects, why we need it and how we keep it safe.">
      <h2>Information we collect</h2>
      <ul>
        <li><strong>Account details:</strong> your name, email address, phone number and password (stored in encrypted form).</li>
        <li><strong>Order details:</strong> your delivery address, the products you buy and your order history.</li>
        <li><strong>Messages:</strong> anything you send us through the contact form or WhatsApp.</li>
      </ul>
      <h2>Payment information</h2>
      <p>When you pay by card, JazzCash or Easypaisa, you enter your details on the payment gateway’s secure page. Premo never sees or stores your full card number, CVV or wallet PIN. We only receive a confirmation and a transaction ID.</p>
      <h2>How we use your information</h2>
      <ul>
        <li>To process and deliver your orders.</li>
        <li>To contact you about your order, a return or a question you asked.</li>
        <li>To improve our website and the products we stock.</li>
        <li>To send offers, only if you agree to receive them.</li>
      </ul>
      <h2>Who we share it with</h2>
      <p>We share only what’s needed with our courier partner (to deliver your parcel) and our payment gateway (to process your payment). We never sell or rent your personal information.</p>
      <h2>Cookies and browser storage</h2>
      <p>We use your browser’s storage to remember your cart, wishlist and login, so they are still there when you come back. You can clear them at any time from your browser settings.</p>
      <h2>Keeping your data safe</h2>
      <p>Our website uses HTTPS encryption, passwords are stored in encrypted form, and only authorised staff can see order details.</p>
      <h2>Your choices</h2>
      <p>You can ask us to show, correct or delete your personal information at any time. <Link to="/contact">Contact us</Link> and we’ll respond within 7 working days.</p>
      <h2>Changes to this policy</h2>
      <p>If we change this policy, we’ll update the date at the top of this page.</p>
    </InfoPage>
  );
}

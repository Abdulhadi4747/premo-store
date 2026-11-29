/*
 * Online payment
 * ---------------
 * This file follows the same flow as real Pakistani gateways (Safepay, JazzCash, Easypaisa):
 *   1. create-session  -> backend asks the gateway for a secure payment page
 *   2. gateway page    -> customer enters card / wallet details on the gateway (not on Premo)
 *   3. redirect back   -> gateway sends the result with a signed signature
 *   4. verify          -> backend checks the signature before marking the order as Paid
 *
 * For the university demo, steps 2-3 use a built-in SANDBOX gateway, so no real money is charged.
 * To go live, replace the sandbox page with your gateway's API using its merchant keys.
 */
const express = require('express');
const crypto = require('crypto');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const { protect } = require('../middleware/auth');
const { ah, httpError, reduceStock } = require('../utils/helpers');

const router = express.Router();

const sign = (...parts) =>
  crypto.createHmac('sha256', process.env.PAYMENT_SECRET).update(parts.join('|')).digest('hex');

const safeEqual = (a, b) => {
  const A = Buffer.from(String(a));
  const B = Buffer.from(String(b));
  return A.length === B.length && crypto.timingSafeEqual(A, B);
};

const tokenIsValid = (order, expires, token) =>
  token && expires && Date.now() < Number(expires) && safeEqual(sign(order._id, order.total, expires), token);

const rs = (n) => 'Rs ' + Number(n).toLocaleString('en-PK');

// Step 1: POST /api/payments/create-session
router.post('/create-session', protect, ah(async (req, res) => {
  const { orderId } = req.body;
  if (!mongoose.isValidObjectId(orderId)) throw httpError(404, 'Order not found');
  const order = await Order.findById(orderId);
  if (!order || !order.user.equals(req.user._id)) throw httpError(404, 'Order not found');
  if (order.paymentMethod === 'COD') throw httpError(400, 'This order is Cash on Delivery');
  if (order.paymentStatus === 'Paid') throw httpError(400, 'This order is already paid');

  const expires = Date.now() + 15 * 60 * 1000; // session valid for 15 minutes
  const token = sign(order._id, order.total, expires);
  res.json({
    redirectUrl: `${process.env.BACKEND_URL}/api/payments/gateway/${order._id}?expires=${expires}&token=${token}`,
  });
}));

// Step 2: sandbox gateway page
function gatewayPage(order, expires, token, error = '') {
  const isCard = order.paymentMethod === 'Card';
  const fields = isCard
    ? `<label>Card number<input name="card" inputmode="numeric" maxlength="19" placeholder="4242 4242 4242 4242" required></label>
       <div class="row">
         <label>Expiry (MM/YY)<input name="exp" placeholder="12/28" maxlength="5" required></label>
         <label>CVV<input name="cvv" inputmode="numeric" maxlength="3" placeholder="123" required></label>
       </div>
       <label>Name on card<input name="holder" required></label>`
    : `<label>${order.paymentMethod} mobile number<input name="wallet" inputmode="numeric" maxlength="11" placeholder="03XXXXXXXXX" required></label>
       <label>MPIN<input name="pin" type="password" inputmode="numeric" maxlength="4" placeholder="4 digits" required></label>`;
  const help = isCard
    ? 'Test card 4242 4242 4242 4242 is approved. Card 4000 0000 0000 0002 is declined.'
    : 'Any number starting with 03 works. MPIN 0000 is declined, any other 4 digits are approved.';

  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Premo Pay – Secure checkout</title>
<style>
*{box-sizing:border-box}body{margin:0;font-family:system-ui,Segoe UI,Arial,sans-serif;background:#F6F8FA;color:#1B2A4A;display:grid;place-items:center;min-height:100vh;padding:16px}
.box{background:#fff;border:1px solid #D9E1E8;border-radius:16px;width:100%;max-width:420px;overflow:hidden}
.top{background:#1B2A4A;color:#fff;padding:20px 24px}.top small{opacity:.75}.amount{font-size:28px;font-weight:700;margin-top:4px}
form{padding:24px;display:grid;gap:14px}label{display:grid;gap:6px;font-size:14px;font-weight:600}
input{font:inherit;padding:11px 12px;border:1px solid #D9E1E8;border-radius:8px}input:focus{outline:2px solid #0E7C86;border-color:#0E7C86}
.row{display:grid;grid-template-columns:1fr 1fr;gap:12px}button{font:inherit;font-weight:700;padding:13px;border:0;border-radius:8px;background:#0E7C86;color:#fff;cursor:pointer}
.err{background:#FEECE6;color:#9A3412;padding:10px 12px;border-radius:8px;font-size:14px}
.help{background:#E8F3F4;padding:10px 12px;border-radius:8px;font-size:13px}.cancel{text-align:center;font-size:14px;color:#5A6472}
.lock{font-size:12px;color:#5A6472;text-align:center}
</style></head><body><div class="box">
<div class="top"><small>Premo Pay · Sandbox · ${order.paymentMethod}</small><div class="amount">${rs(order.total)}</div><small>Order #${String(order._id).slice(-8).toUpperCase()}</small></div>
<form method="POST" action="/api/payments/gateway/${order._id}/pay">
${error ? `<div class="err">${error}</div>` : ''}
<input type="hidden" name="expires" value="${expires}"><input type="hidden" name="token" value="${token}">
${fields}
<div class="help">${help}</div>
<button type="submit">Pay ${rs(order.total)}</button>
<p class="lock">🔒 Your details are handled by the payment gateway. Premo never stores them.</p>
<a class="cancel" href="${process.env.FRONTEND_URL}/order/${order._id}">Cancel and return to Premo</a>
</form></div></body></html>`;
}

router.get('/gateway/:orderId', ah(async (req, res) => {
  const { expires, token } = req.query;
  const order = mongoose.isValidObjectId(req.params.orderId) ? await Order.findById(req.params.orderId) : null;
  if (!order || !tokenIsValid(order, expires, token)) {
    return res.status(400).send('This payment link is invalid or has expired. Go back to Premo and try again.');
  }
  if (order.paymentStatus === 'Paid') return res.redirect(`${process.env.FRONTEND_URL}/order/${order._id}`);
  res.send(gatewayPage(order, expires, token));
}));

// Step 3: gateway processes the payment and sends the customer back with a signed result
router.post('/gateway/:orderId/pay', express.urlencoded({ extended: false }), ah(async (req, res) => {
  const { expires, token } = req.body;
  const order = mongoose.isValidObjectId(req.params.orderId) ? await Order.findById(req.params.orderId) : null;
  if (!order || !tokenIsValid(order, expires, token)) {
    return res.status(400).send('This payment link is invalid or has expired. Go back to Premo and try again.');
  }

  let approved;
  if (order.paymentMethod === 'Card') {
    const card = String(req.body.card || '').replace(/\D/g, '');
    if (card.length !== 16) return res.send(gatewayPage(order, expires, token, 'Enter a 16-digit card number.'));
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(req.body.exp || '')) return res.send(gatewayPage(order, expires, token, 'Enter expiry as MM/YY.'));
    if (!/^\d{3}$/.test(req.body.cvv || '')) return res.send(gatewayPage(order, expires, token, 'Enter the 3-digit CVV.'));
    approved = card !== '4000000000000002';
  } else {
    if (!/^03\d{9}$/.test(req.body.wallet || '')) return res.send(gatewayPage(order, expires, token, 'Enter an 11-digit mobile number starting with 03.'));
    if (!/^\d{4}$/.test(req.body.pin || '')) return res.send(gatewayPage(order, expires, token, 'Enter your 4-digit MPIN.'));
    approved = req.body.pin !== '0000';
  }

  const status = approved ? 'success' : 'failed';
  const txnId = 'TXN' + Date.now() + crypto.randomInt(100, 999);
  const sig = sign(order._id, status, txnId);
  res.redirect(
    `${process.env.FRONTEND_URL}/payment/result?orderId=${order._id}&status=${status}&txnId=${txnId}&sig=${sig}`
  );
}));

// Step 4: POST /api/payments/verify  -> check the signature, then mark the order as paid
router.post('/verify', protect, ah(async (req, res) => {
  const { orderId, status, txnId, sig } = req.body;
  if (!mongoose.isValidObjectId(orderId)) throw httpError(404, 'Order not found');
  if (!safeEqual(sign(orderId, status, txnId), sig)) throw httpError(400, 'Payment could not be verified');

  const order = await Order.findById(orderId);
  if (!order || !order.user.equals(req.user._id)) throw httpError(404, 'Order not found');
  if (order.paymentStatus === 'Paid') return res.json(order);

  if (status === 'success') {
    // Atomic update so stock is reduced only once, even if verify is called twice
    const paid = await Order.findOneAndUpdate(
      { _id: orderId, paymentStatus: { $ne: 'Paid' } },
      { paymentStatus: 'Paid', status: 'Placed', transactionId: txnId, paidAt: new Date() },
      { new: true }
    );
    if (paid) await reduceStock(paid);
    return res.json(paid || (await Order.findById(orderId)));
  }

  order.paymentStatus = 'Failed';
  await order.save();
  res.json(order);
}));

module.exports = router;

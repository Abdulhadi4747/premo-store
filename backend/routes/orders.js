const router = require('express').Router();
const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');
const { ah, httpError, reduceStock, FREE_DELIVERY_ABOVE, DELIVERY_FEE } = require('../utils/helpers');

const METHODS = ['Card', 'JazzCash', 'Easypaisa', 'COD'];

// POST /api/orders  -> create an order (prices always come from the database)
router.post('/', protect, ah(async (req, res) => {
  const { items, shippingAddress = {}, paymentMethod } = req.body;

  if (!Array.isArray(items) || items.length === 0) throw httpError(400, 'Your cart is empty');
  const { fullName, phone, city, address } = shippingAddress;
  if (!fullName || !phone || !city || !address) throw httpError(400, 'Please fill in all delivery details');
  if (!METHODS.includes(paymentMethod)) throw httpError(400, 'Choose a payment method');

  const orderItems = [];
  for (const item of items) {
    if (!mongoose.isValidObjectId(item.product)) throw httpError(400, 'A product in your cart is invalid');
    const product = await Product.findById(item.product);
    if (!product) throw httpError(400, 'A product in your cart is no longer available');
    const qty = Math.max(1, parseInt(item.qty, 10) || 1);
    if (product.stock < qty) {
      throw httpError(400, `Only ${product.stock} left of ${product.name}. Update your cart and try again`);
    }
    orderItems.push({ product: product._id, name: product.name, image: product.image, price: product.price, qty });
  }

  const itemsTotal = orderItems.reduce((s, i) => s + i.price * i.qty, 0);
  const deliveryCharge = itemsTotal >= FREE_DELIVERY_ABOVE ? 0 : DELIVERY_FEE;
  const isCOD = paymentMethod === 'COD';

  const order = await Order.create({
    user: req.user._id,
    items: orderItems,
    shippingAddress: { fullName, phone, city, address },
    paymentMethod,
    itemsTotal,
    deliveryCharge,
    total: itemsTotal + deliveryCharge,
    status: isCOD ? 'Placed' : 'Pending Payment',
    paymentStatus: 'Pending',
  });

  if (isCOD) await reduceStock(order);
  res.status(201).json(order);
}));

// GET /api/orders/mine
router.get('/mine', protect, ah(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
}));

// GET /api/orders/:id
router.get('/:id', protect, ah(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw httpError(404, 'Order not found');
  const order = await Order.findById(req.params.id);
  if (!order || (!order.user.equals(req.user._id) && !req.user.isAdmin)) throw httpError(404, 'Order not found');
  res.json(order);
}));

module.exports = router;

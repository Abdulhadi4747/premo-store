const router = require('express').Router();
const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const Message = require('../models/Message');
const { protect, admin } = require('../middleware/auth');
const { ah, httpError } = require('../utils/helpers');

router.use(protect, admin);

const SOLD = { status: { $in: ['Placed', 'Confirmed', 'Shipped', 'Delivered'] } };
const STATUSES = ['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

// GET /api/admin/stats
router.get('/stats', ah(async (req, res) => {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5, 1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const [totalOrders, totalProducts, totalCustomers, revenue, today, monthly, topProducts, lowStock] =
    await Promise.all([
      Order.countDocuments(SOLD),
      Product.countDocuments(),
      User.countDocuments({ isAdmin: false }),
      Order.aggregate([{ $match: SOLD }, { $group: { _id: null, total: { $sum: '$total' } } }]),
      Order.aggregate([
        { $match: { ...SOLD, createdAt: { $gte: startOfToday } } },
        { $group: { _id: null, orders: { $sum: 1 }, revenue: { $sum: '$total' } } },
      ]),
      Order.aggregate([
        { $match: { ...SOLD, createdAt: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
            revenue: { $sum: '$total' },
            orders: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Order.aggregate([
        { $match: SOLD },
        { $unwind: '$items' },
        {
          $group: {
            _id: '$items.product',
            name: { $first: '$items.name' },
            sold: { $sum: '$items.qty' },
            revenue: { $sum: { $multiply: ['$items.price', '$items.qty'] } },
          },
        },
        { $sort: { sold: -1 } },
        { $limit: 5 },
      ]),
      Product.find({ stock: { $lte: 5 } }).select('name stock').sort({ stock: 1 }).limit(10),
    ]);

  res.json({
    totalOrders,
    totalProducts,
    totalCustomers,
    totalRevenue: revenue[0]?.total || 0,
    todayOrders: today[0]?.orders || 0,
    todayRevenue: today[0]?.revenue || 0,
    monthly,
    topProducts,
    lowStock,
  });
}));

// GET /api/admin/orders
router.get('/orders', ah(async (req, res) => {
  const orders = await Order.find().populate('user', 'name email').sort({ createdAt: -1 });
  res.json(orders);
}));

// PUT /api/admin/orders/:id/status
router.put('/orders/:id/status', ah(async (req, res) => {
  const { status } = req.body;
  if (!STATUSES.includes(status)) throw httpError(400, 'Invalid status');
  if (!mongoose.isValidObjectId(req.params.id)) throw httpError(404, 'Order not found');

  const order = await Order.findById(req.params.id);
  if (!order) throw httpError(404, 'Order not found');
  if (order.status === 'Pending Payment') throw httpError(400, 'This order has not been paid yet');

  order.status = status;
  // Cash on Delivery is paid when the parcel is delivered
  if (status === 'Delivered' && order.paymentMethod === 'COD') {
    order.paymentStatus = 'Paid';
    order.paidAt = new Date();
  }
  await order.save();
  res.json(await order.populate('user', 'name email'));
}));

// GET /api/admin/messages
router.get('/messages', ah(async (req, res) => {
  res.json(await Message.find().sort({ createdAt: -1 }));
}));

// DELETE /api/admin/messages/:id
router.delete('/messages/:id', ah(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw httpError(404, 'Message not found');
  await Message.findByIdAndDelete(req.params.id);
  res.json({ message: 'Message deleted' });
}));

// GET /api/admin/customers
router.get('/customers', ah(async (req, res) => {
  const customers = await User.find({ isAdmin: false }).select('-password').sort({ createdAt: -1 });
  res.json(customers);
}));

module.exports = router;

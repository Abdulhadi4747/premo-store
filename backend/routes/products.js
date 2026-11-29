const router = require('express').Router();
const mongoose = require('mongoose');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { protect, admin } = require('../middleware/auth');
const { ah, httpError } = require('../utils/helpers');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Only allow known fields to be saved
const pickProduct = (b) => ({
  name: b.name,
  brand: b.brand,
  category: b.category,
  description: b.description || '',
  price: Number(b.price),
  oldPrice: b.oldPrice ? Number(b.oldPrice) : null,
  stock: Number(b.stock) || 0,
  image: Array.isArray(b.images) && b.images.length ? b.images[0] : b.image,
  images: Array.isArray(b.images) && b.images.length ? b.images : [b.image].filter(Boolean),
  specs: Array.isArray(b.specs)
    ? b.specs
    : String(b.specs || '').split('\n').map((s) => s.trim()).filter(Boolean),
  featured: Boolean(b.featured),
});

// GET /api/products?search=&category=&brand=&min=&max=&sort=&featured=
router.get('/', ah(async (req, res) => {
  const { search, category, brand, min, max, sort, featured } = req.query;
  const query = {};
  if (search) query.name = { $regex: escapeRegex(search), $options: 'i' };
  if (category) query.category = category;
  if (brand) query.brand = brand;
  if (min || max) {
    query.price = {};
    if (min) query.price.$gte = Number(min);
    if (max) query.price.$lte = Number(max);
  }
  if (featured) query.featured = true;

  const sorts = {
    'price-asc': { price: 1 },
    'price-desc': { price: -1 },
    rating: { rating: -1 },
    newest: { createdAt: -1 },
  };

  const products = await Product.find(query).select('-reviews -images').sort(sorts[sort] || { sku: 1, createdAt: -1 });
  res.json(products);
}));

// GET /api/products/meta  -> categories and brands for filters
router.get('/meta', ah(async (req, res) => {
  const [categories, brands] = await Promise.all([
    Product.distinct('category'),
    Product.distinct('brand'),
  ]);
  res.json({ categories: categories.sort(), brands: brands.sort() });
}));

// GET /api/products/:id
router.get('/:id', ah(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw httpError(404, 'Product not found');
  const product = await Product.findById(req.params.id);
  if (!product) throw httpError(404, 'Product not found');
  res.json(product);
}));

// POST /api/products/:id/reviews  (customer who bought the product)
router.post('/:id/reviews', protect, ah(async (req, res) => {
  const rating = Number(req.body.rating);
  const comment = String(req.body.comment || '').trim();
  if (!(rating >= 1 && rating <= 5)) throw httpError(400, 'Choose a rating from 1 to 5 stars');
  if (!mongoose.isValidObjectId(req.params.id)) throw httpError(404, 'Product not found');

  const product = await Product.findById(req.params.id);
  if (!product) throw httpError(404, 'Product not found');

  const bought = await Order.exists({
    user: req.user._id,
    'items.product': product._id,
    status: { $in: ['Placed', 'Confirmed', 'Shipped', 'Delivered'] },
  });
  if (!bought) throw httpError(400, 'You can review a product after you buy it');

  if (product.reviews.some((r) => r.user.equals(req.user._id))) {
    throw httpError(400, 'You have already reviewed this product');
  }

  product.reviews.push({ user: req.user._id, name: req.user.name, rating, comment });
  product.numReviews = product.reviews.length;
  product.rating = product.reviews.reduce((s, r) => s + r.rating, 0) / product.numReviews;
  await product.save();
  res.status(201).json(product);
}));

// ----- Admin only -----

// POST /api/products
router.post('/', protect, admin, ah(async (req, res) => {
  const product = await Product.create(pickProduct(req.body));
  res.status(201).json(product);
}));

// PUT /api/products/:id
router.put('/:id', protect, admin, ah(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw httpError(404, 'Product not found');
  const product = await Product.findByIdAndUpdate(req.params.id, pickProduct(req.body), {
    new: true,
    runValidators: true,
  });
  if (!product) throw httpError(404, 'Product not found');
  res.json(product);
}));

// DELETE /api/products/:id
router.delete('/:id', protect, admin, ah(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw httpError(404, 'Product not found');
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw httpError(404, 'Product not found');
  res.json({ message: 'Product deleted' });
}));

module.exports = router;

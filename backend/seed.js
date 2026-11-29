// Adds the 180 products (9 categories) and the admin account. Run with: npm run seed
require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');
const User = require('./models/User');
const products = require('./data/products.json');

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Product.deleteMany({});
    await Product.insertMany(products.map((p) => ({ ...p, featured: false })));
    console.log(`Added ${products.length} products`);

    const email = process.env.ADMIN_EMAIL || 'admin@premo.pk';
    let adminUser = await User.findOne({ email });
    if (!adminUser) {
      adminUser = new User({ name: 'Premo Admin', email, password: process.env.ADMIN_PASSWORD || 'admin123' });
    }
    adminUser.isAdmin = true;
    await adminUser.save();
    console.log(`Admin account ready: ${email}`);
  } catch (err) {
    console.error('Seeding failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();

const Product = require('../models/Product');

// Wraps async route handlers so errors reach the error middleware
const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Creates an error with an HTTP status code
const httpError = (status, message) => Object.assign(new Error(message), { status });

// Reduces stock for every item in an order
async function reduceStock(order) {
  for (const item of order.items) {
    await Product.updateOne(
      { _id: item.product, stock: { $gte: item.qty } },
      { $inc: { stock: -item.qty } }
    );
  }
}

const FREE_DELIVERY_ABOVE = 5000;
const DELIVERY_FEE = 250;

module.exports = { ah, httpError, reduceStock, FREE_DELIVERY_ABOVE, DELIVERY_FEE };

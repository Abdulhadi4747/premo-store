const router = require('express').Router();
const Message = require('../models/Message');
const { ah, httpError } = require('../utils/helpers');

const SUBJECTS = ['Question about a product', 'Question about my order', 'Return or refund', 'Other'];

// POST /api/messages  -> anyone can send a message from the Contact page
router.post('/', ah(async (req, res) => {
  const { name, contact, subject, order, message } = req.body;
  if (!name || !contact || !message) throw httpError(400, 'Please fill in your name, phone or email, and message');
  const saved = await Message.create({
    name, contact, message,
    subject: SUBJECTS.includes(subject) ? subject : 'Other',
    order: order ? String(order).toUpperCase() : undefined,
  });
  res.status(201).json({ message: 'Message sent', id: saved._id });
}));

module.exports = router;

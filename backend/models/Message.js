const mongoose = require('mongoose');

// Messages sent from the Contact page
const messageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    contact: { type: String, required: true, trim: true }, // phone or email
    subject: { type: String, default: 'Other' },
    order: { type: String, trim: true },
    message: { type: String, required: true, trim: true, maxlength: 3000 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Message', messageSchema);

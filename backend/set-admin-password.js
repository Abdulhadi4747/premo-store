// Changes the admin password to the ADMIN_PASSWORD in .env
// Run with: npm run admin:password
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

(async () => {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 8) {
    console.log('Set ADMIN_EMAIL and an ADMIN_PASSWORD of at least 8 characters in .env first');
    process.exit(1);
  }
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const admin = await User.findOne({ email });
    if (!admin) {
      console.log(`No account found for ${email}`);
    } else {
      admin.password = password; // it is encrypted automatically when saved
      admin.isAdmin = true;
      await admin.save();
      console.log(`Admin password updated for ${email}`);
    }
  } catch (err) {
    console.error('Could not update password:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
})();
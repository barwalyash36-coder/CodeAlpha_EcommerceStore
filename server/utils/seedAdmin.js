const path = require('path');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const { connectDB } = require('../config/db');
const User = require('../models/User');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

async function seedAdmin() {
  const name = process.env.ADMIN_NAME ? process.env.ADMIN_NAME.trim() : '';
  const email = process.env.ADMIN_EMAIL ? process.env.ADMIN_EMAIL.trim().toLowerCase() : '';
  const password = process.env.ADMIN_PASSWORD || '';

  if (!name || !email || !password) {
    console.error(
      'Seed error: ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD must be set in environment variables.'
    );
    process.exitCode = 1;
    return;
  }

  if (password.length < 6) {
    console.error('Seed error: ADMIN_PASSWORD must be at least 6 characters.');
    process.exitCode = 1;
    return;
  }

  const dbResult = await connectDB();
  if (!dbResult.connected) {
    console.error('Seed error: Unable to connect to MongoDB.');
    process.exitCode = 1;
    return;
  }

  try {
    const existing = await User.findOne({ email });
    if (existing) {
      console.log(`Admin seed skipped: account already exists (${existing.email}, role: ${existing.role}).`);
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const admin = await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'admin',
    });

    console.log(`Admin account created successfully: ${admin.email} (role: ${admin.role}).`);
  } finally {
    await mongoose.connection.close();
  }
}

seedAdmin().catch(async (err) => {
  console.error(`Admin seed failed: ${err.message}`);
  await mongoose.connection.close().catch(() => {});
  process.exit(1);
});

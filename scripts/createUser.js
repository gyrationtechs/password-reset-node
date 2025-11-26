// This script creates a user in the database. Useful for testing the password reset functionality.
// Run it with: node scripts/createUser.js

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

async function run() {
  await mongoose.connect(process.env.MONGODB_URI);
  const user = await User.create({
    name: 'Paulie Paloma',
    email: 'paulie@example.com',
    password: 'SuperSecure123', // pre-save hook hashes it
  });
  console.log('Created user:', user.email);
  await mongoose.disconnect();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Modern Mongoose versions already use the new parser + topology, so bare connect is enough
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
const mongoose = require('mongoose');

let isConnected = false;

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 3000,
      connectTimeoutMS: 3000,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    isConnected = true;
    return true;
  } catch (error) {
    console.warn(`⚠️ MongoDB not available: ${error.message}`);
    console.warn('⚠️ Server running in DEMO mode with in-memory data');
    console.warn('⚠️ Use demo@codexmentor.com / Demo123 to login');
    isConnected = false;
    return false;
  }
};

const getConnectionStatus = () => isConnected;

// Periodically check connection
setInterval(() => {
  isConnected = mongoose.connection.readyState === 1;
}, 5000);

module.exports = connectDB;
module.exports.getConnectionStatus = getConnectionStatus;
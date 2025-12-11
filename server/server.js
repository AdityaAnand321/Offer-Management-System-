const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
let MONGODB_URI = process.env.MONGODB_URI;

// Clean up the connection string
if (MONGODB_URI) {
  MONGODB_URI = MONGODB_URI.trim();
  // Remove any spaces after colon
  MONGODB_URI = MONGODB_URI.replace(/:\s+/g, ':');
}

// Fallback connection string
if (!MONGODB_URI) {
  MONGODB_URI = 'mongodb+srv://mayankstore:mayank123@store.tbmeh0y.mongodb.net/?appName=store';
}

console.log('Attempting to connect to MongoDB...');
console.log('Connection string:', MONGODB_URI.replace(/:[^:@]+@/, ':****@')); // Hide password in logs

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('✅ MongoDB Connected Successfully!');
  console.log('Database:', mongoose.connection.name);
})
.catch(err => {
  console.error('❌ MongoDB connection error:', err.message);
  console.error('Server will continue running but database operations may fail.');
  console.error('Please check your connection string in .env file');
  // Don't exit - let server run even if DB fails
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/coupons', require('./routes/coupons'));
app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/contact', require('./routes/contact'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});


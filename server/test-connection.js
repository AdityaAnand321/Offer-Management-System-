require('dotenv').config();
const mongoose = require('mongoose');

const MONGODB_URI = process.env.MONGODB_URI;

console.log('Testing MongoDB Connection...');
console.log('Connection String:', MONGODB_URI.replace(/:[^:@]+@/, ':****@'));

mongoose.connect(MONGODB_URI.trim(), {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('✅ SUCCESS: MongoDB Connected Successfully!');
  console.log('Database Name:', mongoose.connection.name);
  console.log('Host:', mongoose.connection.host);
  console.log('Ready State:', mongoose.connection.readyState);
  process.exit(0);
})
.catch(err => {
  console.error('❌ ERROR: MongoDB connection failed!');
  console.error('Error Details:', err.message);
  process.exit(1);
});

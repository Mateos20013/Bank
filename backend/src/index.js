const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const TransferProcessor = require('./services/transferProcessor-new');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const transferRoutes = require('./routes/transfers-new');

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));

// Rate limiting - more permissive for frequent balance checks
const limiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 60, // limit each IP to 60 requests per minute (1 per second average)
  message: {
    error: 'Too many requests',
    message: 'Rate limit exceeded. Please try again later.',
    retryAfter: '60 seconds'
  }
});

// Special rate limiting for account balance/transaction routes (more permissive)
const accountLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 30, // 30 requests per minute for balance/transactions (every 2 seconds)
  message: {
    error: 'Too many requests',
    message: 'Rate limit exceeded for account operations. Please try again later.',
    retryAfter: '60 seconds'
  }
});

app.use(limiter);

// Body parser middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Connect to MongoDB
const mongoUrl = `${process.env.MONGO_URI}/${process.env.DB_NAME}?retryWrites=true&w=majority`;
console.log('Connecting to MongoDB:', mongoUrl);

mongoose.connect(mongoUrl, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('✅ Connected to MongoDB bankcoreApp');
})
.catch((error) => {
  console.error('❌ MongoDB connection error:', error);
  process.exit(1);
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/transfers', transferRoutes);
app.use('/api/accounts', accountLimiter); // Apply special rate limiting to account routes
app.use('/api', transferRoutes); // Also mount at /api for account routes

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    service: 'banking-backend'
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('❌ Server Error:', error);
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Route not found',
    path: req.originalUrl
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', async () => {
  console.log(`🚀 Backend server running on port ${PORT}`);
  console.log('✅ New unified structure with RabbitMQ + Kong integration');
  
  // Start transfer processor
  const transferProcessor = new TransferProcessor();
  try {
    await transferProcessor.startProcessing();
  } catch (error) {
    console.error('❌ Failed to start transfer processor:', error);
  }
});

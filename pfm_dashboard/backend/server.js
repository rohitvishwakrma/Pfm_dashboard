import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/db.js';

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Enable CORS
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));

// Route files
import authRoutes from './routes/authRoutes.js';
import accountRoutes from './routes/accountRoutes.js';
import transactionRoutes from './routes/transactionRoutes.js';
import budgetRoutes from './routes/budgetRoutes.js';

// Mount routers - These must match what your frontend expects
app.use('/api/auth', authRoutes);
app.use('/api/plaid', accountRoutes);  // Your frontend calls /api/plaid/*
app.use('/api/transactions', transactionRoutes);
app.use('/api/budgets', budgetRoutes);

// Basic route for testing
app.get('/', (req, res) => {
  res.json({ 
    message: 'PFM Dashboard API is running',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      plaid: '/api/plaid',
      transactions: '/api/transactions',
      budgets: '/api/budgets'
    }
  });
});

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
 
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.log(`Error: ${err.message}`);
  server.close(() => process.exit(1));
});
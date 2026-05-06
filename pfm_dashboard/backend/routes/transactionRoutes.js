import express from 'express';
import {
  getTransactions,
  getTransactionStats,
  updateTransactionCategory,
  addManualTransaction,
} from '../controllers/transactionController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getTransactions);
router.get('/stats', getTransactionStats);
router.put('/:id/category', updateTransactionCategory);
router.post('/manual', addManualTransaction);

export default router;
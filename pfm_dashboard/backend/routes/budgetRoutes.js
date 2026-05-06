import express from 'express';
import {
  createOrUpdateBudget,
  getBudgets,
  deleteBudget,
  getBudgetRecommendations,
} from '../controllers/budgetController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getBudgets)
  .post(createOrUpdateBudget);

router.get('/recommendations', getBudgetRecommendations);
router.delete('/:id', deleteBudget);

export default router;
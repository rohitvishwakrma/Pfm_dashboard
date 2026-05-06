import Budget from '../models/Budget.js';
import Transaction from '../models/Transaction.js';

// @desc    Create or update budget
// @route   POST /api/budgets
// @access  Private
const createOrUpdateBudget = async (req, res) => {
  try {
    const { category, amount, month, year } = req.body;

    let budget = await Budget.findOne({
      user: req.user.id,
      category,
      month,
      year,
    });

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    const transactions = await Transaction.find({
      user: req.user.id,
      category: category,
      date: { $gte: startDate, $lte: endDate },
      pending: false,
    });

    const spent = transactions.reduce((sum, t) => sum + t.amount, 0);

    if (budget) {
      budget.amount = amount;
      budget.spent = spent;
      await budget.save();
    } else {
      budget = await Budget.create({
        user: req.user.id,
        category,
        amount,
        month,
        year,
        spent,
      });
    }

    res.json({
      success: true,
      budget,
    });
  } catch (error) {
    console.error('Error creating/updating budget:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save budget',
    });
  }
};

// @desc    Get user's budgets for a specific month
// @route   GET /api/budgets
// @access  Private
const getBudgets = async (req, res) => {
  try {
    const { month, year } = req.query;

    const budgets = await Budget.find({
      user: req.user.id,
      month: parseInt(month),
      year: parseInt(year),
    }).sort({ category: 1 });

    const totalBudget = budgets.reduce((sum, b) => sum + b.amount, 0);
    const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);

    const budgetsWithProgress = budgets.map(budget => ({
      ...budget.toObject(),
      progress: (budget.spent / budget.amount) * 100,
      remaining: Math.max(0, budget.amount - budget.spent),
      isOverBudget: budget.spent > budget.amount,
    }));

    res.json({
      success: true,
      budgets: budgetsWithProgress,
      summary: {
        totalBudget,
        totalSpent,
        remaining: totalBudget - totalSpent,
        percentUsed: totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0,
      },
    });
  } catch (error) {
    console.error('Error fetching budgets:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch budgets',
    });
  }
};

// @desc    Delete budget
// @route   DELETE /api/budgets/:id
// @access  Private
const deleteBudget = async (req, res) => {
  try {
    const budget = await Budget.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: 'Budget not found',
      });
    }

    res.json({
      success: true,
      message: 'Budget deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting budget:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete budget',
    });
  }
};

// @desc    Get budget recommendations
// @route   GET /api/budgets/recommendations
// @access  Private
const getBudgetRecommendations = async (req, res) => {
  try {
    const { month, year } = req.query;

    const threeMonthsAgo = new Date(year, month - 3, 1);

    const transactions = await Transaction.find({
      user: req.user.id,
      date: { $gte: threeMonthsAgo },
      pending: false,
    });

    const categoryAverages = {};

    transactions.forEach(transaction => {
      const category = transaction.category[0];
      if (!categoryAverages[category]) {
        categoryAverages[category] = { total: 0, count: 0 };
      }
      categoryAverages[category].total += transaction.amount;
      categoryAverages[category].count++;
    });

    const recommendations = Object.keys(categoryAverages).map(category => ({
      category,
      averageSpent: categoryAverages[category].total / 3,
      suggestedBudget: Math.ceil((categoryAverages[category].total / 3) * 1.1),
    }));

    res.json({
      success: true,
      recommendations,
    });
  } catch (error) {
    console.error('Error getting budget recommendations:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get recommendations',
    });
  }
};

export { createOrUpdateBudget, getBudgets, deleteBudget, getBudgetRecommendations };
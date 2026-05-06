import Transaction from '../models/Transaction.js';
import Account from '../models/Account.js';
import Budget from '../models/Budget.js';

// @desc    Get all transactions with filtering
// @route   GET /api/transactions
// @access  Private
const getTransactions = async (req, res) => {
  try {
    const {
      startDate,
      endDate,
      accountId,
      category,
      minAmount,
      maxAmount,
      search,
      page = 1,
      limit = 50,
    } = req.query;

    const query = { user: req.user.id };

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    if (accountId) query.account = accountId;
    if (category) query.category = { $in: [category] };
    if (minAmount) query.amount = { $gte: parseFloat(minAmount) };
    if (maxAmount) query.amount = { ...query.amount, $lte: parseFloat(maxAmount) };
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { merchantName: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const transactions = await Transaction.find(query)
      .populate('account', 'name type')
      .sort({ date: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Transaction.countDocuments(query);

    res.json({
      success: true,
      transactions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error('Error fetching transactions:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch transactions',
    });
  }
};

// @desc    Get transaction statistics
// @route   GET /api/transactions/stats
// @access  Private
const getTransactionStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const matchStage = {
      user: req.user._id,
      pending: false,
    };

    if (startDate || endDate) {
      matchStage.date = {};
      if (startDate) matchStage.date.$gte = new Date(startDate);
      if (endDate) matchStage.date.$lte = new Date(endDate);
    }

    const stats = await Transaction.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: null,
          totalIncome: {
            $sum: {
              $cond: [{ $lt: ['$amount', 0] }, { $abs: '$amount' }, 0],
            },
          },
          totalExpenses: {
            $sum: {
              $cond: [{ $gt: ['$amount', 0] }, '$amount', 0],
            },
          },
          averageTransaction: { $avg: '$amount' },
          transactionCount: { $sum: 1 },
        },
      },
    ]);

    const categorySpending = await Transaction.aggregate([
      { $match: matchStage },
      { $unwind: '$category' },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
    ]);

    const monthlyTrends = await Transaction.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      {
        $project: {
          month: {
            $concat: [
              { $toString: '$_id.month' },
              '/',
              { $toString: '$_id.year' },
            ],
          },
          expenses: '$total',
          count: 1,
          _id: 0,
        },
      },
    ]);

    res.json({
      success: true,
      stats: stats[0] || {
        totalIncome: 0,
        totalExpenses: 0,
        averageTransaction: 0,
        transactionCount: 0,
      },
      categorySpending,
      monthlyTrends,
    });
  } catch (error) {
    console.error('Error fetching transaction stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch transaction statistics',
    });
  }
};

// @desc    Update transaction category
// @route   PUT /api/transactions/:id/category
// @access  Private
const updateTransactionCategory = async (req, res) => {
  try {
    const { category } = req.body;

    const transaction = await Transaction.findOne({
      _id: req.params.id,
      user: req.user.id,
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found',
      });
    }

    transaction.category = [category];
    await transaction.save();

    const currentDate = new Date(transaction.date);
    const budget = await Budget.findOne({
      user: req.user.id,
      category: category,
      month: currentDate.getMonth() + 1,
      year: currentDate.getFullYear(),
    });

    if (budget) {
      const allTransactions = await Transaction.find({
        user: req.user.id,
        category: category,
        date: {
          $gte: new Date(currentDate.getFullYear(), currentDate.getMonth(), 1),
          $lt: new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1),
        },
      });

      budget.spent = allTransactions.reduce((sum, t) => sum + t.amount, 0);
      await budget.save();
    }

    res.json({
      success: true,
      transaction,
    });
  } catch (error) {
    console.error('Error updating transaction category:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update transaction category',
    });
  }
};

// @desc    Add manual transaction
// @route   POST /api/transactions/manual
// @access  Private
const addManualTransaction = async (req, res) => {
  try {
    const { amount, date, name, category, accountId, notes } = req.body;

    const account = await Account.findOne({
      _id: accountId,
      user: req.user.id,
    });

    if (!account) {
      return res.status(404).json({
        success: false,
        message: 'Account not found',
      });
    }

    const transaction = await Transaction.create({
      user: req.user.id,
      account: accountId,
      plaidTransactionId: `manual_${Date.now()}_${Math.random()}`,
      amount: Math.abs(amount),
      date: new Date(date),
      name,
      merchantName: name,
      category: [category],
      pending: false,
      isManual: true,
      notes,
    });

    account.currentBalance -= amount;
    await account.save();

    const currentDate = new Date(date);
    const budget = await Budget.findOne({
      user: req.user.id,
      category: category,
      month: currentDate.getMonth() + 1,
      year: currentDate.getFullYear(),
    });

    if (budget) {
      const allTransactions = await Transaction.find({
        user: req.user.id,
        category: category,
        date: {
          $gte: new Date(currentDate.getFullYear(), currentDate.getMonth(), 1),
          $lt: new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1),
        },
      });

      budget.spent = allTransactions.reduce((sum, t) => sum + t.amount, 0);
      await budget.save();
    }

    res.json({
      success: true,
      transaction,
    });
  } catch (error) {
    console.error('Error adding manual transaction:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add transaction',
    });
  }
};

export { getTransactions, getTransactionStats, updateTransactionCategory, addManualTransaction };
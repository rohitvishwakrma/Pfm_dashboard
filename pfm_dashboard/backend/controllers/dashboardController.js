import Account from '../models/Account.js';
import Transaction from '../models/Transaction.js';
import Budget from '../models/Budget.js';

// @desc    Get dashboard data
// @route   GET /api/dashboard
// @access  Private
export const getDashboardData = async (req, res) => {
    try {
        const { period = 'month' } = req.query;

        // Calculate date range
        const endDate = new Date();
        const startDate = new Date();
        switch (period) {
            case 'week':
                startDate.setDate(endDate.getDate() - 7);
                break;
            case 'month':
                startDate.setMonth(endDate.getMonth() - 1);
                break;
            case 'quarter':
                startDate.setMonth(endDate.getMonth() - 3);
                break;
            case 'year':
                startDate.setFullYear(endDate.getFullYear() - 1);
                break;
            default:
                startDate.setMonth(endDate.getMonth() - 1);
        }

        // Get accounts
        const accounts = await Account.find({ user: req.user.id, isActive: true });
        const totalBalance = accounts.reduce((sum, acc) => sum + acc.currentBalance, 0);

        // Get transaction stats
        const stats = await Transaction.aggregate([
            {
                $match: {
                    user: req.user._id,
                    date: { $gte: startDate, $lte: endDate },
                    pending: false,
                },
            },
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
                    transactionCount: { $sum: 1 },
                },
            },
        ]);

        // Get recent transactions
        const recentTransactions = await Transaction.find({ user: req.user.id })
            .populate('account', 'name')
            .sort({ date: -1 })
            .limit(5);

        // Get budget progress for current month
        const currentMonth = new Date().getMonth() + 1;
        const currentYear = new Date().getFullYear();
        const budgets = await Budget.find({
            user: req.user.id,
            month: currentMonth,
            year: currentYear,
        });

        const budgetSummary = {
            totalBudget: budgets.reduce((sum, b) => sum + b.amount, 0),
            totalSpent: budgets.reduce((sum, b) => sum + b.spent, 0),
            budgetsCount: budgets.length,
        };

        res.json({
            success: true,
            data: {
                accounts: {
                    list: accounts,
                    totalBalance,
                    count: accounts.length,
                },
                stats: stats[0] || {
                    totalIncome: 0,
                    totalExpenses: 0,
                    transactionCount: 0,
                },
                recentTransactions,
                budgetSummary,
            },
        });
    } catch (error) {
        console.error('Error fetching dashboard data:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch dashboard data',
        });
    }
};
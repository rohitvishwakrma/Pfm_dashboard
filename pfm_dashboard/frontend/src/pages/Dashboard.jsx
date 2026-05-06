import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import StatCard from '../components/StatCard';
import CategoryChart from '../components/CategoryChart';
import MonthlyChart from '../components/MonthlyChart';
import TransactionList from '../components/TransactionList';
import PlaidButton from '../components/PlaidButton';
import AddTransactionModal from '../components/AddTransactionModal';
import { plaidService, transactionService, budgetService } from '../services/api';
import { getDateRange, formatCurrency } from '../utils/helpers';
import { 
    ArrowTrendingUpIcon, 
    ArrowTrendingDownIcon, 
    BanknotesIcon, 
    ReceiptPercentIcon,
    PlusIcon,
    ClockIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const Dashboard = () => {
    const { user } = useAuth();
    const [accounts, setAccounts] = useState([]);
    const [totalBalance, setTotalBalance] = useState(0);
    const [dateRange, setDateRange] = useState('month');
    const [syncing, setSyncing] = useState(false);
    const [stats, setStats] = useState(null);
    const [categoryData, setCategoryData] = useState([]);
    const [monthlyData, setMonthlyData] = useState([]);
    const [recentTransactions, setRecentTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);

    const { startDate, endDate } = getDateRange(dateRange);

    useEffect(() => {
        fetchAccounts();
        fetchDashboardData();
    }, [startDate, endDate, refreshKey]);

    const fetchAccounts = async () => {
        try {
            const response = await plaidService.getAccounts();
            setAccounts(response.data.accounts);
            setTotalBalance(response.data.totalBalance);
        } catch (error) {
            console.error('Error fetching accounts:', error);
        }
    };

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            
            // Fetch stats
            const statsResponse = await transactionService.getStats({ startDate, endDate });
            setStats(statsResponse.data.stats);
            setCategoryData(statsResponse.data.categorySpending);
            setMonthlyData(statsResponse.data.monthlyTrends);
            
            // Fetch recent transactions
            const transactionsResponse = await transactionService.getTransactions({ 
                startDate, 
                endDate, 
                limit: 5 
            });
            setRecentTransactions(transactionsResponse.data.transactions);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
            toast.error('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    const handleSync = async () => {
        setSyncing(true);
        try {
            await plaidService.syncTransactions();
            toast.success('Transactions synced successfully');
            await fetchDashboardData();
            await fetchAccounts();
        } catch (error) {
            console.error('Error syncing:', error);
            toast.error('Failed to sync transactions');
        } finally {
            setSyncing(false);
        }
    };

    const handleUpdateCategory = async (id, category) => {
        try {
            await transactionService.updateCategory(id, category);
            toast.success('Category updated');
            await fetchDashboardData();
        } catch (error) {
            console.error('Error updating category:', error);
            toast.error('Failed to update category');
        }
    };

    const netSavings = stats ? stats.totalIncome - stats.totalExpenses : 0;
    const savingsRate = stats && stats.totalIncome > 0 ? (netSavings / stats.totalIncome) * 100 : 0;

    const statCards = [
        {
            title: 'Total Income',
            value: stats?.totalIncome || 0,
            icon: ArrowTrendingUpIcon,
            color: 'green',
            type: 'currency',
        },
        {
            title: 'Total Expenses',
            value: stats?.totalExpenses || 0,
            icon: ArrowTrendingDownIcon,
            color: 'red',
            type: 'currency',
        },
        {
            title: 'Net Savings',
            value: netSavings,
            icon: BanknotesIcon,
            color: netSavings >= 0 ? 'green' : 'red',
            subtitle: `${savingsRate.toFixed(1)}% savings rate`,
            type: 'currency',
        },
        {
            title: 'Transactions',
            value: stats?.transactionCount || 0,
            icon: ReceiptPercentIcon,
            color: 'blue',
            subtitle: `Avg: ${formatCurrency(stats?.averageTransaction || 0)}`,
            type: 'number',
        },
    ];

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <Navbar onSync={handleSync} syncing={syncing} />
            
            <div className="flex">
                <Sidebar />
                
                <main className="flex-1 p-8">
                    {/* Welcome Section */}
                    <div className="mb-8">
                        <div className="flex flex-wrap justify-between items-center gap-4">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                                    Welcome back, {user?.name?.split(' ')[0]}!
                                </h1>
                                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                                    Here's what's happening with your finances today
                                </p>
                            </div>
                            <div className="flex space-x-3">
                                <button
                                    onClick={() => setIsAddModalOpen(true)}
                                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
                                >
                                    <PlusIcon className="h-5 w-5 mr-2" />
                                    Add Transaction
                                </button>
                                <PlaidButton onSuccess={fetchAccounts} />
                                <select
                                    value={dateRange}
                                    onChange={(e) => setDateRange(e.target.value)}
                                    className="block px-4 py-2 text-sm border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="week">Last 7 Days</option>
                                    <option value="month">Last 30 Days</option>
                                    <option value="quarter">Last 3 Months</option>
                                    <option value="year">Last Year</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Accounts Overview */}
                    {accounts.length > 0 && (
                        <div className="mb-8 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <p className="text-sm text-blue-100 mb-1">Total Balance Across All Accounts</p>
                                    <p className="text-3xl font-bold">${totalBalance.toLocaleString()}</p>
                                </div>
                                <ClockIcon className="h-8 w-8 text-blue-200" />
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                                {accounts.slice(0, 4).map(account => (
                                    <div key={account._id} className="bg-white/10 rounded-lg p-3">
                                        <p className="text-xs text-blue-100">{account.name}</p>
                                        <p className="text-sm font-semibold mt-1">
                                            ${account.currentBalance.toLocaleString()}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Stats Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        {statCards.map((card, index) => (
                            <StatCard key={index} {...card} />
                        ))}
                    </div>

                    {/* Charts */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                        <CategoryChart data={categoryData} loading={loading} />
                        <MonthlyChart data={monthlyData} loading={loading} />
                    </div>

                    {/* Recent Transactions */}
                    <div className="mb-8">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                Recent Transactions
                            </h3>
                            <button 
                                onClick={() => window.location.href = '/transactions'}
                                className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-800"
                            >
                                View All →
                            </button>
                        </div>
                        <TransactionList 
                            transactions={recentTransactions} 
                            loading={loading}
                            onUpdateCategory={handleUpdateCategory}
                        />
                    </div>

                    {/* Add Transaction Modal */}
                    <AddTransactionModal
                        isOpen={isAddModalOpen}
                        onClose={() => setIsAddModalOpen(false)}
                        onSuccess={() => {
                            setRefreshKey(prev => prev + 1);
                            fetchAccounts();
                        }}
                    />
                </main>
            </div>
        </div>
    );
};

export default Dashboard;
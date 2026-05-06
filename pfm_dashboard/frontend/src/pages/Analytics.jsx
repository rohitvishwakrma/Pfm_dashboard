import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import CategoryChart from '../components/CategoryChart';
import MonthlyChart from '../components/MonthlyChart';
import StatCard from '../components/StatCard';
import { transactionService, budgetService } from '../services/api';
import { getDateRange, formatCurrency, months, getCurrentMonthYear } from '../utils/helpers';
import { 
    ArrowTrendingUpIcon, 
    ArrowTrendingDownIcon, 
    CalendarIcon,
    ArrowDownTrayIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const Analytics = () => {
    const { user } = useAuth();
    const [dateRange, setDateRange] = useState('year');
    const [stats, setStats] = useState(null);
    const [categoryData, setCategoryData] = useState([]);
    const [monthlyData, setMonthlyData] = useState([]);
    const [budgets, setBudgets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthYear().month);
    const [selectedYear, setSelectedYear] = useState(getCurrentMonthYear().year);

    const { startDate, endDate } = getDateRange(dateRange);

    useEffect(() => {
        fetchAnalyticsData();
        fetchBudgets();
    }, [startDate, endDate, selectedMonth, selectedYear]);

    const fetchAnalyticsData = async () => {
        try {
            setLoading(true);
            const response = await transactionService.getStats({ startDate, endDate });
            setStats(response.data.stats);
            setCategoryData(response.data.categorySpending);
            setMonthlyData(response.data.monthlyTrends);
        } catch (error) {
            console.error('Error fetching analytics:', error);
            toast.error('Failed to load analytics data');
        } finally {
            setLoading(false);
        }
    };

    const fetchBudgets = async () => {
        try {
            const response = await budgetService.getBudgets({ month: selectedMonth, year: selectedYear });
            setBudgets(response.data.budgets);
        } catch (error) {
            console.error('Error fetching budgets:', error);
        }
    };

    const exportData = () => {
        // Create CSV data
        const headers = ['Date', 'Description', 'Category', 'Amount', 'Type'];
        const csvData = monthlyData.map(item => [
            item.month,
            'Monthly Total',
            'All Categories',
            item.expenses,
            'Expense'
        ]);
        
        const csvContent = [headers, ...csvData].map(row => row.join(',')).join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `analytics_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
        toast.success('Data exported successfully');
    };

    const totalSpent = categoryData.reduce((sum, item) => sum + item.value, 0);
    const topCategory = categoryData.length > 0 ? categoryData[0] : null;
    const averageMonthlySpend = monthlyData.length > 0 
        ? monthlyData.reduce((sum, item) => sum + item.expenses, 0) / monthlyData.length 
        : 0;

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            <Navbar />
            
            <div className="flex">
                <Sidebar />
                
                <main className="flex-1 p-8">
                    {/* Header */}
                    <div className="mb-8">
                        <div className="flex flex-wrap justify-between items-center gap-4">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                                    Financial Analytics
                                </h1>
                                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                                    Deep insights into your spending patterns and financial health
                                </p>
                            </div>
                            <div className="flex space-x-3">
                                <button
                                    onClick={exportData}
                                    className="inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-lg text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                                >
                                    <ArrowDownTrayIcon className="h-5 w-5 mr-2" />
                                    Export Data
                                </button>
                                <select
                                    value={dateRange}
                                    onChange={(e) => setDateRange(e.target.value)}
                                    className="block px-4 py-2 text-sm border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="month">Last 30 Days</option>
                                    <option value="quarter">Last 3 Months</option>
                                    <option value="year">Last Year</option>
                                    <option value="all">All Time</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Key Metrics */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <StatCard
                            title="Total Spent"
                            value={totalSpent}
                            icon={ArrowTrendingDownIcon}
                            color="red"
                            type="currency"
                        />
                        <StatCard
                            title="Average Monthly Spend"
                            value={averageMonthlySpend}
                            icon={CalendarIcon}
                            color="blue"
                            type="currency"
                        />
                        <StatCard
                            title="Top Category"
                            value={topCategory ? topCategory.name : 'N/A'}
                            icon={ArrowTrendingUpIcon}
                            color="purple"
                            type="text"
                        />
                        <StatCard
                            title="Total Transactions"
                            value={stats?.transactionCount || 0}
                            icon={ArrowTrendingUpIcon}
                            color="green"
                            type="number"
                        />
                    </div>

                    {/* Charts */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                        <CategoryChart data={categoryData} loading={loading} />
                        <MonthlyChart data={monthlyData} loading={loading} />
                    </div>

                    {/* Budget Performance */}
                    <div className="mb-8">
                        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                    Budget Performance
                                </h3>
                                <div className="flex space-x-2">
                                    <select
                                        value={selectedMonth}
                                        onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                                        className="px-3 py-1 text-sm border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg"
                                    >
                                        {months.map((month, index) => (
                                            <option key={index} value={index + 1}>{month}</option>
                                        ))}
                                    </select>
                                    <select
                                        value={selectedYear}
                                        onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                                        className="px-3 py-1 text-sm border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg"
                                    >
                                        {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map(year => (
                                            <option key={year} value={year}>{year}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            
                            {budgets.length === 0 ? (
                                <div className="text-center py-8">
                                    <p className="text-gray-500 dark:text-gray-400">No budgets set for this period</p>
                                    <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                                        Go to Dashboard to create budgets
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {budgets.map(budget => {
                                        const progress = (budget.spent / budget.amount) * 100;
                                        return (
                                            <div key={budget._id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                                                <div className="flex justify-between items-center mb-2">
                                                    <div>
                                                        <h4 className="font-medium text-gray-900 dark:text-white">
                                                            {budget.category}
                                                        </h4>
                                                        <p className="text-sm text-gray-500 dark:text-gray-400">
                                                            Budget: {formatCurrency(budget.amount)}
                                                        </p>
                                                    </div>
                                                    <p className={`text-sm font-semibold ${progress > 100 ? 'text-red-600' : 'text-green-600'}`}>
                                                        {progress.toFixed(1)}% Used
                                                    </p>
                                                </div>
                                                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                                    <div
                                                        className={`h-2 rounded-full transition-all duration-500 ${
                                                            progress > 100 ? 'bg-red-600' : 'bg-blue-600'
                                                        }`}
                                                        style={{ width: `${Math.min(100, progress)}%` }}
                                                    />
                                                </div>
                                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                                                    Spent: {formatCurrency(budget.spent)} | Remaining: {formatCurrency(budget.amount - budget.spent)}
                                                </p>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Spending Insights */}
                    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                            Spending Insights
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {categoryData.length > 0 && (
                                <div>
                                    <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                                        Top Spending Categories
                                    </h4>
                                    <div className="space-y-3">
                                        {categoryData.slice(0, 5).map((category, index) => (
                                            <div key={index} className="flex justify-between items-center">
                                                <span className="text-sm text-gray-600 dark:text-gray-400">
                                                    {category.name}
                                                </span>
                                                <div className="flex items-center space-x-4">
                                                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                                                        {formatCurrency(category.value)}
                                                    </span>
                                                    <span className="text-xs text-gray-500">
                                                        {((category.value / totalSpent) * 100).toFixed(1)}%
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                            
                            {stats && (
                                <div>
                                    <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                                        Financial Summary
                                    </h4>
                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-gray-600 dark:text-gray-400">
                                                Average Transaction
                                            </span>
                                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                                                {formatCurrency(stats.averageTransaction)}
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-gray-600 dark:text-gray-400">
                                                Income/Expense Ratio
                                            </span>
                                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                                                {stats.totalIncome > 0 
                                                    ? ((stats.totalExpenses / stats.totalIncome) * 100).toFixed(1)
                                                    : '0'}%
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-sm text-gray-600 dark:text-gray-400">
                                                Savings Rate
                                            </span>
                                            <span className="text-sm font-medium text-green-600">
                                                {stats.totalIncome > 0 
                                                    ? (((stats.totalIncome - stats.totalExpenses) / stats.totalIncome) * 100).toFixed(1)
                                                    : '0'}%
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Analytics;
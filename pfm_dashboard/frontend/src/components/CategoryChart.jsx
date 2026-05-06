import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { formatCurrency, getCategoryColor } from '../utils/helpers';

const CategoryChart = ({ data, loading }) => {
    if (loading) {
        return (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <div className="h-96 flex items-center justify-center">
                    <div className="loader"></div>
                </div>
            </div>
        );
    }

    if (!data || data.length === 0) {
        return (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                    Spending by Category
                </h3>
                <div className="h-96 flex flex-col items-center justify-center">
                    <p className="text-gray-500 dark:text-gray-400 text-center">
                        No spending data available for the selected period
                    </p>
                    <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
                        Connect your bank account to see insights
                    </p>
                </div>
            </div>
        );
    }

    const CustomTooltip = ({ active, payload }) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-white dark:bg-gray-800 p-3 shadow-lg rounded-lg border border-gray-200 dark:border-gray-700">
                    <p className="font-medium text-gray-900 dark:text-white">{payload[0].name}</p>
                    <p className="text-lg font-bold text-gray-900 dark:text-white mt-1">
                        {formatCurrency(payload[0].value)}
                    </p>
                    {payload[0].payload.count && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            {payload[0].payload.count} transactions
                        </p>
                    )}
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {((payload[0].value / data.reduce((sum, d) => sum + d.value, 0)) * 100).toFixed(1)}% of total
                    </p>
                </div>
            );
        }
        return null;
    };

    const total = data.reduce((sum, item) => sum + item.value, 0);

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                    Spending by Category
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                    Total: {formatCurrency(total)}
                </p>
            </div>
            <ResponsiveContainer width="100%" height={400}>
                <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        outerRadius={120}
                        fill="#8884d8"
                        dataKey="value"
                    >
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={getCategoryColor(entry.name)} />
                        ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
};

export default CategoryChart;
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { formatCurrency } from '../utils/helpers';

const MonthlyChart = ({ data, loading, type = 'bar' }) => {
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
                    Monthly Spending Trends
                </h3>
                <div className="h-96 flex items-center justify-center">
                    <p className="text-gray-500 dark:text-gray-400">No monthly data available</p>
                </div>
            </div>
        );
    }

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-white dark:bg-gray-800 p-3 shadow-lg rounded-lg border border-gray-200 dark:border-gray-700">
                    <p className="font-medium text-gray-900 dark:text-white">{label}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                        Expenses: {formatCurrency(payload[0].value)}
                    </p>
                    {payload[0].payload.count && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            {payload[0].payload.count} transactions
                        </p>
                    )}
                </div>
            );
        }
        return null;
    };

    const ChartComponent = type === 'bar' ? BarChart : LineChart;
    const ChartData = type === 'bar' ? Bar : Line;

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                    Monthly Spending Trends
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                    Last {data.length} months
                </p>
            </div>
            <ResponsiveContainer width="100%" height={400}>
                <ChartComponent data={data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="month" stroke="#9CA3AF" />
                    <YAxis tickFormatter={(value) => `$${value}`} stroke="#9CA3AF" />
                    <Tooltip content={<CustomTooltip />} />
                    <ChartData 
                        type="monotone" 
                        dataKey="expenses" 
                        fill="#3B82F6" 
                        stroke="#3B82F6" 
                        strokeWidth={2}
                        radius={[4, 4, 0, 0]}
                    />
                </ChartComponent>
            </ResponsiveContainer>
        </div>
    );
};

export default MonthlyChart;
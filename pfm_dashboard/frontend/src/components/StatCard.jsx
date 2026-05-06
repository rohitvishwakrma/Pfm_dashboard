import React from 'react';
import { formatCurrency, formatNumber } from '../utils/helpers';

const StatCard = ({ title, value, icon: Icon, color, subtitle, trend, type = 'currency' }) => {
    const colorClasses = {
        green: 'text-green-600 bg-green-100 dark:bg-green-900/30',
        red: 'text-red-600 bg-red-100 dark:bg-red-900/30',
        blue: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30',
        yellow: 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30',
        purple: 'text-purple-600 bg-purple-100 dark:bg-purple-900/30',
    };

    const iconColor = colorClasses[color] || colorClasses.blue;
    
    const formattedValue = type === 'currency' ? formatCurrency(value) : formatNumber(value);

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 hover:shadow-lg transition-all duration-300 group">
            <div className="flex items-center justify-between mb-4">
                <div className={`rounded-xl p-3 ${iconColor} group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className={`h-6 w-6 ${iconColor.split(' ')[0]}`} />
                </div>
                {trend && (
                    <div className={`flex items-center space-x-1 text-sm font-medium ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        <span>{trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%</span>
                    </div>
                )}
            </div>
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                {title}
            </h3>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {formattedValue}
            </p>
            {subtitle && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                    {subtitle}
                </p>
            )}
        </div>
    );
};

export default StatCard;
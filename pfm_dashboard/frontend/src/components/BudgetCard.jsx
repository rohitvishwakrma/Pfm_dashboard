import React from 'react';
import { formatCurrency } from '../utils/helpers';
import { TrashIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';

const BudgetCard = ({ budget, onDelete }) => {
    const progress = (budget.spent / budget.amount) * 100;
    const isOverBudget = budget.spent > budget.amount;
    const remaining = budget.amount - budget.spent;

    const getProgressColor = () => {
        if (progress >= 100) return 'bg-red-600';
        if (progress >= 80) return 'bg-yellow-500';
        return 'bg-blue-600';
    };

    return (
        <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 hover:shadow-lg transition-all duration-200 bg-white dark:bg-gray-800">
            <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                    <div className="flex items-center space-x-2">
                        <h4 className="font-semibold text-gray-900 dark:text-white">
                            {budget.category}
                        </h4>
                        {isOverBudget && (
                            <ExclamationTriangleIcon className="h-4 w-4 text-red-500" />
                        )}
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        Budget: {formatCurrency(budget.amount)} | Spent: {formatCurrency(budget.spent)}
                    </p>
                </div>
                <button
                    onClick={() => onDelete(budget._id)}
                    className="text-gray-400 hover:text-red-600 transition-colors p-1"
                    title="Delete budget"
                >
                    <TrashIcon className="h-5 w-5" />
                </button>
            </div>
            
            <div className="relative pt-1">
                <div className="flex mb-2 items-center justify-between">
                    <div>
                        <span className="text-xs font-semibold inline-block text-gray-600 dark:text-gray-400">
                            {progress.toFixed(1)}%
                        </span>
                    </div>
                    <div className="text-right">
                        <span className="text-xs font-semibold inline-block text-gray-600 dark:text-gray-400">
                            {formatCurrency(remaining)} remaining
                        </span>
                    </div>
                </div>
                <div className="overflow-hidden h-2 text-xs flex rounded-full bg-gray-200 dark:bg-gray-700">
                    <div
                        style={{ width: `${Math.min(100, progress)}%` }}
                        className={`shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center transition-all duration-500 ${getProgressColor()}`}
                    />
                </div>
            </div>
            
            {isOverBudget && (
                <p className="text-xs text-red-600 dark:text-red-400 mt-3 font-medium">
                    Over budget by {formatCurrency(-remaining)}
                </p>
            )}
        </div>
    );
};

export default BudgetCard;
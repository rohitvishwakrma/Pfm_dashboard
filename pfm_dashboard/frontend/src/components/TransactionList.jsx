import React, { useState } from 'react';
import { formatCurrency, formatDate, categories } from '../utils/helpers';
import { ChevronDownIcon, ChevronUpIcon, PencilIcon, CheckIcon, XMarkIcon } from '@heroicons/react/24/outline';

const TransactionList = ({ transactions, loading, onUpdateCategory }) => {
    const [expandedId, setExpandedId] = useState(null);
    const [editingCategory, setEditingCategory] = useState(null);
    const [selectedCategory, setSelectedCategory] = useState('');

    const handleCategoryUpdate = async (id, newCategory) => {
        if (onUpdateCategory) {
            await onUpdateCategory(id, newCategory);
            setEditingCategory(null);
        }
    };

    if (loading) {
        return (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg">
                <div className="p-6">
                    <div className="space-y-4">
                        {[...Array(5)].map((_, i) => (
                            <div key={i} className="animate-pulse">
                                <div className="h-20 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    if (!transactions || transactions.length === 0) {
        return (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-12 text-center">
                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No transactions</h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Connect your bank account or add a manual transaction to get started.
                </p>
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                    Recent Transactions
                </h3>
            </div>
            
            <div className="divide-y divide-gray-200 dark:divide-gray-700">
                {transactions.map((transaction) => (
                    <div key={transaction._id} className="p-6 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                        <div className="flex items-center justify-between">
                            <div className="flex-1">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <div className={`w-2 h-2 rounded-full ${transaction.amount > 0 ? 'bg-red-500' : 'bg-green-500'}`}></div>
                                        <div>
                                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                                                {transaction.name}
                                            </p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                                {formatDate(transaction.date)} • {transaction.account?.name}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className={`text-sm font-semibold ${transaction.amount > 0 ? 'text-red-600' : 'text-green-600'}`}>
                                            {transaction.amount > 0 ? '-' : '+'}{formatCurrency(Math.abs(transaction.amount))}
                                        </p>
                                        <button
                                            onClick={() => setExpandedId(expandedId === transaction._id ? null : transaction._id)}
                                            className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 mt-1 inline-flex items-center"
                                        >
                                            {expandedId === transaction._id ? (
                                                <>Less details <ChevronUpIcon className="h-3 w-3 ml-1" /></>
                                            ) : (
                                                <>More details <ChevronDownIcon className="h-3 w-3 ml-1" /></>
                                            )}
                                        </button>
                                    </div>
                                </div>
                                
                                {expandedId === transaction._id && (
                                    <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                                                    Category
                                                </label>
                                                {editingCategory === transaction._id ? (
                                                    <div className="flex space-x-2">
                                                        <select
                                                            value={selectedCategory}
                                                            onChange={(e) => setSelectedCategory(e.target.value)}
                                                            className="flex-1 px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                                            autoFocus
                                                        >
                                                            {categories.map(cat => (
                                                                <option key={cat} value={cat}>{cat}</option>
                                                            ))}
                                                        </select>
                                                        <button
                                                            onClick={() => handleCategoryUpdate(transaction._id, selectedCategory)}
                                                            className="p-2 text-green-600 hover:text-green-700"
                                                        >
                                                            <CheckIcon className="h-5 w-5" />
                                                        </button>
                                                        <button
                                                            onClick={() => setEditingCategory(null)}
                                                            className="p-2 text-red-600 hover:text-red-700"
                                                        >
                                                            <XMarkIcon className="h-5 w-5" />
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-sm text-gray-600 dark:text-gray-300">
                                                            {transaction.category?.[0] || 'Uncategorized'}
                                                        </span>
                                                        <button
                                                            onClick={() => {
                                                                setEditingCategory(transaction._id);
                                                                setSelectedCategory(transaction.category?.[0] || 'Uncategorized');
                                                            }}
                                                            className="text-blue-600 hover:text-blue-800"
                                                        >
                                                            <PencilIcon className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                            {transaction.merchantName && (
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                                                        Merchant
                                                    </label>
                                                    <p className="text-sm text-gray-600 dark:text-gray-300">
                                                        {transaction.merchantName}
                                                    </p>
                                                </div>
                                            )}
                                            {transaction.notes && (
                                                <div className="md:col-span-2">
                                                    <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">
                                                        Notes
                                                    </label>
                                                    <p className="text-sm text-gray-600 dark:text-gray-300">
                                                        {transaction.notes}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default TransactionList;
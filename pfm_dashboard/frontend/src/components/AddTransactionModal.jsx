import React, { useState, useEffect } from 'react';
import { transactionService, plaidService } from '../services/api';
import { formatCurrency, categories } from '../utils/helpers';
import { XMarkIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const AddTransactionModal = ({ isOpen, onClose, onSuccess }) => {
    const [formData, setFormData] = useState({
        amount: '',
        date: new Date().toISOString().split('T')[0],
        name: '',
        category: 'Uncategorized',
        accountId: '',
        notes: '',
        type: 'expense',
    });
    const [accounts, setAccounts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    // Calculate total income from accounts
    const totalIncome = accounts.reduce((sum, acc) => sum + (acc.currentBalance > 0 ? acc.currentBalance : 0), 0);

    useEffect(() => {
        if (isOpen) {
            fetchAccounts();
        }
    }, [isOpen]);

    const fetchAccounts = async () => {
        setLoading(true);
        try {
            const response = await plaidService.getAccounts();
            setAccounts(response.data.accounts);
            if (response.data.accounts.length > 0) {
                setFormData(prev => ({ ...prev, accountId: response.data.accounts[0]._id }));
            }
        } catch (error) {
            console.error('Error fetching accounts:', error);
            toast.error('Failed to load accounts');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleTypeChange = (type) => {
        setFormData(prev => {
            const amountNum = parseFloat(prev.amount);
            let updated = { ...prev, type };
            if (type === 'expense' && !isNaN(amountNum) && amountNum < 0) {
                updated.amount = Math.abs(amountNum).toString();
            } else if (type === 'income' && !isNaN(amountNum) && amountNum > 0) {
                updated.amount = `-${amountNum}`;
            }
            return updated;
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.amount || !formData.name || !formData.accountId) {
            toast.error('Please fill in all required fields');
            return;
        }

        const amountValue = parseFloat(formData.amount);
        if (isNaN(amountValue)) {
            toast.error('Please enter a valid amount');
            return;
        }

        const finalAmount = formData.type === 'expense' ? Math.abs(amountValue) : -Math.abs(amountValue);

        setSubmitting(true);
        try {
            await transactionService.addManualTransaction({
                amount: finalAmount,
                date: formData.date,
                name: formData.name,
                category: formData.category,
                accountId: formData.accountId,
                notes: formData.notes,
            });
            toast.success('Transaction added successfully');
            onSuccess();
            onClose();
            setFormData({
                amount: '',
                date: new Date().toISOString().split('T')[0],
                name: '',
                category: 'Uncategorized',
                accountId: accounts[0]?._id || '',
                notes: '',
                type: 'expense',
            });
        } catch (error) {
            console.error('Error adding transaction:', error);
            toast.error('Failed to add transaction');
        } finally {
            setSubmitting(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                        Add Manual Transaction
                    </h3>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-500 transition-colors"
                    >
                        <XMarkIcon className="h-6 w-6" />
                    </button>
                </div>
                {/* Show total income */}
                <div className="px-4 pt-2 pb-0 text-right text-green-600 dark:text-green-400 font-semibold">
                    Total Income: {formatCurrency(totalIncome)}
                </div>
                <form onSubmit={handleSubmit} className="p-4 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Account *
                        </label>
                        <select
                            name="accountId"
                            value={formData.accountId}
                            onChange={handleChange}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                            required
                            disabled={loading}
                        >
                            <option value="">Select account</option>
                            {accounts.map(account => (
                                <option key={account._id} value={account._id}>
                                    {account.name} ({formatCurrency(account.currentBalance)})
                                </option>
                            ))}
                        </select>
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Transaction Type *
                        </label>
                        <div className="flex space-x-4">
                            <label className="inline-flex items-center">
                                <input
                                    type="radio"
                                    checked={formData.type === 'expense'}
                                    onChange={() => handleTypeChange('expense')}
                                    className="form-radio text-blue-600"
                                />
                                <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">Expense</span>
                            </label>
                            <label className="inline-flex items-center">
                                <input
                                    type="radio"
                                    checked={formData.type === 'income'}
                                    onChange={() => handleTypeChange('income')}
                                    className="form-radio text-blue-600"
                                />
                                <span className="ml-2 text-sm text-gray-700 dark:text-gray-300">Income</span>
                            </label>
                        </div>
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Amount *
                        </label>
                        <div className="relative">
                            <span className="absolute left-3 top-2 text-gray-500">$</span>
                            <input
                                type="number"
                                name="amount"
                                value={formData.amount}
                                onChange={handleChange}
                                step="0.01"
                                placeholder="0.00"
                                className="w-full pl-8 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                required
                            />
                        </div>
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Date *
                        </label>
                        <input
                            type="date"
                            name="date"
                            value={formData.date}
                            onChange={handleChange}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                            required
                        />
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Description *
                        </label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="e.g., Grocery shopping"
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                            required
                        />
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Category
                        </label>
                        <select
                            name="category"
                            value={formData.category}
                            onChange={handleChange}
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                        >
                            {categories.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Notes (Optional)
                        </label>
                        <textarea
                            name="notes"
                            value={formData.notes}
                            onChange={handleChange}
                            rows="3"
                            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                            placeholder="Add any additional notes..."
                        />
                    </div>
                    
                    <div className="flex space-x-3 pt-4">
                        <button
                            type="submit"
                            disabled={submitting}
                            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 transition-colors"
                        >
                            {submitting ? 'Adding...' : 'Add Transaction'}
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddTransactionModal;
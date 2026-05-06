import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 30000,
});

// Add token to requests
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Handle response errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth Services
export const authService = {
    register: (userData) => api.post('/auth/register', userData),
    login: (credentials) => api.post('/auth/login', credentials),
    getMe: () => api.get('/auth/me'),
};

// Plaid Services
export const plaidService = {
    createLinkToken: () => api.post('/plaid/create-link-token'),
    exchangePublicToken: (publicToken) => api.post('/plaid/exchange-public-token', { public_token: publicToken }),
    getAccounts: () => api.get('/plaid/accounts'),
    syncTransactions: () => api.post('/plaid/sync'),
};

// Transaction Services
export const transactionService = {
    getTransactions: (params) => api.get('/transactions', { params }),
    getStats: (params) => api.get('/transactions/stats', { params }),
    updateCategory: (id, category) => api.put(`/transactions/${id}/category`, { category }),
    addManualTransaction: (data) => api.post('/transactions/manual', data),
};

// Budget Services
export const budgetService = {
    getBudgets: (params) => api.get('/budgets', { params }),
    createOrUpdate: (data) => api.post('/budgets', data),
    deleteBudget: (id) => api.delete(`/budgets/${id}`),
    getRecommendations: (params) => api.get('/budgets/recommendations', { params }),
};

export default api;
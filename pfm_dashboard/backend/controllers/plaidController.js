import plaidClient from '../config/plaid.js';
import Account from '../models/Account.js';
import Transaction from '../models/Transaction.js';
import mongoose from 'mongoose';

// Helper function to sync transactions
export const syncTransactions = async (userId, accessToken = null, session = null) => {
    try {
        let accounts;
        if (!accessToken) {
            accounts = await Account.find({ user: userId, isActive: true });
        } else {
            accounts = await Account.find({ user: userId, plaidAccessToken: accessToken });
        }

        for (const account of accounts) {
            // Get latest transaction date
            const latestTransaction = await Transaction.findOne({
                user: userId,
                account: account._id,
            }).sort({ date: -1 });

            const startDate = latestTransaction
                ? new Date(latestTransaction.date)
                : new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
            const endDate = new Date();

            const transactionsResponse = await plaidClient.transactionsGet({
                access_token: account.plaidAccessToken,
                start_date: startDate.toISOString().split('T')[0],
                end_date: endDate.toISOString().split('T')[0],
            });

            const transactions = transactionsResponse.data.transactions;

            // Save transactions
            for (const transaction of transactions) {
                const transactionData = {
                    user: userId,
                    account: account._id,
                    plaidTransactionId: transaction.transaction_id,
                    amount: Math.abs(transaction.amount),
                    date: new Date(transaction.date),
                    name: transaction.name,
                    merchantName: transaction.merchant_name,
                    category: transaction.category || ['Uncategorized'],
                    categoryId: transaction.category_id,
                    pending: transaction.pending,
                    location: transaction.location,
                };

                if (session) {
                    await Transaction.findOneAndUpdate(
                        { plaidTransactionId: transaction.transaction_id },
                        transactionData,
                        { upsert: true, new: true, session }
                    );
                } else {
                    await Transaction.findOneAndUpdate(
                        { plaidTransactionId: transaction.transaction_id },
                        transactionData,
                        { upsert: true, new: true }
                    );
                }
            }

            // Update account balance
            const accountResponse = await plaidClient.accountsGet({
                access_token: account.plaidAccessToken,
            });

            const updatedAccount = accountResponse.data.accounts.find(
                (acc) => acc.account_id === account.plaidAccountId
            );

            if (updatedAccount) {
                account.currentBalance = updatedAccount.balances.current || 0;
                account.availableBalance = updatedAccount.balances.available;
                account.lastSynced = new Date();
                await account.save({ session });
            }
        }

        return { success: true };
    } catch (error) {
        console.error('Error syncing transactions:', error);
        throw error;
    }
};

// @desc    Create Plaid link token
// @route   POST /api/plaid/create-link-token
// @access  Private
export const createLinkToken = async (req, res) => {
    try {
        const configs = {
            user: {
                client_user_id: req.user.id,
            },
            client_name: 'PFM Dashboard',
            products: ['transactions'],
            country_codes: ['US'],
            language: 'en',
        };

        const createTokenResponse = await plaidClient.linkTokenCreate(configs);

        res.json({
            success: true,
            link_token: createTokenResponse.data.link_token,
        });
    } catch (error) {
        console.error('Error creating link token:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create link token',
            error: error.message,
        });
    }
};

// @desc    Exchange public token for access token
// @route   POST /api/plaid/exchange-public-token
// @access  Private
export const exchangePublicToken = async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const { public_token } = req.body;

        const tokenResponse = await plaidClient.itemPublicTokenExchange({
            public_token: public_token,
        });

        const accessToken = tokenResponse.data.access_token;
        const itemId = tokenResponse.data.item_id;

        // Fetch account data
        const accountsResponse = await plaidClient.accountsGet({
            access_token: accessToken,
        });

        const accounts = accountsResponse.data.accounts;

        // Save accounts to database
        const savedAccounts = [];
        for (const account of accounts) {
            const newAccount = await Account.create([{
                user: req.user.id,
                plaidAccountId: account.account_id,
                plaidItemId: itemId,
                name: account.name,
                officialName: account.official_name,
                type: account.type,
                subtype: account.subtype,
                mask: account.mask,
                currentBalance: account.balances.current || 0,
                availableBalance: account.balances.available,
                limit: account.balances.limit,
                currency: account.balances.iso_currency_code || 'USD',
                plaidAccessToken: accessToken,
            }], { session });

            savedAccounts.push(newAccount[0]);
        }

        // Fetch initial transactions
        await syncTransactions(req.user.id, accessToken, session);

        await session.commitTransaction();

        res.json({
            success: true,
            message: 'Bank accounts linked successfully',
            accounts: savedAccounts,
        });
    } catch (error) {
        await session.abortTransaction();
        console.error('Error exchanging public token:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to link bank account',
            error: error.message,
        });
    } finally {
        session.endSession();
    }
};

// @desc    Get user's accounts
// @route   GET /api/plaid/accounts
// @access  Private
export const getAccounts = async (req, res) => {
    try {
        const accounts = await Account.find({ user: req.user.id, isActive: true });
        const totalBalance = accounts.reduce((sum, account) => sum + account.currentBalance, 0);

        res.json({
            success: true,
            accounts,
            totalBalance,
        });
    } catch (error) {
        console.error('Error fetching accounts:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch accounts',
        });
    }
};

// @desc    Manual sync transactions
// @route   POST /api/plaid/sync
// @access  Private
export const manualSync = async (req, res) => {
    try {
        await syncTransactions(req.user.id);
        res.json({
            success: true,
            message: 'Transactions synced successfully',
        });
    } catch (error) {
        console.error('Error syncing transactions:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to sync transactions',
        });
    }
};

// @desc    Remove bank account
// @route   DELETE /api/plaid/accounts/:accountId
// @access  Private
export const removeAccount = async (req, res) => {
    try {
        const account = await Account.findOne({
            _id: req.params.accountId,
            user: req.user.id,
        });

        if (!account) {
            return res.status(404).json({
                success: false,
                message: 'Account not found',
            });
        }

        account.isActive = false;
        await account.save();

        res.json({
            success: true,
            message: 'Account removed successfully',
        });
    } catch (error) {
        console.error('Error removing account:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to remove account',
        });
    }
};
import plaidClient from '../config/plaid.js';
import Account from '../models/Account.js';
import Transaction from '../models/Transaction.js';

// @desc    Create Plaid link token
// @route   POST /api/plaid/create-link-token (Your frontend expects this)
// @access  Private
const createLinkToken = async (req, res) => {
  try {
    const configs = {
      user: {
        client_user_id: req.user.id,
      },
      client_name: 'PFM Dashboard',
      products: ['transactions'],
      country_codes: ['US','IN'],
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
// @route   POST /api/plaid/exchange-public-token (Your frontend expects this)
// @access  Private
const exchangePublicToken = async (req, res) => {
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
      const newAccount = await Account.create({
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
        currency: account.balances.iso_currency_code || 'USD',
        plaidAccessToken: accessToken,
      });
      savedAccounts.push(newAccount);
    }

    // Fetch initial transactions
    await syncTransactions(req.user.id, accessToken);

    res.json({
      success: true,
      message: 'Bank accounts linked successfully',
      accounts: savedAccounts,
    });
  } catch (error) {
    console.error('Error exchanging public token:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to link bank account',
      error: error.message,
    });
  }
};

// @desc    Sync transactions
const syncTransactions = async (userId, accessToken = null) => {
  try {
    let accounts;
    if (!accessToken) {
      accounts = await Account.find({ user: userId, isActive: true });
    } else {
      accounts = await Account.find({ user: userId, plaidAccessToken: accessToken });
    }

    for (const account of accounts) {
      if (!account.plaidAccessToken) {
        console.warn(`Skipping account ${account._id}: missing plaidAccessToken.`);
        continue;
      }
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

      for (const transaction of transactions) {
        await Transaction.findOneAndUpdate(
          { plaidTransactionId: transaction.transaction_id },
          {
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
          },
          { upsert: true, new: true }
        );
      }

      const accountResponse = await plaidClient.accountsGet({
        access_token: account.plaidAccessToken,
      });

      const updatedAccount = accountResponse.data.accounts.find(
        (acc) => acc.account_id === account.plaidAccountId
      );

      if (updatedAccount) {
        account.currentBalance = updatedAccount.balances.current || 0;
        account.availableBalance = updatedAccount.balances.available;
        await account.save();
      }
    }

    return { success: true };
  } catch (error) {
    console.error('Error syncing transactions:', error);
    throw error;
  }
};

// @desc    Get user's accounts
// @route   GET /api/plaid/accounts (Your frontend expects this)
// @access  Private
const getAccounts = async (req, res) => {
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
// @route   POST /api/plaid/sync (Your frontend expects this)
// @access  Private
const manualSync = async (req, res) => {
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

export { createLinkToken, exchangePublicToken, getAccounts, manualSync };
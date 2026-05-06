## API Endpoints
# Authentication
* POST /api/auth/register - Register new user
* POST /api/auth/login - Login user
* GET /api/auth/me - Get current user

# Accounts
* POST /api/accounts/create-link-token - Create Plaid link token
* POST /api/accounts/exchange-public-token - Exchange public token*
* GET /api/accounts - Get user accounts
* POST /api/accounts/sync - Sync transactions*

# Transactions
* GET /api/transactions - Get transactions with filters
* GET /api/transactions/stats - Get transaction statistics
* PUT /api/transactions/:id/category - Update transaction category
* POST /api/transactions/manual - Add manual transaction

# Budgets
* GET /api/budgets - Get budgets for month/year
* POST /api/budgets - Create/update budget
* DELETE /api/budgets/:id - Delete budget
* GET /api/budgets/recommendations - Get budget recommendations

# Dashboard
* GET /api/dashboard/overview - Get dashboard overview
* GET /api/dashboard/trends - Get spending trends


 ## Complete Flow Diagram

Frontend                     Backend                    Plaid API
   |                            |                           |
   |-- Click "Connect Bank" --> |                           |
   |                            |-- Create Link Token ---->|
   |                            |<-- Link Token -----------|
   |<-- Link Token -------------|                           |
   |                            |                           |
   |-- Open Plaid Link Modal ---|                           |
   |   (User selects bank)      |                           |
   |   (User enters credentials)|                           |
   |                            |                           |
   |<-- Public Token -----------|                           |
   |                            |                           |
   |-- Send Public Token ------>|                           |
   |                            |-- Exchange for Access --->|
   |                            |<-- Access Token ----------|
   |                            |                           |
   |                            |-- Fetch Accounts --------->|
   |                            |<-- Account Data ----------|
   |                            |                           |
   |<-- Success -----------------|                           |
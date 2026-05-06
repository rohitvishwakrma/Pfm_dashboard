
# PFM Dashboard - Personal Finance Management
frontend/
├── public/
│   └── vite.svg
├── src/
│   ├── assets/
│   │   └── logo.svg
│   ├── components/
│   │   ├── AlertBox.jsx
│   │   ├── BudgetCard.jsx
│   │   ├── CategoryChart.jsx
│   │   ├── MonthlyChart.jsx
│   │   ├── Navbar.jsx
│   │   ├── PlaidButton.jsx
│   │   ├── Sidebar.jsx
│   │   ├── StatCard.jsx
│   │   ├── TransactionList.jsx
│   │   ├── AddTransactionModal.jsx
│   │   └── BudgetModal.jsx
│   ├── context/
│   │   ├── AuthContext.jsx
│   │   └── ThemeContext.jsx
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── Transactions.jsx
│   │   ├── Analytics.jsx
│   │   └── Settings.jsx
│   ├── services/
│   │   └── api.js
│   ├── utils/
│   │   └── helpers.js
│   ├── App.jsx
│   ├── App.css
│   ├── main.jsx
│   └── index.css
├── .env
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js
└── README.md
A comprehensive personal finance management application built with the MERN stack.

## Features

-  **User Authentication** - Secure login and registration with JWT
-  **Bank Integration** - Connect bank accounts via Plaid API
-  **Transaction Management** - View, categorize, and manage transactions
-  **Analytics Dashboard** - Visual insights into spending patterns
-  **Budget Tracking** - Set and monitor monthly budgets
-  **Dark/Light Mode** - Theme switching support
-  **Responsive Design** - Works on desktop, tablet, and mobile

## Tech Stack

- **Frontend**: React.js, Tailwind CSS, Recharts, React Router
- **Backend**: Node.js, Express.js
- **Database**: MongoDB
- **APIs**: Plaid API

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB
- Plaid API credentials
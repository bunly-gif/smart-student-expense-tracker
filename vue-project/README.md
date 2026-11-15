# Smart Student Expense Tracker

A web-based application designed to help university students manage their personal finances, track income and expenses, create budgets, and monitor savings goals.

## 1. Project Overview

The Smart Student Expense Tracker aims to make personal financial management easier for students through a simple and organized interface.

The application allows users to record transactions, monitor spending, set monthly budgets, and track their savings progress.

## 2. Technologies Used

**Frontend**
- Vue 3
- TypeScript
- Vite
- Vue Router
- Pinia

**Development Tools**
- JSON Server (Mock REST API)
- Vitest
- ESLint
- Oxlint

## 3. Project Features

### Dashboard
- Display total income.
- Display total expenses.
- Calculate remaining balance.
- Show recent transactions.

### Transactions
- View transaction records.
- Add new transactions.
- Edit existing transactions.
- Delete transactions.
- View individual transaction details.
- Validate transaction input.

### Budgets
- Create monthly budgets.
- Set spending limits by category.
- Display total budget and spending.
- Monitor budget progress.

### Savings Goals
- Create savings goals.
- Set target savings amounts.
- Track current savings.
- Display savings progress.

## 4. Application Routes

| Route | Description |
|---|---|
| `/` | Dashboard |
| `/transactions` | Transaction management |
| `/transactions/:id` | Transaction details |
| `/budgets` | Budget management |
| `/goals` | Savings goals |

## 5. Project Structure

```text
vue-project/
├── public/
├── src/
│   ├── components/
│   │   └── transactions/
│   │       └── TransactionForm.vue
│   ├── services/
│   │   └── transactionService.ts
│   ├── stores/
│   │   └── transactions.ts
│   ├── types/
│   │   └── transaction.ts
│   ├── views/
│   │   ├── DashboardView.vue
│   │   ├── TransactionsView.vue
│   │   ├── TransactionDetailView.vue
│   │   ├── BudgetsView.vue
│   │   ├── GoalsView.vue
│   │   └── NotFoundView.vue
│   └── router/
│       └── index.ts
├── db.json
├── package.json
└── README.md
```

## 6. Installation and Setup

### Prerequisites

- Node.js
- npm

### Step 1: Install Dependencies

```bash
npm install
```

### Step 2: Start the Mock API Server

Open a terminal in the project directory and run:

```bash
npm run api
```

The JSON Server API will run at:

```text
http://localhost:3001
```

### Step 3: Start the Development Server

Open another terminal in the same project directory and run:

```bash
npm run dev
```

Open the local URL displayed in the terminal, usually:

```text
http://localhost:5173
```

## 7. Development and Quality Checks

### TypeScript Type Checking

```bash
npm run type-check
```

### Linting

```bash
npm run lint
```

### Production Build

```bash
npm run build
```

## 8. Data Management

The application uses JSON Server as a mock REST API for transaction data.

Pinia manages shared transaction state, while the service layer handles API communication.

Budgets and savings goals currently use component-level state and sample data. They are prototype features and are not persisted after refreshing the page.

## 9. Current Project Scope

This version represents the initial frontend development milestone (M1).

The application provides the main interface, navigation, transaction management, form validation, and prototype budget and savings goal features.

Future development may include backend integration, database persistence, authentication, and additional financial management functionality.

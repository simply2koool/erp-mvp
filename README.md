# ERP-MVP — Browser-Based Double-Entry Accounting App

A lightweight, browser-based double-entry accounting ERP built to demonstrate core accounting fundamentals and clean front-end state management. Everything runs directly in the browser with `localStorage` persistence—no backend or database setup required.

**Live Demo:** [https://simply2koool.github.io/erp-mvp/](https://simply2koool.github.io/erp-mvp/)

---

## Features

- **Pre-Seeded Company Setup:** Clicking **Start** initializes **"Demo Trading Ltd."** with 5 primary account groups and 7 basic ledgers ready for immediate use.
- **Double-Entry Voucher Entry:** Create vouchers manually or load a set of **10 sample vouchers** spanning varied dates with an overwrite confirmation prompt.
- **Chronological Voucher Register:** View all recorded vouchers automatically sorted in chronological order.
- **Automated Financial Reports:** Real-time report generation that reconciles net profit or loss automatically:
  - **Trial Balance** (verifies total debits equal total credits)
  - **Profit & Loss Statement**
  - **Balance Sheet**
- **Client-Side Persistence & Reset:** All state is stored in `localStorage` across refreshes, with a built-in **Reset** option to cleanly restore the initial state.

---

## Default Chart of Accounts

**Primary Groups**
1. Assets
2. Liabilities
3. Incomes
4. Expenses
5. Equity

**Seeded Ledgers**
| Ledger | Group |
| :--- | :--- |
| Cash | Assets |
| Debtors | Assets |
| Bank | Assets |
| Creditors | Liabilities |
| Capital | Equity |
| Misc. Incomes | Incomes |
| Misc. Expenses | Expenses |

---

## Tech Stack

- **HTML5**
- **Tailwind CSS** (`src/input.css`)
- **Vanilla JavaScript** (`app.js`)
- **Browser `localStorage`** for state persistence
- **GitHub Pages** for hosting

---

## How to Use

1. Open the [live demo](https://simply2koool.github.io/erp-mvp/).
2. Click **Start** to initialize **Demo Trading Ltd.**
3. From the gateway, either **create vouchers manually** or click **Load Sample Vouchers** to populate test transactions.
4. Open **Trial Balance**, **Profit & Loss**, or **Balance Sheet** to inspect the reconciled reports.
5. Use **Reset** anytime to clear data and start fresh.

---

## Author

Built by **simply2koool** — [GitHub Profile](https://github.com/simply2koool)

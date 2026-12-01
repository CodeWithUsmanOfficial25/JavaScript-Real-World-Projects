# BillWise — Personal Finance & Bill Management

BillWise is a local-first personal finance workspace for everyday users. It helps organize accounts, income, expenses, bills, budgets, savings goals and financial reports in one responsive interface.

## Features
- Overview dashboard with account balance, monthly cash flow, recent transactions and upcoming bills
- Accounts and transaction management
- Bill due dates and paid/unpaid tracking
- Monthly category budgets and spending progress
- Monthly calendar of bill due dates
- Analytics charts for cash flow and spending categories
- Savings goals and progress tracking
- CSV transaction export and full JSON backup/import
- Currency preference (PKR, USD, GBP, EUR, AED)
- Local browser persistence with sample data
- Responsive navigation, forms, validation, confirmation and toast feedback

## Run
Open `index.html` with VS Code Live Server. Select **Get started** to enter the workspace, or open `app.html` directly.

## Data and limitations
Phase 1 stores data in the current browser using LocalStorage. It does not connect to banks, process real payments, send notifications, or synchronize across devices. Data is not encrypted by this frontend-only prototype; do not enter sensitive banking credentials or confidential financial information. Use JSON export to keep a backup.

## Technology
HTML5, CSS3, Vanilla JavaScript ES Modules, Canvas API and LocalStorage. No build step is required.

## Testing
Manual and automated functional testing should be performed before considering this milestone verified. Browser storage, CRUD, calculations, exports, import validation, responsive behavior and cross-browser rendering remain test targets.

## Contact and feedback
- Contact page validates and saves a message draft locally in the current browser. It does not send email; connect a verified support email or backend service in the backend phase.
- Feedback page saves feedback locally and includes it in the JSON backup. It is not transmitted to a server.
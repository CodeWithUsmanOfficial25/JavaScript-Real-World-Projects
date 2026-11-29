# 🛡️ Subscription Guardian

### Smart Subscription & Recurring Expense Management System

Subscription Guardian is a modern, frontend-based subscription management application designed to help users monitor recurring expenses, manage multiple subscriptions, track upcoming renewals, and identify unnecessary spending — all from one centralized dashboard.

The project aims to solve a common financial management problem: people often lose track of their subscriptions, automatic renewals, billing dates, and recurring expenses.

With Subscription Guardian, users will be able to manage their subscriptions, analyze their spending habits, and make better financial decisions.

---

## 📌 Project Overview

| Information        | Details                       |
| ------------------ | ----------------------------- |
| Project Name       | Subscription Guardian         |
| Project Number     | 01 / 10                       |
| Category           | Personal Finance Management   |
| Project Type       | Frontend Web Application      |
| Version            | 1.0.0                         |
| Development Status | Planning                      |
| Architecture       | Modular Frontend Architecture |
| Primary Language   | JavaScript                    |

---

## 🎯 Problem Statement

Modern users subscribe to multiple digital services, including streaming platforms, productivity tools, cloud storage, software applications, and memberships.

Managing these subscriptions separately can create several problems:

- Forgetting upcoming renewal dates.
- Unexpected recurring charges.
- Spending money on unused subscriptions.
- Difficulty tracking monthly and yearly expenses.
- Lack of visibility into overall subscription spending.
- Managing subscriptions across multiple currencies.

Subscription Guardian aims to solve these problems through a centralized subscription tracking and financial insights platform.

---

## 💡 Project Objectives

The main objectives are:

- Centralize subscription management.
- Track recurring payments and renewal dates.
- Calculate monthly and yearly subscription expenses.
- Support multiple currencies.
- Identify potentially unnecessary subscriptions.
- Provide financial analytics and spending insights.
- Help users make informed subscription decisions.

---

## ✨ Core Features — Frontend Version 1.0

The following features are planned for the initial frontend release.

### 1. Subscription Management

- Add new subscriptions.
- Edit existing subscriptions.
- Delete subscriptions.
- View all subscriptions.
- Categorize subscriptions.
- Search and filter subscriptions.
- Sort subscriptions by price and renewal date.

### 2. Recurring Billing Management

Support for different billing cycles:

- Weekly
- Monthly
- Quarterly
- Yearly
- Custom billing intervals

Automatic calculations for:

- Next payment date.
- Monthly subscription equivalent.
- Annual estimated expenses.
- Remaining days until renewal.
- Upcoming and overdue payments.

### 3. Multi-Currency Support

Users will be able to manage subscriptions in different currencies.

Planned supported currencies:

- PKR — Pakistani Rupee
- USD — US Dollar
- EUR — Euro
- GBP — British Pound
- AED — UAE Dirham
- SAR — Saudi Riyal
- INR — Indian Rupee

Currency functionality:

- Original subscription currency preservation.
- User-selected dashboard display currency.
- Exchange rate conversion.
- Cached exchange rates.
- Last updated exchange rate information.
- Manual exchange rate fallback.

### 4. Financial Dashboard

A centralized dashboard providing:

- Total active subscriptions.
- Estimated monthly spending.
- Estimated annual spending.
- Upcoming payments.
- Most expensive subscription.
- Category-wise expense breakdown.
- Active, paused, cancelled and expired subscriptions.

### 5. Subscription Calendar

- Monthly renewal calendar.
- Upcoming payment dates.
- Due-today indicators.
- Overdue payment indicators.
- Subscription renewal timeline.

### 6. Notifications & Reminders

- Upcoming renewal reminders.
- Payment due notifications.
- Overdue subscription alerts.
- Custom reminder intervals.
- Browser notifications (subject to browser permissions).

### 7. Financial Analytics

Visual financial insights using interactive charts.

- Monthly spending analysis.
- Annual spending overview.
- Category-wise subscription expenses.
- Subscription cost comparison.
- Spending trends.

### 8. Smart Subscription Insights

- Identify rarely used subscriptions.
- Highlight potentially unnecessary expenses.
- Estimate potential savings.
- Generate recurring spending insights.
- Provide subscription usage indicators.

---

## 🚀 Advanced & Unique Features

Subscription Guardian will go beyond basic subscription CRUD operations.

### 1. Subscription Waste Detector

Identify potentially wasted money by analyzing user-provided subscription usage information.

### 2. Subscription Health Score

Generate a subscription spending health indicator based on usage, expenses, and user-defined budget limits.

### 3. Smart Spending Forecast

Estimate future recurring subscription expenses based on current subscription records.

### 4. Subscription Cost Comparison

Compare monthly and yearly billing plans to help users understand potential savings.

### 5. Smart Savings Recommendations

Identify subscriptions that users may consider pausing or cancelling based on their usage and spending patterns.

### 6. Subscription Intelligence

Generate meaningful insights about spending habits and subscription management.

---

## 🛠️ Technology Stack

### Initial Frontend Technologies

| Technology                | Purpose                        |
| ------------------------- | ------------------------------ |
| HTML5                     | Application structure          |
| CSS3                      | Styling and responsive layouts |
| Vanilla JavaScript        | Application logic              |
| LocalStorage              | Persistent browser storage     |
| Chart.js                  | Financial data visualization   |
| Browser Notifications API | Renewal reminders              |
| JavaScript Date API       | Billing and date calculations  |
| Exchange Rate API         | Currency conversion            |

### Development Tools

- Visual Studio Code
- Git
- GitHub
- Browser Developer Tools

---

## 🏗️ Application Architecture

The application will follow a modular frontend architecture.

Proposed structure:

```text
Subscription-Guardian/
│
├── index.html
│
├── assets/
│   ├── images/
│   └── icons/
│
├── css/
│   ├── style.css
│   ├── dashboard.css
│   ├── components.css
│   └── responsive.css
│
├── js/
│   ├── app.js
│   ├── state.js
│   │
│   ├── modules/
│   │   ├── subscriptions.js
│   │   ├── billing.js
│   │   ├── analytics.js
│   │   ├── currency.js
│   │   ├── calendar.js
│   │   ├── notifications.js
│   │   └── insights.js
│   │
│   ├── components/
│   │   ├── dashboard.js
│   │   ├── subscriptionForm.js
│   │   ├── subscriptionList.js
│   │   └── modal.js
│   │
│   ├── storage/
│   │   └── storage.js
│   │
│   └── utils/
│       ├── dateUtils.js
│       ├── currencyUtils.js
│       └── validators.js
│
├── README.md
└── .gitignore
```

---

## 🎨 UI/UX Design Direction

The application will follow a modern fintech-inspired interface.

### Design Preferences

- Dark green background.
- Black and charcoal interface elements.
- Lime green accent colors.
- Colorful financial charts.
- Modern claymorphism and neumorphism.
- Smooth transitions and micro-interactions.
- Responsive desktop, tablet and mobile layouts.

The primary focus will be usability, readability, accessibility, and a professional dashboard experience.

---

## 🔮 Future Development Roadmap

Subscription Guardian is designed with future expansion in mind.

### Phase 1 — Frontend MVP

- [ ] Project setup and architecture.
- [ ] Dashboard interface.
- [ ] Subscription CRUD operations.
- [ ] Billing cycle calculations.
- [ ] LocalStorage integration.
- [ ] Subscription search and filters.
- [ ] Financial dashboard.

### Phase 2 — Advanced Frontend

- [ ] Multi-currency conversion.
- [ ] Smart renewal calendar.
- [ ] Browser notifications.
- [ ] Financial analytics.
- [ ] Subscription Waste Detector.
- [ ] Subscription Health Score.
- [ ] Spending Forecast.
- [ ] Smart Savings Insights.
- [ ] Responsive optimization.

### Phase 3 — Frontend Improvements

- [ ] IndexedDB storage upgrade.
- [ ] Data export and import.
- [ ] CSV and JSON reports.
- [ ] Improved accessibility.
- [ ] Advanced filtering and sorting.
- [ ] PWA support.
- [ ] Offline application experience.
- [ ] Performance optimization.

### Phase 4 — Full-Stack Transformation

After completing the frontend and backend learning repositories, Subscription Guardian will be upgraded into a full-stack application.

**Planned Backend Technologies:**

- Node.js
- Express.js
- MongoDB
- Mongoose
- REST APIs
- JWT Authentication
- bcrypt Password Hashing

**Planned Backend Features:**

- User registration and authentication.
- Secure login and logout.
- User-specific subscription management.
- Cloud database storage.
- Multi-device synchronization.
- Secure subscription CRUD APIs.
- Backend validation and error handling.
- User profile management.
- Role-based access control where required.

### Phase 5 — Advanced Full-Stack Features

- [ ] Automated recurring payment tracking.
- [ ] Advanced notification scheduling.
- [ ] Email renewal reminders.
- [ ] Background job processing.
- [ ] Advanced financial reports.
- [ ] Subscription sharing and family management.
- [ ] Secure backup and recovery.
- [ ] AI-powered spending insights.
- [ ] Third-party financial integrations where available.
- [ ] Automated testing and deployment.

---

## 🔐 Data Storage & Privacy

### Initial Version

The initial version will use browser-based storage.

- LocalStorage for application data.
- IndexedDB as a planned storage upgrade.
- No backend database in the initial release.
- No real bank account integration.
- User-controlled subscription records.

### Future Version

The full-stack version will introduce secure server-side storage, authentication, and user-specific data management.

---

## ⚠️ Current Limitations

The initial frontend version will have some limitations:

- No automatic bank transaction tracking.
- No direct subscription cancellation.
- No cloud synchronization.
- Browser-based data storage only.
- No guaranteed background notifications.
- Currency conversion depends on exchange-rate availability.
- Subscription usage detection depends on user-provided information.

These limitations may be addressed through future backend development and third-party integrations.

---

## 🧪 Testing Strategy

Testing will focus on:

- Subscription CRUD operations.
- Billing cycle calculations.
- Month-end and leap-year date handling.
- Currency conversion.
- Input validation.
- LocalStorage persistence.
- Upcoming payment calculations.
- Financial analytics accuracy.
- Notification permissions.
- Responsive interface testing.
- Error handling and edge cases.

---

## 📚 Learning Objectives

This project is also part of a practical JavaScript software engineering journey.

Key concepts to be practiced:

- JavaScript ES6+.
- Modular JavaScript.
- DOM Manipulation.
- Event Handling.
- Arrays and Objects.
- Array Methods.
- State Management.
- CRUD Operations.
- LocalStorage and IndexedDB.
- Date Manipulation.
- API Integration.
- Data Validation.
- Error Handling.
- Software Architecture.
- Testing and Debugging.

---

## 👨‍💻 Development Approach

This project is being developed as part of a 10-project JavaScript real-world development challenge.

The development approach focuses on:

1. Understanding real-world problems.
2. Designing application requirements.
3. Planning software architecture.
4. Implementing features incrementally.
5. Testing and debugging.
6. Maintaining clean and reusable code.
7. Documenting technical decisions.
8. Preparing for future full-stack integration.

---

## 📌 Project Status

**Current Status:** Planning / Development Pending

This repository will initially focus on a frontend-only implementation using HTML, CSS, and Vanilla JavaScript.

Backend integration and advanced server-side capabilities are planned for future development.

---

## 📄 License

This project is intended for educational and portfolio development purposes. A formal license will be added when the repository is prepared for public distribution.

---

### Built with 💚 and JavaScript

**Subscription Guardian — Take Control of Your Recurring Expenses.**

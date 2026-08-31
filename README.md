# Personal Finance Tracker – Frontend

A modern, responsive, and feature-rich Single Page Application (SPA) for personal financial intelligence, expense tracking, budgeting, and AI-assisted financial advice. Built with **Angular 18**, **TypeScript**, and **Vanilla CSS**, this application connects to the Spring Boot REST API to provide seamless financial management across desktops, tablets, and mobile devices.

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Architecture & Design](#architecture--design)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Quick Start & Installation](#quick-start--installation)
- [Environment Configuration](#environment-configuration)
- [Development Server & Proxy](#development-server--proxy)
- [Production Build](#production-build)
- [Docker & Containerization](#docker--containerization)
- [Backend Integration](#backend-integration)
- [Development Guidelines](#development-guidelines)
- [Troubleshooting](#troubleshooting)
- [License](#license)

---

## Overview

The **Personal Finance Tracker Frontend** delivers a centralized, intuitive dashboard for managing personal finances. It enables users to record income and expenses, organize spending by categories, establish monthly budgets, set spending alert thresholds, generate downloadable reports (PDF, Excel, CSV), and interact with an **AI Financial Copilot** powered by OpenAI.

### Core User Experience Highlights
* **Responsive Multi-Device Layout**: Optimized viewports for desktop workstations, tablets, and mobile phones with touch-friendly drawer navigation.
* **Signal-Based Reactive State**: Built using Angular Signals and RxJS for reactive data handling and minimal re-rendering overhead.
* **Secure Token Lifecycle**: Automatic JWT Bearer token attachment and transparent 401 token refresh mechanisms.
* **Modern Aesthetic**: Rich theme support (Light / Dark mode), customizable currency formats ($ / ₹ / € / £), and subtle micro-animations.

---

## Key Features

### 1. Authentication & Security
* **User Registration**: Multi-field registration with password strength requirements and automated email verification link handling.
* **Two-Factor Authentication (OTP)**: Secure login workflow requiring a 6-digit one-time passcode delivered via email.
* **Google OAuth 2.0**: Direct integration with Google Sign-In for OAuth-based authentication.
* **Session Persistence & Auto-Refresh**: JWT access tokens stored securely with automatic background refresh token rotation on token expiry.
* **Route Guards**: `AuthGuard` protects private routes, while `GuestGuard` redirects authenticated users away from login/signup pages.

### 2. Financial Dashboard & KPIs
* **Real-time Metric Cards**: Net Balance, Total Income, Total Expenses, and Transaction count with monthly trend indicators.
* **Cashflow Trend Chart**: 6-month visual bar chart comparing monthly income vs. expenses.
* **Category Breakdown**: Proportional expense distribution highlighting top spending areas.
* **Recent Activity**: Quick-glance transaction feed with status tags and one-click detailed views.

### 3. Transaction Management
* **Full CRUD Functionality**: Create, view, edit, and delete income and expense records.
* **Advanced Multi-Filter Bar**: Real-time search query, category dropdown, transaction type filter, and specific date picker.
* **Quick-Add Floating Action Button (FAB)**: Accessible from any view to quickly log transactions.

### 4. Category Customization
* **Custom Categories**: Add and modify custom income/expense categories.
* **Color Palette Swatches**: Assign visual color codes to categories for clear chart representation.
* **Usage Safeguards**: In-use detection prevents accidental deletion of categories linked to active transactions.

### 5. Budgeting & Spending Limits
* **Monthly Category Budgets**: Set dedicated spending limits per category for any chosen month.
* **Visual Progress Tracking**: Real-time progress bars with dynamic color states (Green $\to$ Amber $\to$ Red when over budget).
* **Aggregate Spending Limits**: Set total monthly spending thresholds with top-bar alert banners when spending reaches 80%+ of limit.

### 6. Financial Analytics & Visualizations
* **Timeframe Selector**: Weekly, Monthly, Yearly, and Custom Date Range filters.
* **Multi-View Visualizers**: Switch seamlessly between **Bar Chart View**, **Donut Chart View**, and **Trend View**.
* **Detailed Breakdown Tables**: Metric cards summarizing highest spending category, average transaction value, and category percentages.

### 7. Exportable Financial Reports
* **Multi-Format Downloads**: Export filtered transaction records directly to **PDF**, **Excel (.xlsx)**, or **CSV**.
* **Date Presets**: Quick filters for Current Month, Last Month, Last 30 Days, Last 90 Days, or Custom ranges.

### 8. AI Financial Copilot
* **Interactive AI Chat**: Real-time conversational financial assistant analyzing personal transactions, budgets, and spending habits.
* **Formatted Markdown Rendering**: Headings, lists, bold highlights, code blocks, and financial tables rendered via `marked`.
* **Proactive Recommendations**: AI-generated savings recommendations categorized by impact level (High / Medium / Low).
* **Suggested Follow-up Prompts**: Contextual prompt chips for quick financial queries.

### 9. User Profile & Admin Portal
* **Profile Management**: Update full name, view security roles, and update account password.
* **Preferences**: Toggle application themes (Light / Dark) and active currency symbol (`INR (₹)`, `USD ($)`, `EUR (€)`, `GBP (£)`).
* **Admin Portal**: Restricted to `ROLE_ADMIN` users; view platform-wide user lists, search users, toggle active/disabled status, modify roles, and monitor system metrics.

---

## Technology Stack

| Technology / Library | Version | Purpose |
| :--- | :--- | :--- |
| **Angular** | `18.2.0` | Core SPA framework (Standalone components, Signals) |
| **TypeScript** | `5.5.2` | Strictly-typed application development language |
| **RxJS** | `~7.8.0` | Reactive asynchronous streams and HTTP handling |
| **Angular Router** | `18.2.0` | Client-side routing with lazy-loaded feature routes |
| **Angular Forms** | `18.2.0` | Reactive forms with validation rules |
| **marked** | `18.0.10` | Markdown parser for AI Copilot chat responses |
| **Vanilla CSS** | Modern CSS3 | Custom design system with CSS custom properties (variables) |
| **Nginx** | `1.27-alpine` | High-performance production web server & reverse proxy |
| **Node.js** | `>= 20.x` | Runtime environment for development and build tooling |
| **npm** | `>= 10.x` | Package management |

---

## Architecture & Design

The frontend follows Angular's modern **Standalone Component architecture** with feature-based modularity, reactive services, and a unified HTTP interceptor pipeline.

```
┌─────────────────────────────────────────────────────────────┐
│                      Angular 18 SPA                         │
├─────────────────────────────────────────────────────────────┤
│  App Shell (app-layout, sidebar, header, toast, fab)       │
├─────────────────────────────────────────────────────────────┤
│  Feature Pages:                                             │
│  ├─ Dashboard        ├─ Transactions     ├─ Categories      │
│  ├─ Budgets          ├─ Analytics        ├─ Reports         │
│  ├─ AI Insights      ├─ Profile          ├─ Admin Portal    │
│  └─ Auth (Login, Signup, OTP, Verify Email)                │
├─────────────────────────────────────────────────────────────┤
│  Core Layer:                                                │
│  ├─ Guards (AuthGuard, GuestGuard)                          │
│  ├─ Interceptors (authInterceptor: Bearer Token + Refresh)  │
│  ├─ Services (Auth, Storage, Transaction, Budget, AI, etc.) │
│  └─ Models (TypeScript Interfaces & DTOs)                   │
└──────────────────────────────┬──────────────────────────────┘
                               │ HTTP / REST (/api)
                               ▼
┌─────────────────────────────────────────────────────────────┐
│              Backend REST API (Spring Boot :8083)           │
└─────────────────────────────────────────────────────────────┘
```

---

## Project Structure

```text
expense-tracker-frontend/
├── Dockerfile                  # Multi-stage production build (Node build -> Nginx)
├── nginx.conf                  # Nginx server configuration with SPA routing & /api proxy
├── package.json                # Project dependencies and npm scripts
├── proxy.conf.json             # Dev server reverse proxy config for /api -> localhost:8083
├── tsconfig.json               # TypeScript compiler configuration
├── angular.json                # Angular CLI workspace build configurations
├── public/                     # Static public assets (e.g., logo.png)
└── src/
    ├── index.html              # HTML entry point
    ├── main.ts                 # Application bootstrap file
    ├── styles.css              # Global design system tokens, themes, and base classes
    ├── environments/
    │   ├── environment.ts      # Development environment variables
    │   └── environment.prod.ts # Production environment variables
    └── app/
        ├── app.component.ts    # Root application shell
        ├── app.config.ts       # Application-wide providers (Router, HttpClient, Interceptors)
        ├── app.routes.ts       # Lazy-loaded route declarations and guards
        ├── core/
        │   ├── guards/         # auth.guard.ts, guest.guard.ts
        │   ├── interceptors/   # auth.interceptor.ts (Bearer token injection & 401 auto-refresh)
        │   ├── models/         # TypeScript models for Auth, Transactions, Budgets, AI, etc.
        │   └── services/       # AuthService, StorageService, TransactionService, etc.
        ├── features/
        │   ├── admin/          # Admin user management & system overview
        │   ├── ai-insights/    # AI Financial Assistant copilot & recommendations
        │   ├── analytics/      # Financial visual analytics (Bar, Donut, Trend)
        │   ├── auth/           # Login, Registration, OTP Verification, Email confirmation
        │   ├── budget/         # Monthly budget management & progress tracking
        │   ├── categories/     # Category creation, color customization & management
        │   ├── dashboard/      # Main financial dashboard overview
        │   ├── layout/         # app-layout container with responsive drawer shell
        │   ├── profile/        # User settings, password changes & preferences
        │   ├── reports/        # Export transactions to PDF, Excel, and CSV
        │   ├── spending-limits/# Spending limits configuration
        │   └── verification/   # Email verification success/failure callback views
        └── shared/
            └── components/     # Header, Sidebar, MetricCard, Toast, TransactionModal, etc.
```

---

## Prerequisites

Before running the frontend locally, ensure the following are installed:

* **Node.js**: `v20.x` or higher (LTS recommended)
* **npm**: `v10.x` or higher
* **Angular CLI**: `v18.x` (Install via `npm install -g @angular/cli@18`)
* **Backend Service**: Spring Boot backend running on `http://localhost:8083` (or accessible network address)

---

## Quick Start & Installation

1. **Navigate to the frontend directory**:
   ```bash
   cd expense-tracker-frontend
   ```

2. **Install project dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm start
   ```
   *The application will be accessible at `http://localhost:4200/`.*

---

## Environment Configuration

Environment settings are configured in `src/environments/`:

### Development (`src/environments/environment.ts`)
```typescript
export const environment = {
  production: false,
  apiUrl: '/api' // Proxied to backend via proxy.conf.json
};
```

### Production (`src/environments/environment.prod.ts`)
```typescript
export const environment = {
  production: true,
  apiUrl: '/api' // Handled by Nginx reverse proxy or direct domain
};
```

> [!NOTE]
> Using `/api` as the `apiUrl` allows seamless operation in both local development (via Angular CLI proxy) and production (via Nginx reverse proxy) without CORS issues.

---

## Development Server & Proxy

The local development server utilizes `proxy.conf.json` to proxy API calls directly to the Spring Boot backend on port `8083`:

```json
{
  "/api": {
    "target": "http://localhost:8083",
    "secure": false,
    "changeOrigin": true,
    "logLevel": "debug"
  }
}
```

To run the dev server with proxy enabled:
```bash
npx ng serve --proxy-config proxy.conf.json
```

---

## Production Build

To compile the application for production deployment:

```bash
npm run build
```
*(Or `npx ng build --configuration production`)*

The compiled static output will be generated in:
```text
dist/frontend/browser/
```

Key build optimizations applied:
* AOT (Ahead-of-Time) compilation
* Dead code elimination & tree-shaking
* CSS & JavaScript minification and hashing
* Asset fingerprinting for immutable caching

---

## Docker & Containerization

The repository includes a multi-stage `Dockerfile` that builds the Angular application using Node.js and serves the compiled assets via a secure, lightweight **Nginx Alpine** image.

### 1. Build the Docker Image
```bash
docker build -t finance-tracker-frontend:latest .
```

### 2. Run the Container
```bash
docker run -d \
  --name finance-frontend \
  -p 80:80 \
  finance-tracker-frontend:latest
```

### 3. Docker Compose Integration
When launched via the root `docker-compose.yml`, the frontend service runs alongside PostgreSQL and the Spring Boot backend:

```yaml
frontend:
  build:
    context: ./expense-tracker-frontend
    dockerfile: Dockerfile
  container_name: finance-frontend
  ports:
    - "80:80"
    - "4200:80"
  depends_on:
    - backend
```

---

## Backend Integration

* **Base Endpoint**: All API calls target `/api/*` routes.
* **Authentication Header**: Injected automatically by `auth.interceptor.ts`:
  ```http
  Authorization: Bearer <access_token>
  ```
* **Silent Token Refresh**: When an API returns HTTP `401 Unauthorized`, the interceptor intercepts the failure, calls `/api/auth/refresh-token` using the stored refresh token, updates the access token in `StorageService`, and retries the original request seamlessly.
* **CORS Handling**: In development, `proxy.conf.json` eliminates browser CORS checks. In production, Nginx proxies `/api/` directly to the backend container (`http://backend:8083`).

---

## Development Guidelines

1. **Standalone Components**: All new components should be standalone (`standalone: true`) and explicitly import required modules.
2. **Signals for State Management**: Use Angular Signals (`signal()`, `computed()`) in services like `StorageService` for high-performance UI updates.
3. **Reactive Forms**: Form controls should use `ReactiveFormsModule` with explicit client-side validation rules.
4. **CSS Tokens**: Utilize standard CSS custom properties defined in `styles.css` (`--brand-primary`, `--bg-surface`, `--text-main`, `--radius-md`, etc.) to preserve theme consistency.

---

## Troubleshooting

| Issue | Potential Cause | Solution |
| :--- | :--- | :--- |
| **API requests return 404 or Connection Refused** | Backend is not running on port 8083 | Start the Spring Boot backend service on `http://localhost:8083`. |
| **Infinite redirect to `/login`** | Access token and refresh token expired | Clear local storage / session storage and log in again with credentials and OTP. |
| **CORS errors in browser console** | Accessing backend directly without proxy | Ensure `ng serve` is running with `--proxy-config proxy.conf.json` or check backend CORS configuration. |
| **Icons or logo failing to load** | Missing static assets in `public/` folder | Ensure `public/logo.png` exists in the project root. |
| **`npm install` dependency conflicts** | Node/npm version mismatch | Run `npm install --legacy-peer-deps` or ensure Node is v20+. |

---

## License

This project is for educational and development purposes.

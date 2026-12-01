# ShopSphere Admin — E-Commerce Management & Analytics Dashboard

A frontend-only, multilingual, RTL-ready e-commerce administration dashboard built with React, Vite, Tailwind CSS v4, and local deterministic sample data. Developed for **FSD Lab 13**.

> **Scope Notice:** This is a frontend-only demonstration application. All products, customers, orders, geographic points, inventory movements, and financial values are fictional sample records managed via client-side state (Zustand) and persisted locally in `localStorage`. There is no backend, database, authentication, or real payment processing.

---

## Key Features

- **Dashboard Overview (`/dashboard`)**: KPI cards with `react-countup` animations, period-over-period comparisons, Recharts revenue trend (`daily`, `weekly`, `monthly`), order volume & status breakdown, sales by category donut chart, top-selling products, recent orders, and live low-stock / out-of-stock alerts.
- **Product Management (`/products`)**: Full local CRUD with React Hook Form + Zod validation, debounced search (350ms), category/stock/status filters, TanStack Table sorting & pagination, row selection, bulk status/delete actions, and confirmation dialogs.
- **Order Management (`/orders`)**: Search by order ID or customer, filter by date range, payment status, and fulfillment status, plus a slide-over Order Details drawer with line items, tax/discount totals, status timeline, and live local status updates.
- **Customer Management (`/customers`)**: Searchable directory with country/status filters, add/edit/delete forms with email uniqueness validation, and customer detail modal with calculated lifetime spending and order history.
- **Inventory Management (`/inventory`)**: Live SKU summary cards, stock status tracking, Stock Adjustment dialog (add/remove units with reason and validation), and chronological inventory movement history that dynamically updates Dashboard alerts.
- **Analytics & Reports (`/analytics`)**: Revenue & average order value trends, customer acquisition curve, category & top-product visualizations, interactive **React Leaflet** geographic distribution map (with offline tile-error fallback and regional summary), and one-click PDF/CSV export.
- **Import & Export Center (`/data-tools`)**: Drag-and-drop CSV & Excel (`.xlsx`) import via `react-dropzone`, `PapaParse`, and `SheetJS` with column normalization, row-level validation preview, configurable duplicate handling (skip vs. update by SKU/email), plus CSV, XLSX, and `jsPDF` + `jspdf-autotable` PDF report exports.
- **Settings & Localization (`/settings`)**: Full **English (`en`, LTR)**, **Urdu (`ur`, RTL)**, and **Arabic (`ar`, RTL)** support using `i18next` and `react-i18next`, Light/Dark theme switching, USD/PKR formatting preferences, local admin profile settings, and sample data reset.

---

## Technology Stack

| Area | Library / Technology |
|---|---|
| Framework & Build | React 19 + Vite 8 (JavaScript / JSX) |
| Styling & UI | Tailwind CSS v4 + Radix UI (`radix-ui`) + Lucide React |
| Routing | React Router v7 (with `React.lazy` & `Suspense`) |
| State & Caching | Zustand (`persist`) + TanStack Query v5 |
| Tables & Forms | TanStack Table v9 + React Hook Form + Zod |
| Charts & Maps | Recharts v3 + React Leaflet v5 + Leaflet + React CountUp |
| Import / Export | PapaParse + SheetJS (`xlsx`) + `react-dropzone` + `jsPDF` + `jspdf-autotable` |
| Localization & UX | `i18next` + `react-i18next` + `use-debounce` + `date-fns` + Sonner |

---

## Getting Started

### Prerequisites

- Node.js 20+ (verified with Node v24.14.0)
- npm 10+

### Installation & Commands

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run linter (oxlint)
npm run lint

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## Project Architecture

```text
src/
├── app/            # App root, React Router lazy routes, global providers
├── components/
│   ├── common/     # PageHeader, PageLoader, StatusBadge, EmptyState, ConfirmDialog
│   ├── layout/     # Sidebar, Header, navItems
│   ├── tables/     # Reusable TanStack Table v9 DataTable component
│   └── ui/         # Tailwind v4 + Radix UI primitive components
├── data/           # Deterministic sample datasets (categories, products, customers, orders, inventory)
├── features/       # Feature modules: dashboard, products, orders, customers, inventory, analytics, import-export, settings
├── hooks/          # Custom hooks (useDebouncedSearch, useLocalStorage, useModuleSearch)
├── i18n/           # i18next configuration and RTL helper
├── layouts/        # AdminLayout shell
├── lib/            # Classname merge helper (cn)
├── locales/        # Complete translation JSON files (en, ur, ar)
├── services/       # Pure analytics aggregations & CSV/XLSX/PDF export utilities
├── store/          # Zustand stores (useSettingsStore, useDataStore)
├── utils/          # Locale-aware Intl formatters and status helpers
└── main.jsx        # Application entry point
```

---

## Important Implementation Notes

- **Multilingual & RTL**: Changing language in the header or Settings updates `i18next`, `document.documentElement.lang`, `document.documentElement.dir`, and Radix UI `DirectionProvider`, keeping navigation, tables, drawers, and toast positions aligned in both LTR and RTL.
- **Consistent Calculations**: All dashboard KPIs, category breakdowns, customer lifetime values, and analytics charts derive directly from the shared Zustand store (`useDataStore`). Updating product stock or order status immediately propagates across Dashboard alerts, Inventory summaries, and Analytics.
- **Currency Setting**: Switching between `USD` and `PKR` changes display formatting via `Intl.NumberFormat` without altering underlying numeric sample values.

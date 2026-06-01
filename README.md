# Departmental Book Store (BIMS)

A production school library book issuance and inventory management system built with React, TypeScript, Supabase, and Tailwind CSS.

## Features

- **Book Inventory Management** — Full CRUD with search, filtering, and table/grid views
- **Book Issuance** — Issue books to students with borrow limit enforcement (max 2 per student)
- **Return Processing** — Return books with automatic fine calculation for overdue returns (KES 50/day)
- **Dashboard** — Real-time statistics, activity log, overdue alerts, and low stock warnings
- **Dark/Light Theme** — Persistent theme toggle
- **Responsive Design** — Works on desktop, tablet, and mobile
- **Data Persistence** — All data stored in Supabase (PostgreSQL)
- **Authentication** — Email/password authentication via Supabase Auth
- **Accessibility** — ARIA labels, keyboard navigation, focus trapping in modals
- **Toast Notifications** — Real-time feedback for all user actions
- **Data Export** — CSV export and JSON backup/restore
- **Error Tracking** — Sentry integration (optional)

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Language | TypeScript 5.9 |
| Framework | React 19 |
| Build Tool | Vite 7 |
| CSS | Tailwind CSS 4 |
| Backend | Supabase (Auth + PostgreSQL) |
| Testing | Vitest + React Testing Library |
| Linting | ESLint + Prettier |
| Error Tracking | Sentry (optional) |
| Deployment | Docker (nginx) or Vercel |

## Getting Started

### Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0
- A Supabase account (https://supabase.com)

### Installation

```bash
git clone <repository-url>
cd book-issuance-management-system
npm install
```

### Supabase Setup

1. Create a new project at https://supabase.com
2. Go to **SQL Editor** and run the contents of `supabase/schema.sql`
3. Go to **Authentication > Providers** and enable Email/Password auth
4. Go to **Settings > API** and copy your Project URL and anon key
5. Create an admin user in **Authentication > Users** (or sign up through the app)

### Configuration

```bash
cp .env.example .env
```

Edit `.env` with your Supabase credentials:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
VITE_ADMIN_PASSWORD=your_admin_password
VITE_SENTRY_DSN=your_sentry_dsn  # optional
```

### Development

```bash
npm run dev
```

The application will be available at `http://localhost:5173`.

### Testing

```bash
npm test              # Run all tests
npm run test:watch    # Run tests in watch mode
```

### Linting & Formatting

```bash
npm run lint          # Check for lint errors
npm run lint:fix      # Auto-fix lint errors
npm run format        # Format code with Prettier
npm run format:check  # Check formatting
```

### Production Build

```bash
npm run build
```

Output is a single `dist/index.html` file with all assets inlined.

## Deployment

### Docker

```bash
docker build -t bims .
docker run -p 8080:80 bims
```

### Vercel

Push to GitHub and connect your repository to Vercel. The `vercel.json` is pre-configured.

### Static Hosting

Upload `dist/index.html` to any static hosting provider.

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── ErrorBoundary.tsx    # React error boundary
│   ├── Footer.tsx           # App footer
│   ├── Header.tsx           # Navigation bar with auth controls
│   ├── LoginModal.tsx       # Auth login/signup dialog
│   ├── Modal.tsx            # Shared modal with keyboard handling
│   ├── Skeleton.tsx         # Loading skeleton components
│   └── Toast.tsx            # Toast notification system
├── context/
│   └── AppContext.tsx       # Global state management
├── data/
│   └── store.ts             # TypeScript interfaces and seed data
├── hooks/
│   └── useAuth.ts           # Supabase auth hook
├── lib/
│   ├── db.ts                # Database CRUD operations
│   └── supabase.ts          # Supabase client initialization
├── pages/
│   ├── Dashboard.tsx        # Statistics and activity overview
│   ├── Inventory.tsx        # Book catalog with CRUD
│   ├── IssuedBooks.tsx      # Borrowed book tracking
│   ├── IssueBook.tsx        # Book issuance form
│   └── Settings.tsx         # Data export/import management
├── test/
│   ├── setup.ts             # Test environment setup
│   ├── utils.test.ts        # Unit tests for utilities
│   ├── validation.test.ts   # Validation function tests
│   ├── export.test.ts       # Export utility tests
│   └── AppContext.test.tsx   # Integration tests
├── utils/
│   ├── hooks.ts             # Custom React hooks
│   ├── storage.ts           # Shared utilities
│   └── validation.ts        # Input validation functions
├── App.tsx                  # Root component with routing
└── main.tsx                 # Entry point with Sentry init
```

## Business Rules

- **Borrow Limit:** Students may borrow up to 2 books at a time
- **Loan Period:** Standard 30-day loan period (max 90 days)
- **Overdue Fine:** KES 50 per day for overdue returns
- **Authentication:** 5 failed login attempts triggers a 5-minute lockout

## Security

- Supabase Row Level Security (RLS) enforces data access
- All user inputs are sanitized (XSS prevention)
- Rate limiting on login attempts with lockout
- Input length and format validation
- Error boundary catches and displays rendering errors gracefully
- CSP and security headers configured in nginx

## License

All rights reserved.

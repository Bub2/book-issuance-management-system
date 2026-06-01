# Architecture Audit — BIMS

## 1. Project Overview

| Attribute | Value |
|-----------|-------|
| **Purpose** | School library book issuance and inventory management for Kenyan secondary schools |
| **Business Goals** | Track books, manage issuance/returns, enforce borrow limits, calculate fines |
| **Target Users** | School librarians / administrators (single admin role) |
| **Development Stage** | Late MVP / early production |
| **Overall Maturity** | ~70% — core features work, critical production gaps remain |

## 2. Architecture

### Current Architecture
- **SPA** (React 19 + TypeScript) — single `index.html` with inlined JS/CSS
- **Supabase** as backend (auth + PostgreSQL database)
- **No custom API server** — frontend talks directly to Supabase via `@supabase/supabase-js`
- **State**: React Context (`AppContext`) — single global store
- **Routing**: `react-router-dom` v7 with lazy-loaded pages
- **Styling**: Tailwind CSS 4 via Vite plugin
- **Build**: Vite 7 + `vite-plugin-singlefile` (entire app inlines to one HTML file)

### Design Patterns
- Context-based state management (acceptable for this scope)
- Custom hooks (`useAuth`, `useDebounce`, `usePagination`)
- Service layer (`lib/db.ts`) abstracting Supabase calls
- Validation separated into `utils/validation.ts`

### Strengths
- Clean separation: pages / components / context / utils / lib
- Lazy-loaded routes reduce initial bundle
- Service layer (`db.ts`) cleanly abstracts all Supabase operations
- Error boundary catches render crashes
- Accessible: ARIA labels, focus trapping, keyboard navigation

### Weaknesses
- **No React Query / SWR** — all data fetching is imperative with `useEffect`, no caching, deduplication, or background refetching
- **No optimistic updates** — every mutation awaits Supabase before updating local state
- **Single context for everything** — any state change re-renders all consumers
- **No error boundaries per page** — single ErrorBoundary wraps entire app
- **No loading skeleton** — just a spinner on initial load

### Risks
- **Race conditions**: Rapid mutations (issue + return) can produce stale state since Supabase calls are not queued
- **Data loss on page refresh during mutation**: No rollback if a Supabase write succeeds but the app crashes before updating local state
- **Scale ceiling**: Single context + full re-renders will degrade with 1000+ records

### Recommendations
1. Add React Query / TanStack Query for server state management
2. Split context into domain-specific providers (AuthContext, BookContext, RecordContext)
3. Add page-level error boundaries
4. Implement optimistic updates with rollback

# Performance Audit — BIMS

## Build Size
- **Output**: Single `dist/index.html` at ~580KB (gzipped: ~157KB)
- **Assessment**: Large for a single HTML file — this includes all JS, CSS, and React runtime. The `vite-plugin-singlefile` inlines everything.

### Bottlenecks
1. **580KB single file** — no code splitting for production. Users download the entire app on first load.
2. **Supabase JS SDK** adds ~80KB gzipped — heavy for what's used (simple CRUD)
3. **No lazy loading of Supabase** — it's imported eagerly even when not needed

## Rendering Performance
- **Single React Context** causes full re-renders on any state change
- No `React.memo` on any component — every component re-renders when context changes
- No `useMemo` for expensive computations (e.g., `totalBooks`, `availableBooks`, overdue filtering)
- No `useCallback` stability for functions passed to child components (except in AppContext)
- Dashboard computes `overdueCount`, `overdueBooks`, `lowStock` on every render

### Recommendations
1. Split into smaller contexts (AuthContext, DataContext, ThemeContext)
2. Memoize expensive computations with `useMemo`
3. Add `React.memo` to leaf components (Pagination, stat cards, table rows)
4. Consider virtual scrolling for large record lists (>100 items)

## Database Performance
- **No server-side pagination** — all records are fetched, then paginated client-side
- `fetchIssuedRecords()` fetches all records with `limit(50)` but no offset support
- `isDatabaseEmpty()` runs a COUNT query on every login
- No database-level search — all search is client-side string matching
- Bulk delete uses `neq('id', '__none__')` workaround — no direct `DELETE FROM` without filter

### Recommendations
1. Implement server-side pagination with Supabase `.range()` 
2. Add full-text search via Supabase `textSearch()` 
3. Use `supabase.rpc('truncate_all')` for bulk delete instead of filtered delete
4. Cache `isDatabaseEmpty` result after first check

## API Performance
- **No request batching** — issue a book requires 4 sequential Supabase calls (insert record + update book + insert activity + fetch)
- No optimistic UI — user waits for round-trip
- No background refetching — stale data until page refresh or mutation

## Caching Opportunities
1. **Service Worker** — no service worker configured; offline usage impossible
2. **HTTP Caching** — nginx config caches assets for 1 year (good), but HTML is `no-cache` (correct for SPA)
3. **React Query** — would provide automatic caching, deduplication, and background refetch
4. **Local state caching** — books list could be cached in context and invalidated on mutation

## Performance Score: 50/100

### Top Performance Issues

| # | Issue | Severity | Impact |
|---|-------|----------|--------|
| 1 | No server-side pagination | High | Slow load with 1000+ records |
| 2 | Single context re-renders all | High | UI lag with growing data |
| 3 | 580KB single bundle | Medium | Slow initial load on 3G |
| 4 | 4 sequential DB calls per issue | Medium | 2-4 second wait per issue |
| 5 | No React.memo on components | Medium | Unnecessary re-renders |
| 6 | No virtual scrolling | Low | Minor lag at 500+ table rows |
| 7 | No service worker | Low | No offline support |

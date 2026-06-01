# Security Audit — BIMS

## Critical Issues

### CRIT-01: Supabase Anon Key Committed to Repository
- **File**: `.env` (lines 6-7)
- **Severity**: CRITICAL
- **Description**: The `.env` file contains real Supabase URL and anon key. Although `.gitignore` excludes `.env`, if this repo is pushed with the file, the key is exposed. The anon key is public by design in Supabase, BUT combined with RLS misconfigurations it grants full access.
- **Impact**: Full database read/write if RLS is misconfigured
- **AI Can Fix**: No
- **Human Required**: Yes — rotate the Supabase anon key if it was ever committed to git
- **Recommended Solution**: Verify git history never contained `.env`. Use `git log --all --full-history -- .env` to check.

### CRIT-02: RLS Policy Uses Deprecated `auth.role()`
- **File**: `supabase/schema.sql` (lines 68-81)
- **Severity**: CRITICAL
- **Description**: Policies use `auth.role() = 'authenticated'` which is deprecated in newer Supabase versions. Should use `auth.uid() IS NOT NULL` instead.
- **Impact**: RLS may silently fail, granting anonymous users full database access
- **AI Can Fix**: Yes
- **Human Required**: No
- **Recommended Solution**: Replace with `USING (auth.uid() IS NOT NULL)` / `WITH CHECK (auth.uid() IS NOT NULL)`
- **Files Affected**: `supabase/schema.sql`

### CRIT-03: No CSRF Protection on Supabase Direct Access
- **Severity**: HIGH
- **Description**: The frontend calls Supabase REST API directly with the anon key. Supabase's anon key is exposed in the browser network tab. While Supabase handles auth via JWT, there's no CSRF token mechanism.
- **Impact**: Limited — Supabase JWT auth mitigates most CSRF risk. RLS is the real guard.
- **AI Can Fix**: No
- **Human Required**: Partially — ensure RLS is properly configured

## High Issues

### HIGH-01: No Server-Side Input Validation
- **Description**: All validation is client-side only (`utils/validation.ts`). A user can bypass the frontend and send raw requests to Supabase via the anon key.
- **Impact**: Malicious users can insert books with negative quantities, empty titles, or invalid data
- **AI Can Fix**: Partially — add Supabase database constraints
- **Human Required**: Yes — add CHECK constraints and database-level validation
- **Recommended Solution**: Add CHECK constraints on Supabase tables (e.g., `CHECK (quantity >= 0)`, `CHECK (title != '')`)

### HIGH-02: No Rate Limiting on Supabase API
- **Description**: The app has no rate limiting beyond Supabase's built-in limits. A script could spam insert/delete operations.
- **Impact**: Database bloat, potential denial of service
- **AI Can Fix**: No
- **Human Required**: Yes — configure Supabase rate limiting or add a proxy

### HIGH-03: Client-Side Auth Bypass
- **Description**: The `isAuthenticated` state is client-side only. An attacker can set `bims_auth` in localStorage or call `setIsAuthenticated` via React DevTools.
- **Impact**: Bypasses UI guards for add/edit/delete/issue/return
- **Mitigation**: Supabase RLS is the real guard — authenticated users can only write if they have a valid JWT
- **AI Can Fix**: No — this is architectural
- **Human Required**: Yes — RLS must be properly configured

### HIGH-04: Error Messages Leak Supabase Errors
- **Description**: `db.ts` throws raw Supabase errors. Some may contain table names, column names, or RLS policy details.
- **Impact**: Information disclosure
- **AI Can Fix**: Yes
- **Human Required**: No
- **Recommended Solution**: Catch and sanitize errors before re-throwing

## Medium Issues

### MED-01: CSP Allows `unsafe-inline` and `unsafe-eval`
- **File**: `nginx.conf` (line 16)
- **Description**: CSP header allows `'unsafe-inline'` and `'unsafe-eval'` for scripts, weakening XSS protection
- **Impact**: XSS attacks can execute inline scripts
- **AI Can Fix**: Partially — remove `unsafe-eval` at minimum
- **Human Required**: No

### MED-02: HSTS Disabled
- **File**: `nginx.conf` (line 19)
- **Description**: HSTS header is commented out
- **Impact**: Users can be downgraded to HTTP
- **AI Can Fix**: Yes — uncomment after confirming HTTPS
- **Human Required**: Yes — must verify HTTPS is configured

### MED-03: No Content-Security-Policy for Sentry
- **Description**: If Sentry DSN is configured, CSP blocks its connection
- **Impact**: Sentry won't work with strict CSP
- **AI Can Fix**: Yes — add `https://*.ingest.sentry.io` to connect-src
- **Human Required**: No

### MED-04: `X-XSS-Protection` Header is Deprecated
- **File**: `nginx.conf` (line 11)
- **Description**: Modern browsers ignore this header; CSP is the correct mitigation
- **Impact**: Minimal — just dead config
- **AI Can Fix**: Yes
- **Human Required**: No

## Low Issues

### LOW-01: Toast System Uses `Date.now()` as ID
- **File**: `src/components/Toast.tsx` (line 23)
- **Description**: Toast IDs use `Date.now()`, which can collide with rapid clicks
- **Impact**: Duplicate toast keys, minor rendering glitch
- **AI Can Fix**: Yes — use `crypto.randomUUID()` or incrementing counter
- **Human Required**: No

### LOW-02: `generateId` Uses `Math.random()`
- **File**: `src/utils/storage.ts` (line 47)
- **Description**: IDs are not cryptographically random
- **Impact**: Minimal for this use case — IDs are not security-sensitive
- **AI Can Fix**: No
- **Human Required**: No

## Security Risk Assessment

| Category | Rating |
|----------|--------|
| Authentication | Medium — JWT-based via Supabase, but no role system |
| Authorization | Weak — single admin role, no fine-grained permissions |
| Data Protection | Medium — RLS provides basic protection if configured correctly |
| Input Validation | Weak — client-side only |
| XSS Prevention | Medium — HTML entities escaped, but CSP allows unsafe-inline |
| CSRF Protection | Low — relies on Supabase JWT |
| Secrets Management | Poor — `.env` with real credentials in working directory |
| Dependency Security | Unknown — no `npm audit` integrated in CI |

### Overall Security Score: 45/100

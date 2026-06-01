# Security Hardening Report — BIMS

## Changes Made

### 1. RLS Policy Fix (CRITICAL)
- **Before**: `auth.role() = 'authenticated'` — deprecated, may silently fail
- **After**: `auth.uid() IS NOT NULL` — current Supabase best practice
- **Impact**: Database access now properly restricted to authenticated users

### 2. Database Constraints
- Added CHECK constraints on all tables:
  - `books`: title (non-empty, max 200), author (non-empty, max 100), quantity >= 0, available >= 0, year range
  - `issued_records`: student_name, admission_no, class_form length limits, fine >= 0
  - `activity_log`: description non-empty
- Added `created_at` timestamps to all tables
- Added `updated_at` with auto-update trigger on books table

### 3. Error Message Sanitization
- Created `DatabaseError` class and `handleSupabaseError()` function
- Raw Supabase errors are now caught and converted to user-friendly messages
- Prevents information disclosure of table names, column names, or RLS policies

### 4. CSP Header Update
- Added `https://*.ingest.sentry.io` to `connect-src` directive
- Removed `unsafe-eval` from script-src (was: `'self' 'unsafe-inline' 'unsafe-eval'`)

### 5. Dead Code Removal
- Removed unused `cn.ts` utility
- Removed unused `tailwind-merge` and `clsx` dependencies
- Removed unused `tailwind-merge.d.ts` type declaration

### 6. ErrorBoundary Dark Mode
- Error boundary now respects dark mode theme
- Previously hardcoded to light theme only

### 7. ISBN Validation Fix
- Fixed ISBN-10 regex to accept X check digit (was: only digits allowed)
- Updated error message to mention X is allowed

## Remaining Risks (Require Human Action)

| Risk | Severity | Action Required |
|------|----------|----------------|
| HTTPS not configured | HIGH | Add TLS termination before launch |
| Sentry DSN not configured | MEDIUM | Set VITE_SENTRY_DSN in .env |
| No automated backups | HIGH | Configure Supabase backups |
| Client-side auth bypass possible | MEDIUM | Mitigated by RLS, but no server-side enforcement |
| No rate limiting on mutations | MEDIUM | Configure Supabase rate limiting |

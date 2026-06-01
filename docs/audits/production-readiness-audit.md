# Production Readiness Audit — BIMS

## Launch Blockers

### BLOCKER-01: Deprecated RLS Policy Syntax
- **Severity**: CRITICAL
- **Description**: `auth.role() = 'authenticated'` is deprecated. If Supabase has updated their PostgREST, RLS may silently fail.
- **Fix**: Run updated schema SQL with `auth.uid() IS NOT NULL`

### BLOCKER-02: `.env` Contains Real Credentials
- **Severity**: CRITICAL  
- **Description**: `.env` file has real Supabase URL and anon key. If this repo is pushed anywhere, keys are exposed.
- **Fix**: Verify git history is clean. Rotate keys if ever committed.

### BLOCKER-03: README is Outdated
- **Severity**: HIGH
- **Description**: README still says "All data saved to localStorage" and documents the old password-only auth. Supabase integration is not mentioned.
- **Fix**: Rewrite README to reflect current Supabase-based architecture

### BLOCKER-04: No Email Confirmation Handling
- **Severity**: HIGH
- **Description**: If Supabase email confirmation is enabled, users can sign up but cannot log in until they confirm via email. The app has no handling for this flow.
- **Fix**: Either disable email confirmation for testing, or add email confirmation handling in the UI

### BLOCKER-05: No HTTPS Configuration
- **Severity**: HIGH
- **Description**: Docker/nginx config serves on HTTP port 80. No TLS termination configured. Supabase connection over HTTPS is OK, but the app itself must be served over HTTPS.
- **Fix**: Add SSL/TLS termination (Let's Encrypt, Cloudflare, or reverse proxy)

## High-Risk Issues

| # | Issue | Impact |
|---|-------|--------|
| 1 | No server-side validation | Data integrity at risk |
| 2 | No error logging service | Production errors invisible |
| 3 | Sentry DSN not configured | Error tracking disabled |
| 4 | No database backup strategy | Data loss risk |
| 5 | No CI/CD deploy step | Manual deployment required |
| 6 | ErrorBoundary doesn't support dark mode | Visual glitch in dark mode |
| 7 | `cn()` utility imported but never used | Dead code |

## Compliance Concerns

| Concern | Status |
|---------|--------|
| GDPR (student data) | Student names and admission numbers stored — no data retention policy |
| Data portability | Export to CSV/JSON available |
| Right to deletion | "Clear All Data" exists but is nuclear (deletes everything) |
| Audit trail | Activity log provides basic audit trail |

## What Prevents Launch Today

1. **Deprecated RLS syntax** — must be fixed in Supabase
2. **No HTTPS on Docker deployment** — must add TLS
3. **Outdated README** — will confuse new developers
4. **No production error monitoring** — Sentry not configured
5. **No email confirmation handling** — users may get stuck after sign-up

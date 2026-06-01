# Launch Checklist — BIMS

## Pre-Launch (Must Complete)

### Security
- [ ] Verify `.env` was never committed to git (`git log --all --full-history -- .env`)
- [ ] Rotate Supabase anon key if it was ever exposed
- [ ] Update RLS policies from `auth.role()` to `auth.uid() IS NOT NULL`
- [ ] Add database CHECK constraints (quantity >= 0, available >= 0, etc.)
- [ ] Confirm HTTPS is configured for the deployment domain
- [ ] Set `VITE_ADMIN_PASSWORD` to a strong password
- [ ] Run `npm audit` and fix high/critical vulnerabilities
- [ ] Verify CSP headers allow Supabase connections

### Infrastructure
- [ ] Set up SSL/TLS certificate (Let's Encrypt or Cloudflare)
- [ ] Configure custom domain with DNS
- [ ] Set up Supabase project backups (dashboard > Database > Backups)
- [ ] Configure Supabase email settings (SMTP or disable confirmation)
- [ ] Set `VITE_SENTRY_DSN` to enable error tracking
- [ ] Verify nginx security headers in production

### Code Quality
- [ ] Run `npm run lint` — 0 errors
- [ ] Run `npm run format` — all files formatted
- [ ] Run `npm test` — all 27 tests pass
- [ ] Run `npm run build` — successful production build
- [ ] Test sign-up flow end-to-end
- [ ] Test login flow end-to-end
- [ ] Test book CRUD flow end-to-end
- [ ] Test issue + return flow end-to-end
- [ ] Test data export (CSV + JSON)
- [ ] Test data import/restore
- [ ] Test on mobile viewport (375px)
- [ ] Test dark mode toggle persistence
- [ ] Test with no Supabase connection (graceful error)

### Documentation
- [ ] Update README.md to reflect Supabase architecture
- [ ] Document environment variables in `.env.example`
- [ ] Add deployment instructions for Vercel / Docker
- [ ] Document Supabase setup steps

## Post-Launch (First Week)

- [ ] Monitor Sentry for errors
- [ ] Verify Supabase RLS is blocking unauthorized access
- [ ] Check database performance with real usage
- [ ] Set up automated Supabase backups
- [ ] Gather user feedback on UX
- [ ] Add database-level validation constraints

## Post-Launch (First Month)

- [ ] Implement server-side pagination
- [ ] Add React Query for data caching
- [ ] Add proper role-based access control
- [ ] Implement data retention policy
- [ ] Add comprehensive error logging
- [ ] Performance testing with 1000+ records

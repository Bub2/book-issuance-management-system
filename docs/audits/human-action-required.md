# Human Action Required — BIMS

## Task 1: Apply Updated Schema to Supabase

### Why Required
The RLS policies used deprecated `auth.role()` syntax. The database may be unprotected. A new schema with proper constraints and indexes must be applied.

### Exact Steps
1. Go to https://supabase.com/dashboard
2. Select your project
3. Go to **SQL Editor**
4. Open `supabase/schema.sql` from this repository
5. **Important**: If you have existing data, run this FIRST to drop old policies:
   ```sql
   DROP POLICY IF EXISTS "Authenticated users can manage books" ON books;
   DROP POLICY IF EXISTS "Authenticated users can manage issued_records" ON issued_records;
   DROP POLICY IF EXISTS "Authenticated users can manage activity_log" ON activity_log;
   ```
6. Then run the full `schema.sql`
7. Verify by going to **Authentication > Policies** and confirming policies use `auth.uid() IS NOT NULL`

### Required Credentials
- Supabase dashboard access (your account)

### Verification Method
1. Open Supabase SQL Editor
2. Run: `SELECT policyname, qual FROM pg_policies WHERE schemaname = 'public';`
3. Confirm all policies show `auth.uid() IS NOT NULL` in the `qual` column

### Priority
CRITICAL — Must be done before launch

---

## Task 2: Configure HTTPS

### Why Required
Student data (names, admission numbers) is transmitted in plaintext over HTTP. This violates data protection requirements and exposes users to MITM attacks.

### Exact Steps
**Option A: Vercel (Recommended)**
1. Push code to GitHub
2. Connect repository to Vercel
3. Vercel auto-configures HTTPS with Let's Encrypt
4. Set environment variables in Vercel dashboard

**Option B: Docker with nginx + Let's Encrypt**
1. Set up a server with Docker installed
2. Install Certbot: `apt install certbot`
3. Get certificate: `certbot certonly --standalone -d yourdomain.com`
4. Uncomment HSTS header in `nginx.conf`
5. Add SSL configuration to nginx:
   ```nginx
   listen 443 ssl;
   ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
   ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
   ```
6. Add HTTP to HTTPS redirect

**Option C: Cloudflare (Easiest)**
1. Add domain to Cloudflare
2. Enable "Full (Strict)" SSL mode
3. Enable "Always Use HTTPS"

### Required Credentials
- Domain name
- Server access (Option B) or Vercel/GitHub account (Option A)

### Verification Method
1. Visit the site in browser
2. Check for padlock icon in address bar
3. Visit http://yourdomain.com — should redirect to https://yourdomain.com

### Priority
HIGH — Must be done before launch

---

## Task 3: Configure Sentry Error Tracking

### Why Required
Without error tracking, production errors are invisible. Users may encounter bugs that go unreported.

### Exact Steps
1. Create account at https://sentry.io
2. Create a new project (React platform)
3. Copy the DSN URL
4. Add to `.env`: `VITE_SENTRY_DSN=https://your-dsn@sentry.io/project-id`
5. Add to Vercel/Docker environment variables
6. Deploy and verify errors appear in Sentry dashboard

### Required Credentials
- Sentry account

### Verification Method
1. Deploy with DSN configured
2. Trigger an error (e.g., open console and throw)
3. Check Sentry dashboard for the error

### Priority
HIGH — Should be done before launch

---

## Task 4: Configure Supabase Backups

### Why Required
Without backups, data loss is permanent. School library data (book records, issuance history) must be recoverable.

### Exact Steps
1. Go to Supabase dashboard > Your project
2. Go to **Database > Backups**
3. Enable **Point-in-Time Recovery** (paid plan) or verify **Daily Backups** are active
4. Test restore: create a backup, make a change, restore backup, verify data reverts

### Required Credentials
- Supabase dashboard access

### Verification Method
1. Create a manual backup
2. Add a test book
3. Restore the backup
4. Verify the test book is gone

### Priority
HIGH — Must be done before launch

---

## Task 5: Configure Email Settings

### Why Required
If Supabase email confirmation is enabled, new users cannot log in until they confirm via email. If SMTP is not configured, confirmation emails are never sent.

### Exact Steps
1. Go to Supabase dashboard > **Authentication > Providers > Email**
2. **Option A (Quick)**: Disable "Confirm email" — users can log in immediately
3. **Option B (Production)**: Configure SMTP:
   - Use SendGrid, Mailgun, or AWS SES
   - Enter SMTP credentials in Supabase dashboard
   - Test by signing up with a real email

### Required Credentials
- Supabase dashboard access
- SMTP service account (Option B)

### Verification Method
1. Sign up with a new email
2. If confirmation enabled: check email for confirmation link
3. If disabled: log in immediately after sign-up

### Priority
HIGH — Must be done before launch

---

## Task 6: Set Strong Admin Password

### Why Required
The `.env` file has `VITE_ADMIN_PASSWORD=Janet123@` which is a weak, known password.

### Exact Steps
1. Generate a strong password (16+ characters, mixed case, numbers, symbols)
2. Update `.env`: `VITE_ADMIN_PASSWORD=your_new_strong_password`
3. Update Vercel/Docker environment variables
4. Redeploy

### Required Credentials
- Repository access

### Verification Method
1. Try logging in with old password — should fail
2. Try logging in with new password — should succeed

### Priority
HIGH — Must be done before launch

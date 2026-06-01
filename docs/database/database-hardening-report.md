# Database Hardening Report — BIMS

## Changes Made

### Schema Improvements

#### books table
- Added `CHECK (char_length(trim(title)) > 0 AND char_length(title) <= 200)` on title
- Added `CHECK (char_length(trim(author)) > 0 AND char_length(author) <= 100)` on author
- Added `CHECK (quantity >= 0)` on quantity
- Added `CHECK (available >= 0)` on available
- Added `CHECK (year >= 1000 AND year <= 2200)` on year
- Added `created_at TIMESTAMPTZ DEFAULT now()`
- Added `updated_at TIMESTAMPTZ DEFAULT now()`
- Added auto-update trigger for `updated_at`

#### issued_records table
- Added `CHECK` constraints on student_name, admission_no, class_form, book_title lengths
- Added `CHECK (fine >= 0)` on fine
- Added `created_at TIMESTAMPTZ DEFAULT now()`

#### activity_log table
- Added `CHECK (char_length(description) > 0)` on description
- Added `created_at TIMESTAMPTZ DEFAULT now()`

### New Indexes

| Table | Index | Purpose |
|-------|-------|---------|
| issued_records | `idx_issued_records_book_id` | FK lookup performance |
| issued_records | `idx_issued_records_issue_date` | Date sorting |
| issued_records | `idx_issued_records_status_due` | Overdue query (partial) |
| books | `idx_books_title` | Title search |
| books | `idx_books_isbn` | ISBN lookup (partial, non-empty) |
| activity_log | `idx_activity_log_type` | Type filtering |

### Seed Data
- Changed from `ON CONFLICT (id) DO NOTHING` to `WHERE NOT EXISTS` pattern
- Prevents duplicate seed data on re-runs more reliably

## Remaining Issues

| Issue | Severity | Action |
|-------|----------|--------|
| No migration system | Medium | Adopt Supabase migrations |
| Dates stored as TEXT | Low | Convert to DATE type (breaking change) |
| No soft delete | Low | Add `deleted_at` column if needed |
| No multi-tenancy | Low | Not needed for current scope |

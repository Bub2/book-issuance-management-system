# Database Audit — BIMS

## Schema Overview

### Tables

| Table | Columns | PK | FKs | Indexes |
|-------|---------|-----|-----|---------|
| `books` | id (TEXT), title, author, isbn, quantity, available, category, year | id | None | category |
| `issued_records` | id (TEXT), student_name, admission_no, class_form, book_id, book_title, issue_date, due_date, return_date, status, fine | id | book_id → books.id | status, admission_no |
| `activity_log` | id (TEXT), type, description, timestamp, student_name, book_title | id | None | timestamp DESC |

## Schema Quality

### Strengths
- Proper foreign key from `issued_records.book_id` to `books.id` with `ON DELETE CASCADE`
- CHECK constraints on `status` column (`active`, `returned`, `overdue`)
- CHECK constraints on `type` column in activity_log
- Indexes on frequently queried columns (status, admission_no, category, timestamp)
- UUID extension enabled

### Weaknesses

#### Missing CHECK Constraints
- `books.quantity` — no `CHECK (quantity >= 0)`
- `books.available` — no `CHECK (available >= 0 AND available <= quantity)`
- `books.year` — no range validation at DB level
- `books.title` — no `CHECK (title != '')` 
- `issued_records.fine` — no `CHECK (fine >= 0)`

#### Missing Indexes
- `books.title` — searched frequently, no index
- `books.isbn` — searched, no index
- `issued_records.book_id` — FK but no explicit index (PostgreSQL may auto-create)
- `issued_records.issue_date` — used for sorting, no index
- `activity_log.type` — could benefit from index for filtering

#### Missing Constraints
- No `UNIQUE` constraint on `books.isbn` (duplicate ISBNs possible)
- No `NOT NULL` on `activity_log.timestamp` (defined but not enforced)
- No `DEFAULT` for `activity_log.timestamp`

#### Data Type Concerns
- `id` columns are TEXT — should be UUID or generated automatically
- Dates stored as TEXT (`issue_date`, `due_date`, `return_date`) — prevents date arithmetic at DB level
- `fine` is INTEGER — fine amounts are always whole numbers (OK for KES)

## Migration Readiness
- **No migration system** — schema is applied via raw SQL
- No versioning for schema changes
- No rollback capability
- Seed data uses `ON CONFLICT DO NOTHING` — safe for re-runs

### Recommendations
1. Add Supabase migrations (`supabase/migrations/`) for version-controlled schema changes
2. Add database-level CHECK constraints for data integrity
3. Change date columns from TEXT to DATE type
4. Add UUID generation for primary keys (`gen_random_uuid()`)
5. Add composite index on `(status, due_date)` for overdue queries
6. Add full-text search index on `books.title` and `books.author`
7. Consider adding `created_at` / `updated_at` timestamps to all tables

## Data Integrity Score: 55/100

# API Audit — BIMS (Supabase Direct Access)

## Architecture

BIMS has no custom API server. The frontend calls Supabase directly via `@supabase/supabase-js`. All database operations go through `src/lib/db.ts`.

## Endpoint Analysis

All operations use Supabase's PostgREST API via the JS client.

### Books Operations

| Operation | Method | Table | Auth Required | RLS Protected | Validation |
|-----------|--------|-------|---------------|---------------|------------|
| fetchBooks | SELECT | books | Yes | Yes | None (read) |
| insertBook | INSERT | books | Yes | Yes | Client-side + DB CHECK |
| updateBook | UPDATE | books | Yes | Yes | Client-side + DB CHECK |
| deleteBook | DELETE | books | Yes | Yes | FK cascade |

### Issued Records Operations

| Operation | Method | Table | Auth Required | RLS Protected | Validation |
|-----------|--------|-------|---------------|---------------|------------|
| fetchIssuedRecords | SELECT | issued_records | Yes | Yes | None (read) |
| insertIssuedRecord | INSERT | issued_records | Yes | Yes | Client-side + DB CHECK + FK |
| updateIssuedRecord | UPDATE | issued_records | Yes | Yes | Client-side + DB CHECK |

### Activity Log Operations

| Operation | Method | Table | Auth Required | RLS Protected | Validation |
|-----------|--------|-------|---------------|---------------|------------|
| fetchActivityLog | SELECT | activity_log | Yes | Yes | None (read) |
| insertActivityEntry | INSERT | activity_log | Yes | Yes | Client-side + DB CHECK |

### Bulk Operations

| Operation | Method | Table | Auth Required | RLS Protected |
|-----------|--------|-------|---------------|---------------|
| deleteAllBooks | DELETE | books | Yes | Yes |
| deleteAllIssuedRecords | DELETE | issued_records | Yes | Yes |
| deleteAllActivityLog | DELETE | activity_log | Yes | Yes |
| isDatabaseEmpty | SELECT (COUNT) | books | Yes | Yes |

## Security Assessment

### Strengths
- All operations require Supabase JWT authentication
- RLS policies enforce row-level access control
- Database CHECK constraints provide server-side validation
- Foreign key cascades maintain referential integrity

### Weaknesses
- No server-side business logic (borrow limit check is client-side only)
- No transaction support for multi-table operations (issue book = 3 separate writes)
- No optimistic locking (concurrent edits can overwrite)
- Error messages from Supabase could leak schema information (mitigated by error sanitization)

### Recommendations
1. Add Supabase Edge Functions for complex business logic (issue/return transactions)
2. Add optimistic locking with `updated_at` column
3. Add Supabase database webhooks for audit logging

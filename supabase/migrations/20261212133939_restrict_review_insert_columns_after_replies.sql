/*
# Restrict review insert columns after reply columns were added

1. Modified Tables
- `reviews` — privilege cleanup only, no schema changes.

2. Security Changes
- Migration 4 (replies) widened SELECT to include reply and replied_at, which also restored table-wide INSERT ("all columns") for anon and authenticated. That let a caller forge id, user_id, is_approved, author_hash, created_at, reply, and replied_at on a new review.
- Re-revoked INSERT on those columns; only name, rating, feedback, and photo_path remain client-writable. user_id keeps its auth.uid() default and replies flow through reply_to_review().

3. Important Notes
- Rebuild-safe; replays after migration 4's grants.
*/

REVOKE INSERT (id, user_id, is_approved, author_hash, created_at, reply, replied_at) ON reviews FROM anon, authenticated;

/*
# Tighten review table grants

1. Modified Tables
- `reviews` — privilege cleanup only, no schema changes.

2. Security Changes
- The initial migration granted table-wide UPDATE/DELETE to anon and authenticated. Although no RLS policy allows those verbs, the grants should never exceed what the app uses.
- Revoked UPDATE and DELETE entirely from anon and authenticated; moderation now flows exclusively through the moderate_review() and delete_review() SECURITY DEFINER functions.
- Narrowed the INSERT column grant to exactly: name, rating, feedback, photo_path. The columns user_id (session-derived), author_hash, id, and created_at can no longer be set by a client.

3. Important Notes
- Rebuild-safe: this revocation replays cleanly on a fresh database after migration 2's grants.
*/

REVOKE UPDATE, DELETE ON reviews FROM anon, authenticated;
REVOKE INSERT (id, user_id, is_approved, author_hash, created_at) ON reviews FROM anon, authenticated;

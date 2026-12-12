/*
# Review replies, and fix admin-check permission for guests

1. Modified Tables
- `reviews`
  - `reply` (text, nullable) — the owner's public response to a review, 2 to 1000 characters.
  - `replied_at` (timestamp, nullable) — when the reply was last set.
  - New check constraint capping reply length.

2. New Functions
- `reply_to_review(p_review_id, p_reply)` — SECURITY DEFINER; only the admin can post or update a reply. Passing NULL clears the reply. Validates reply length server-side.

3. Security Changes
- BUG FIX: the reviews SELECT policy calls is_current_user_admin(), but that function was not executable by the anon role, so every guest visit to the reviews page failed with "permission denied for function is_current_user_admin". Granted EXECUTE to anon and authenticated. The function is safe for anyone to call: it merely compares the caller's own server-issued JWT email against the owner address and returns a boolean, revealing nothing.
- SELECT grants widened to include the new reply and replied_at columns so visitors can read responses.
- Only the admin can write replies, and only through the reply_to_review function (client writes to the reply column are not granted).

4. Important Notes
- Replies appear publicly under their review on the reviews page.
*/

ALTER TABLE reviews ADD COLUMN IF NOT EXISTS reply text;
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS replied_at timestamptz;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'reviews_reply_length') THEN
    ALTER TABLE reviews ADD CONSTRAINT reviews_reply_length CHECK (reply IS NULL OR char_length(reply) BETWEEN 2 AND 1000);
  END IF;
END $$;

-- FIX: guests hit this function through the SELECT policy; without EXECUTE every
-- anon read of reviews failed.
GRANT EXECUTE ON FUNCTION is_current_user_admin() TO anon, authenticated;

CREATE OR REPLACE FUNCTION reply_to_review(p_review_id uuid, p_reply text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT is_current_user_admin() THEN
    RAISE EXCEPTION 'not_authorized' USING ERRCODE = '42501';
  END IF;
  IF p_reply IS NOT NULL AND (char_length(p_reply) < 2 OR char_length(p_reply) > 1000) THEN
    RAISE EXCEPTION 'invalid_reply' USING ERRCODE = '42501';
  END IF;
  UPDATE reviews
  SET reply = p_reply, replied_at = CASE WHEN p_reply IS NULL THEN NULL ELSE now() END
  WHERE id = p_review_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'review_not_found' USING ERRCODE = '42501';
  END IF;
END;
$$;

REVOKE EXECUTE ON FUNCTION reply_to_review(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION reply_to_review(uuid, text) TO authenticated;

GRANT SELECT (id, name, rating, feedback, photo_path, reply, replied_at, user_id, is_approved, created_at) ON reviews TO anon, authenticated;

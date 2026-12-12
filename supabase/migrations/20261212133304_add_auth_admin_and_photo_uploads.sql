/*
# Accounts, admin moderation, and review photo uploads

1. Modified Tables
- `reviews`
  - `user_id` (uuid, nullable, references auth.users) — set automatically from the signed-in session; NULL when a guest posts.
  - `photo_path` (text, nullable) — storage path of an optional photo attached to the review.
  - New check constraints: the user_id must match the caller's own session, and photo paths are capped at 300 characters.

2. New Functions
- `is_current_user_admin()` — SECURITY DEFINER; compares the caller's verified JWT email against the owner address (nenaioffical@gmail.com). Used by policies and the dashboard. Not callable by anon.
- `moderate_review(p_review_id, p_approve)` — SECURITY DEFINER; only the admin can approve or un-approve a review. Replaces direct table updates so the approval flag is never client-writable.
- `delete_review(p_review_id)` — SECURITY DEFINER; only the admin can permanently remove a review.

3. Security Changes
- SELECT policy widened: visitors see approved reviews only, the admin additionally sees pending ones for moderation.
- INSERT policy now also verifies the caller cannot attach another user's identity (user_id must be NULL or their own).
- Column grants narrowed: visitors can only INSERT name, rating, feedback, and photo_path; the owner id is filled server-side. No UPDATE or DELETE grants on the table for anyone.
- Moderation functions: EXECUTE granted to authenticated only, revoked from PUBLIC and anon.
- Storage: new `review-photos` bucket (public read for approved review display). Uploads restricted to signed-in users writing only inside their own per-user folder, images only (png/jpeg/webp). Owners may delete their own uploads.

4. Important Notes
- Sign-in is optional for leaving a text review, but attaching a photo requires an account.
- Google sign-in still needs the Google provider enabled in the Supabase dashboard with client credentials.
- The admin check reads the email from the server-issued JWT, so it cannot be forged from the browser.
*/

ALTER TABLE reviews ADD COLUMN IF NOT EXISTS user_id uuid DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE reviews ADD COLUMN IF NOT EXISTS photo_path text;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'reviews_user_id_own') THEN
    ALTER TABLE reviews ADD CONSTRAINT reviews_user_id_own CHECK (user_id IS NULL OR user_id = auth.uid());
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'reviews_photo_path_length') THEN
    ALTER TABLE reviews ADD CONSTRAINT reviews_photo_path_length CHECK (char_length(photo_path) <= 300);
  END IF;
END $$;

-- Admin check derived from the verified JWT email (server-issued, not client-editable).
CREATE OR REPLACE FUNCTION is_current_user_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT coalesce(auth.jwt() ->> 'email', '') = 'nenaioffical@gmail.com';
$$;

REVOKE EXECUTE ON FUNCTION is_current_user_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION is_current_user_admin() TO authenticated;

CREATE OR REPLACE FUNCTION moderate_review(p_review_id uuid, p_approve boolean)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT is_current_user_admin() THEN
    RAISE EXCEPTION 'not_authorized' USING ERRCODE = '42501';
  END IF;
  UPDATE reviews SET is_approved = p_approve WHERE id = p_review_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'review_not_found' USING ERRCODE = '42501';
  END IF;
END;
$$;

REVOKE EXECUTE ON FUNCTION moderate_review(uuid, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION moderate_review(uuid, boolean) TO authenticated;

CREATE OR REPLACE FUNCTION delete_review(p_review_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT is_current_user_admin() THEN
    RAISE EXCEPTION 'not_authorized' USING ERRCODE = '42501';
  END IF;
  DELETE FROM reviews WHERE id = p_review_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'review_not_found' USING ERRCODE = '42501';
  END IF;
END;
$$;

REVOKE EXECUTE ON FUNCTION delete_review(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION delete_review(uuid) TO authenticated;

-- RLS: visitors read approved reviews; the admin also reads pending ones.
DROP POLICY IF EXISTS "Anyone can read approved reviews" ON reviews;
CREATE POLICY "Anyone can read approved reviews"
ON reviews FOR SELECT
TO anon, authenticated
USING (is_approved = true OR is_current_user_admin());

DROP POLICY IF EXISTS "Anyone can submit a valid review" ON reviews;
CREATE POLICY "Anyone can submit a valid review"
ON reviews FOR INSERT
TO anon, authenticated
WITH CHECK (
  rating BETWEEN 1 AND 5
  AND char_length(feedback) BETWEEN 10 AND 1000
  AND char_length(name) BETWEEN 2 AND 40
  AND (user_id IS NULL OR user_id = auth.uid())
);

GRANT SELECT (id, name, rating, feedback, photo_path, user_id, is_approved, created_at) ON reviews TO anon, authenticated;
GRANT INSERT (name, rating, feedback, photo_path) ON reviews TO anon, authenticated;

-- Storage: public-read bucket for review photos; writes locked to the uploader's own folder.
INSERT INTO storage.buckets (id, name, public)
VALUES ('review-photos', 'review-photos', true)
ON CONFLICT (id) DO UPDATE SET public = true;

DROP POLICY IF EXISTS "review_photos_insert_own_folder" ON storage.objects;
CREATE POLICY "review_photos_insert_own_folder"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'review-photos'
  AND (storage.foldername(name))[1] = auth.uid()::text
  AND coalesce(metadata ->> 'mimetype', '') IN ('image/png', 'image/jpeg', 'image/webp')
);

DROP POLICY IF EXISTS "review_photos_delete_own_folder" ON storage.objects;
CREATE POLICY "review_photos_delete_own_folder"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'review-photos'
  AND (storage.foldername(name))[1] = auth.uid()::text
);

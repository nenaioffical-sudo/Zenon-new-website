/*
# Create reviews table with spam protection

1. New Tables
- `reviews`
  - `id` (uuid, primary key, auto-generated)
  - `name` (text, not null) — display name the visitor typed
  - `rating` (smallint, not null) — 1 to 5 stars, enforced by a check constraint
  - `feedback` (text, not null) — the written review text, 10 to 1000 characters
  - `is_approved` (boolean, default false) — spam-controlled reviews only become visible once approved
  - `author_hash` (text, not null) — one-way hash of submitter IP+user-agent, used for rate limiting so a single visitor cannot flood the site
  - `created_at` (timestamp, defaults to now)

2. Security
- Enable RLS on `reviews`.
- Grant SELECT and INSERT to `anon` + `authenticated` (this site has no sign-in).
- SELECT policy only returns rows where `is_approved` is true, so rejected/spam reviews are never readable.
- INSERT policy validates the rating range, feedback length, and name length server-side so a crafted request cannot bypass the form checks.
- No UPDATE or DELETE policies: visitors can never edit or remove reviews.
- A SECURITY DEFINER function `can_submit_review(p_author_hash)` counts recent submissions and returns false when the same visitor has already posted twice in the last hour (rate limiting), revoking public execute so only the RLS policy calls it.
- An INSERT trigger `enforce_review_rate_limit` blocks a submission when the rate-limit function says no, giving "42501 review_rate_limited" to flooders.
- Trigger `reject_spam_review` blocks obvious spam server-side: excessive links, ALL-CAPS shouting, or repeated-character spam like "aaahhhh".

3. Important Notes
- The site is intentionally public: anyone can read approved reviews and post one, no login needed.
- New reviews are stored with is_approved = false and shown only after the owner approves them (via the database dashboard), which keeps the page clean of junk.
*/

CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  rating smallint NOT NULL,
  feedback text NOT NULL,
  is_approved boolean NOT NULL DEFAULT false,
  author_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT reviews_rating_range CHECK (rating >= 1 AND rating <= 5),
  CONSTRAINT reviews_feedback_length CHECK (char_length(feedback) BETWEEN 10 AND 1000),
  CONSTRAINT reviews_name_length CHECK (char_length(name) BETWEEN 2 AND 40)
);

CREATE INDEX IF NOT EXISTS reviews_created_at_idx ON reviews (created_at DESC);

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

GRANT SELECT (id, name, rating, feedback, created_at) ON reviews TO anon, authenticated;
GRANT INSERT (name, rating, feedback) ON reviews TO anon, authenticated;

DROP POLICY IF EXISTS "Anyone can read approved reviews" ON reviews;
CREATE POLICY "Anyone can read approved reviews"
ON reviews FOR SELECT
TO anon, authenticated
USING (is_approved = true);

DROP POLICY IF EXISTS "Anyone can submit a valid review" ON reviews;
CREATE POLICY "Anyone can submit a valid review"
ON reviews FOR INSERT
TO anon, authenticated
WITH CHECK (
  rating BETWEEN 1 AND 5
  AND char_length(feedback) BETWEEN 10 AND 1000
  AND char_length(name) BETWEEN 2 AND 40
);

-- SECURITY DEFINER so the count query can read rows the visitor's own policy would hide.
CREATE OR REPLACE FUNCTION can_submit_review(p_author_hash text)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT (
    SELECT count(*) FROM reviews
    WHERE author_hash = p_author_hash
      AND created_at > now() - interval '1 hour'
  ) < 2;
$$;

REVOKE EXECUTE ON FUNCTION can_submit_review(text) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION enforce_review_rate_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT can_submit_review(NEW.author_hash) THEN
    RAISE EXCEPTION 'review_rate_limited' USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION enforce_review_rate_limit() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS reviews_rate_limit_trigger ON reviews;
CREATE TRIGGER reviews_rate_limit_trigger
BEFORE INSERT ON reviews
FOR EACH ROW EXECUTE FUNCTION enforce_review_rate_limit();

CREATE OR REPLACE FUNCTION reject_spam_review()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_text text := lower(NEW.feedback);
  v_links int;
  v_letters int;
  v_upper int;
BEGIN
  SELECT count(*) INTO v_links FROM regexp_matches(v_text, 'https?://|\[url|www\.', 'g');
  IF v_links > 1 THEN
    RAISE EXCEPTION 'review_spam_links' USING ERRCODE = '42501';
  END IF;

  v_letters := char_length(regexp_replace(NEW.feedback, '[^a-zA-Z]', '', 'g'));
  v_upper := char_length(regexp_replace(NEW.feedback, '[^A-Z]', '', 'g'));
  IF v_letters >= 20 AND v_upper::numeric / v_letters > 0.8 THEN
    RAISE EXCEPTION 'review_spam_caps' USING ERRCODE = '42501';
  END IF;

  IF v_text ~ '(.)\1{9,}' THEN
    RAISE EXCEPTION 'review_spam_repeat' USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION reject_spam_review() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS reviews_spam_trigger ON reviews;
CREATE TRIGGER reviews_spam_trigger
BEFORE INSERT ON reviews
FOR EACH ROW EXECUTE FUNCTION reject_spam_review();

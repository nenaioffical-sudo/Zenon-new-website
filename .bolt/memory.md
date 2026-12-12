# Project memory

## Product intent & audience

- Vite + React website with a visitor-facing **Reviews** system: 1–5 star rating plus free-text feedback (name + message).
- Audience: site visitors leaving feedback; owner moderates content.

## Brand personality & voice

- Dark theme with gold accents; friendly, welcoming tone ("Good", "Excellent" star labels; glowing interactive stars).

## Visual design & UX direction

- Reviews page follows the site's dark/gold aesthetic; star picker uses glowing hover/selected states.
- Page sections: star input, feedback form, approved reviews list with an average score out of 5.
- Reviews link added to both top navigation and footer.
- Keep per-page backdrop styling intact when adding new pages (past imports caused conflicts).

## Decisions, constraints & rationale

- Backend: **Supabase**; connection keys stored in environment setup (no secrets in code/memory).
- `reviews` table stores star rating, name, feedback, `is_approved` flag; visitors cannot edit or delete reviews; only approved reviews render.
- Spam protection is layered:
  - Rate limit: max 2 reviews per visitor per hour.
  - Content rejection: excessive links, ALL-CAPS shouting, repeated-character spam.
  - Rules enforced in the database (security definer-style checks), not just client-side, so crafted API requests can't bypass them.
- New reviews default to unapproved (manual moderation via Supabase dashboard `is_approved` toggle).
- Two sample reviews seeded so the page isn't empty.
- Fixed a package version conflict that had broken dependency installation.

## Open questions & assumptions

- Moderation is currently manual via Supabase dashboard; an in-app admin approval flow is a possible future addition.
- No notification mechanism when new reviews await approval.
- Exact review-display ordering (e.g., newest first) not yet specified.
# Project memory

## Product intent & audience

- Vite + React website with a visitor-facing **Reviews** system: 1–5 star rating, free-text feedback (name + message), and photo attachments.
- **User accounts**: email/password sign-up + sign-in, plus Google OAuth. Signing in is optional to write a review, but required to attach a photo (incentive to register).
- Audience: site visitors leaving feedback; owner moderates via an in-app admin dashboard.

## Brand personality & voice

- Dark theme with gold accents; friendly, welcoming tone ("Good", "Excellent" star labels; glowing interactive stars).

## Visual design & UX direction

- Reviews page follows the site's dark/gold aesthetic; star picker uses glowing hover/selected states.
- Page sections: average rating widget (big average score out of 5, overall star display, animated per-star breakdown bars), star input, feedback form with optional photo upload (preview before send), approved reviews list showing photos.
- **Star filter**: per-star breakdown bars are clickable to filter reviews by rating; chips show counts per rating, with a "Showing X of Y" counter.
- **Sorting**: dropdown above the review list — Newest, Oldest, Highest rated, Lowest rated.
- **Replies**: admin replies appear publicly under reviews as a gold-accented "Response from Zenon" bubble; editable/removable from the dashboard.
- "Sign in" button in top navigation opens a sign-in modal (email/password or Google).
- Gold "Moderation" nav button appears only for the signed-in admin, linking to the admin dashboard page.
- Reviews link in both top navigation and footer; per-page backdrop styling must stay intact when adding new pages (past imports caused conflicts).

## Decisions, constraints & rationale

- Backend: **Supabase**; connection keys stored in environment setup (no secrets in code/memory).
- `reviews` table: star rating, name, feedback, photo, `is_approved`, `reply` column for admin responses; visitors cannot edit or delete reviews (enforced server-side via migration so rebuilds stay correct).
- Photo uploads: storage bucket with per-account folder write access; only real images accepted (PNG/JPG/WebP, ≤5 MB).
- Spam protection enforced in the database (security definer-style checks, not just client-side): rate limit of 2 reviews per visitor per hour; rejection of excessive links, ALL-CAPS shouting, repeated-character spam.
- New reviews default to unapproved; admin approves/un-approves/deletes/replies via the in-app **Moderation dashboard** (admin check runs against the verified sign-in session, not spoofable).
- Admin account designated by email: nenaiofficial@gmail.com (typo'd as nenaioffical@gmail.com in the request — confirm which is correct).
- Two sample reviews were seeded for demonstration; can be deleted from the moderation dashboard.
- Google sign-in requires the owner to enable the Google provider in Supabase (client ID + secret); email auth works independently.
- Permission lessons: an initial over-grant on reviews was tightened; later the admin check was briefly locked too tightly, breaking page loads for visitors (fixed — public read must remain open). Reply work briefly re-exposed forged hidden-field updates (e.g., self-approving); column-level update restrictions were re-locked. Verify RLS policies after each schema/policy change.

## Open questions & assumptions

- Admin email spelling unconfirmed (nenaioffical vs nenaiofficial@gmail.com).
- Google provider not yet enabled by owner; verify it works once configured.
- No notification mechanism when new reviews await approval.
- Reply display ordering with multiple replies not relevant (one reply per review) but edit UX beyond basic save is unverified.
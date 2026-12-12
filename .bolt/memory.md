# Project memory

## Product intent & audience

- Vite + React website with a visitor-facing **Reviews** system: 1–5 star rating, free-text feedback (name + message), photo attachments.
- **User accounts**: email/password sign-up + sign-in, plus Google OAuth. Signing in is optional to write a review, but required to attach a photo (incentive to register).
- Site also monetizes/promotes a Discord community: "Start 1-Day Free Trial" and "Join Discord" CTAs point to the owner's Discord invite link.
- Homepage now shows a **live Discord member count** (green "live" indicator), refreshing every 30 seconds via a server-side proxy to Discord's approximate member count — no hardcoded numbers.
- Audience: site visitors leaving feedback and joining the Discord; owner moderates via an in-app admin dashboard.

## Brand personality & voice

- Dark theme with gold accents; friendly, welcoming tone ("Good", "Excellent" star labels; glowing interactive stars).

## Visual design & UX direction

- Reviews page follows the site's dark/gold aesthetic; star picker uses glowing hover/selected states.
- Page sections: average rating widget (big average score, overall star display, animated per-star breakdown bars), star input, feedback form with optional photo upload (preview before send), approved reviews list showing photos.
- **Star filter**: clickable per-star breakdown bars filter reviews by rating; chips show counts per rating, with a "Showing X of Y" counter.
- **Sorting**: dropdown above the review list — Newest, Oldest, Highest rated, Lowest rated.
- **Replies**: admin replies appear publicly as a gold-accented "Response from Zenon" bubble; editable/removable from the dashboard.
- "Sign in" button in top navigation opens a sign-in modal (email/password or Google).
- Gold "Moderation" nav button visible only to the signed-in admin.
- Homepage member-count card uses a green live indicator to signal real-time data.
- **Discord share embed**: custom link-preview card with a mountain banner, Zenon branding, pricing button, and Discord buttons — canonical shared-link presentation; keep in sync when the invite changes.
- Reviews link in top navigation and footer; per-page backdrop styling must stay intact when adding new pages (past imports caused conflicts).

## Decisions, constraints & rationale

- Backend: **Supabase**; connection keys stored in environment setup (no secrets in code/memory).
- `reviews` table: star rating, name, feedback, photo, `is_approved`, `reply` column; visitors cannot edit/delete reviews (enforced server-side via migration).
- Photo uploads: storage bucket with per-account folder write access; only PNG/JPG/WebP ≤5 MB.
- Spam protection enforced in the database (security definer-style checks): rate limit of 2 reviews/visitor/hour; rejection of excessive links, ALL-CAPS, repeated-character spam.
- New reviews default to unapproved; admin approves/un-approves/deletes/replies via the **Moderation dashboard** (admin check against verified sign-in session).
- Admin account designated by email: nenaiofficial@gmail.com (possibly typo'd as nenaioffical@gmail.com — confirm).
- **Discord invite** (`https://discord.gg/r8VSquyRe2`) is the single source of truth for all trial/Discord buttons, pricing/support links, footer link, and share-embed buttons.
- Two sample reviews seeded for demo; deletable from the moderation dashboard.
- Google sign-in requires the owner to enable the Google provider in Supabase; email auth works independently.
- Permission lessons: an over-grant on reviews was tightened; the admin check was briefly too tight, breaking visitor page loads (public read must remain open). Forged hidden-field updates (self-approval) were once possible via reply work; column-level update restrictions were re-locked. **Verify RLS policies after every schema/policy change.**
- **Cloudflare Pages hosting**: recurring build/deploy issues resolved by (a) preserving the `_redirects` SPA file (the build was deleting it, breaking client-side routes), (b) explicit production build config, (c) dedicated `typecheck` script that **excludes the Deno-only server function directory** from the browser TypeScript check. Discord member count is served via a **server-side proxy function** (Deno) to avoid cross-origin/fragile browser requests to Discord's API.
- Live count refresh cadence: 30 seconds.

## Open questions & assumptions

- Admin email spelling unconfirmed (nenaioffical vs nenaiofficial@gmail.com).
- Google provider not yet enabled by owner; verify once configured.
- No notification mechanism for new reviews awaiting approval.
- Whether the 1-day free trial flow itself lives on the site or in Discord is unresolved — site buttons link out to Discord only.
- Cloudflare errors were never captured in-app; fixes were inferred from configuration. If hosting issues recur, capture the exact build/runtime error output.
- Discord proxy function deployment on Cloudflare assumed working; verify the count updates in production.
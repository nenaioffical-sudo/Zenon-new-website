# Project memory

## Product intent & audience

- Vite + React website with a visitor-facing **Reviews** system: 1–5 star rating, free-text feedback (name + message), photo attachments.
- **User accounts**: email/password sign-up + sign-in, plus Google OAuth. Signing in is optional to write a review, but required to attach a photo.
- Site monetizes/promotes a Discord community: "Start 1-Day Free Trial" and "Join Discord" CTAs point to the owner's Discord invite link.
- Homepage shows a **live Discord member count** (green "live" indicator, 30s refresh) via a server-side Deno proxy to Discord's approximate member count — no hardcoded numbers.
- Audience: visitors leaving feedback and joining the Discord; owner moderates via an in-app admin dashboard.

## Brand personality & voice

- Dark theme with gold accents; friendly, welcoming tone ("Good", "Excellent" star labels; glowing interactive stars).

## Visual design & UX direction

- Reviews page: average rating widget (big score, animated per-star breakdown bars), glowing star picker, feedback form with optional photo upload (preview before send), approved reviews list showing photos.
- **Star filter**: clickable breakdown bars filter reviews by rating; chips show counts per rating, plus a "Showing X of Y" counter.
- **Sorting**: Newest, Oldest, Highest rated, Lowest rated dropdown above the list.
- Admin replies display publicly as a gold-accented "Response from Zenon" bubble; editable/removable from the dashboard.
- "Sign in" top-nav button opens a modal (email/password or Google); gold "Moderation" nav button only for the signed-in admin.
- Homepage member-count card uses a green live indicator for real-time signal.
- **Discord share embed**: custom link-preview card with mountain banner, Zenon branding, pricing button, Discord buttons. The Cloudflare function now injects the **live member count** into the embed whenever Discord fetches the page; canonical shared-link presentation.
- Reviews links in nav and footer; per-page backdrop styling must stay intact when adding new pages (past imports caused conflicts).

## Decisions, constraints & rationale

- Backend: **Supabase**; keys only in environment setup (no secrets in code/memory).
- `reviews` table: rating, name, feedback, photo, `is_approved`, `reply`; visitors cannot edit/delete (server-side enforced).
- Photo uploads: storage bucket with per-account folder write access; PNG/JPG/WebP ≤5 MB.
- Spam protection in DB (security definer checks): 2 reviews/visitor/hour; rejection of excessive links, ALL-CAPS, repeated characters.
- New reviews default unapproved; admin approves/un-approves/deletes/replies via Moderation dashboard (admin check against verified session).
- Admin designated by email: nenaiofficial@gmail.com (possibly typo'd — confirm).
- **Discord invite** (`https://discord.gg/r8VSquyRe2`) is the single source of truth for all trial/Discord/pricing/support links and share-embed buttons.
- Two sample reviews seeded for demo; deletable via dashboard.
- Google sign-in requires owner to enable the Google provider in Supabase; email auth independent.
- RLS lessons: an over-grant was tightened; admin check briefly too tight broke public reads (public read must stay open). Forged hidden-field self-approval once possible via reply path; column-level update restrictions re-locked. **Verify RLS after every schema/policy change.**
- **Cloudflare Pages hosting**: build/deploy issues resolved by preserving the `_redirects` SPA file, explicit production build config, and a `typecheck` script that **excludes the Deno server function directory** from browser checks.
- **Share embed is dynamic**: the Cloudflare function derives the host from the request (old hardcoded fallback hostname removed) and injects the live member count into the Discord preview. Website polling (30s) unchanged.

## Open questions & assumptions

- Admin email spelling unconfirmed (nenaioffical vs nenaiofficial@gmail.com).
- Google provider not yet enabled by owner; verify once configured.
- No notification mechanism for new reviews awaiting approval.
- Whether the 1-day free trial flow lives on the site or in Discord is unresolved — site buttons link out only.
- **No production deployment registered yet**: user must supply the resulting site URL so the Discord embed can be verified against the real host.
- If hosting issues recur, capture exact build/runtime error output (past fixes were inferred from configuration).
- Verify in production: live count proxy works and the Discord preview shows the injected member line.
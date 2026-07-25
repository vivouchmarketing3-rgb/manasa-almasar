# منصة المسار — Foundation (Phase 1 rebuild)

Next.js 15 + TypeScript + Tailwind foundation for the multi-tenant LMS
(multi-school, multi-curriculum). Rebuilt to match the original frozen
blueprint after the previous phase files were lost.

## Structure
- `app/(admin)` — admin route group (shell only, real UI in Phase 4)
- `app/(student)` — student route group (shell only, real UI in Phase 4)
- `app/(auth)` — auth route group (shell only, real forms in Phase 3 rebuild)
- `styles/globals.css` — Tailwind base + accessibility floor (focus rings, reduced motion)
- `tailwind.config.ts` — design tokens extracted from the existing HTML
  platform (brand.navy/blue/purple/teal/amber/red) to preserve visual identity
- `lib/utils.ts` — `cn()` classname helper

## Run locally
```bash
npm install
cp .env.example .env.local   # fill in Supabase keys once Phase 2 DB exists
npm run dev
```

## Deploy (once you're ready)
1. Push this folder to a GitHub repo.
2. Create a free account at vercel.com, "Import Project" → pick the repo.
3. Add the env vars from `.env.example` in the Vercel project settings.
4. Deploy — you'll get a live URL immediately.
(Supabase project + DB come in Phase 2 — no live database wired yet.)

## Next
- Phase 2: DB schema (Supabase migrations, RLS policies, seed data)
- Phase 3: Auth (Supabase Auth, roles/permissions, guards)
- Phase 4: Admin Dashboard + Student Dashboard (the actual features)

## Verified before delivery
- `npx tsc --noEmit` — 0 errors
- `npx next build` — full production build succeeds end-to-end (tested with
  placeholder Supabase env vars; real keys required for actual deploy)
- Next.js pinned to 15.1.11 (patches CVE-2025-66478 and the Dec-11 RSC DoS/
  source-exposure follow-ups — do not downgrade below this on the 15.1.x line)
- Fixed a real routing bug during verification: `(admin)/dashboard` and
  `(student)/dashboard` both resolved to the same `/dashboard` path (route
  groups don't add to the URL). Admin routes now live under `/admin/*`.

## Phase 4 — Admin Dashboard + Student Dashboard (delivered)
- **Admin**: sidebar nav + role guard (/admin/*), overview stats (students/
  teachers/lessons/published), user management (list + activate/deactivate),
  content management (create lesson as draft, list + publish/unpublish).
- **Student**: gamification topbar (XP/coins/level/streak), subject picker
  grouped by grade, unit → lesson list with completion-gating (must finish
  a lesson to unlock the next), lesson block-renderer (story/info/badge/
  mcq/fill blocks — the same content_json shape as the original HTML
  platform), auto-scored completion that awards XP/coins once per lesson.
- Verified: `tsc --noEmit` clean, full `next build` succeeds (all 17 routes,
  including every new admin/student page).
- Not yet built (later slices, same architecture): compare/finderror/match/
  selectNumbers/grid block renderers, teacher/parent dashboards, AI
  assistant, shop/arcade gamification, notifications, subscriptions UI —
  all per the frozen blueprint's phase order.

## Phase 4b — remaining block types + gamification shop/badges (delivered)
- Lesson renderer now covers the full original block-type set: story/info/
  badge/mcq/fill/compare/finderror/match/selectNumbers/grid, all graded
  where applicable and scored the same way (once per lesson).
- New: `/shop` (spend coins on shop_items, prevents double-purchase and
  insufficient-balance spends server-side) and `/badges` (earned badges
  display), linked from the student topbar.
- Verified: `tsc --noEmit` clean, full `next build` succeeds (19 routes).

## Phase 5 — Teacher Dashboard (delivered)
- `/teacher/dashboard`: list of the teacher's own students (via
  `student_teacher`) with completed-lesson count and average score.
- `/teacher/assignments`: create an assignment, list assignments with
  submission counts.
- `/teacher/assignments/[id]`: view submissions per assignment, grade +
  leave feedback inline.
- Role home updated: teacher/teaching_assistant now land on
  `/teacher/dashboard` instead of the student `/dashboard`.
- Verified: `tsc --noEmit` clean, full `next build` succeeds (22 routes).
- Not yet built: Parent dashboard, AI assistant, notifications,
  subscriptions UI — same architecture, next slices.

## Phase 6 — Parent Dashboard (delivered)
- `/parent/dashboard`: list of the parent's own children (via
  `student_parent`).
- `/parent/children/[childId]`: per-child progress (level/XP/completed
  lessons/average score) and recent activity feed. App-level ownership
  check on top of RLS (confirms the requested child actually belongs to
  this parent before rendering).
- Role home updated: parent now lands on `/parent/dashboard`.
- Verified: `tsc --noEmit` clean, full `next build` succeeds (24 routes).
- Not yet built: AI assistant, notifications, subscriptions UI — same
  architecture, next slices. This closes out all core role dashboards
  (Admin/Student/Teacher/Parent) from the frozen blueprint.

## Phase 7 — In-app Notifications (delivered)
- Notification bell (🔔) in every role's header (Admin/Teacher/Parent
  header bar, Student topbar) — shows unread count, dropdown list, mark-
  one-read / mark-all-read.
- Wired to real events: completing a lesson notifies the student AND any
  linked parents; grading a submission notifies the student.
- `notify()` in lib/data/notification-queries.ts is the single entry point
  other features call — email/sms/push/whatsapp channels are already in
  the DB enum (Phase 2) for when a real provider is wired in; only
  `in_app` is implemented so far.
- Verified: `tsc --noEmit` clean, full `next build` succeeds (24 routes).
- Not yet built: AI assistant, subscriptions UI — same architecture, next
  slices.

## Phase 8 — AI Tutor Assistant (delivered)
- Floating chat widget (🤖) on every student page — asks questions about
  the lesson, gets answers from a real Claude API call (student-appropriate
  system prompt, scoped to the curriculum).
- Chat history persisted per-student in `ai_chat_history` (already in the
  Phase 2 schema) — loads on open, "مسح المحادثة" clears it.
- Requires `ANTHROPIC_API_KEY` in your environment to actually respond —
  without it the widget shows a clear Arabic error instead of failing
  silently. Get a key at https://console.anthropic.com.
- Verified: `tsc --noEmit` clean, full `next build` succeeds (24 routes —
  no new routes, this is a widget + server action, not a page). The actual
  Claude API call itself could not be exercised end-to-end in this sandbox
  (no real API key here) — the code path is the same one used successfully
  elsewhere in this project, just wired to a live model call this time.
- Not yet built: subscriptions UI — needs your real payment-provider keys
  (Stripe/Moyasar/Tap) to wire and test for real; same as this phase, I can
  build the full integration but the live call needs your credentials.

## Phase 9 — Subscriptions UI (delivered — final V1 slice)
- `/billing`: any signed-in user sees their current plan/status, can
  "subscribe" to monthly/yearly/family (creates a `trialing` subscription +
  a `pending` invoice row).
- `/admin/subscriptions`: super_admin/finance view of every subscription.
- **Payment is intentionally not wired to a real provider** — there's no
  live Stripe/Moyasar/Tap integration because that needs your account and
  keys. The hand-off point is documented in
  `lib/data/subscription-queries.ts` (`startCheckout`) and
  `features/subscriptions/actions.ts` (`markInvoicePaid`, the shape a
  provider's webhook should call). Swap the insert-only logic for a real
  checkout-session call, point the provider's webhook at a new route
  handler that calls `markInvoicePaid`, and this is live.
- Real bug caught + fixed during verification: `PlanCard.tsx` (client
  component) was importing plan-name constants from a file that also
  imports `lib/supabase/server` (a server-only module using
  `next/headers`) — this broke the production build. Split the constants
  into `lib/data/subscription-plans.ts` (no server imports) so client
  components can use them safely. Also fixed a real ESLint error
  (unescaped `"` in JSX text).
- Verified: `tsc --noEmit` clean, full `next build` succeeds (26 routes).

---

**This completes the full V1 scope from the frozen blueprint**: Admin,
Student, Teacher, and Parent dashboards; full block-type lesson renderer;
gamification (XP/coins/levels/streaks/shop/badges); in-app notifications;
an AI tutor; and a subscriptions/billing UI. Real Supabase + Anthropic +
payment-provider credentials are the only things needed to go from "builds
successfully" to "live in production."

## Phase 10 — Real multi-school support (delivered, beyond original V1 scope)
- `/admin/schools` (super_admin only): create schools/educational centers,
  activate/deactivate them.
- `/admin/users`: super_admin can reassign any user to a school (or none);
  school_admin only sees/manages their own school's users.
- `/admin/dashboard`: student/teacher counts now scope to the viewer's
  school for school_admin (content/lesson counts stay platform-wide on
  purpose — content is shared across schools via the curriculum model,
  only people belong to a school).
- Real gap caught + fixed: there was no RLS UPDATE policy on `profiles` for
  admins — only a self-update policy existed, so activate/deactivate and
  tenant-reassignment would have silently failed against a real database
  even though the app code looked correct. Added migration
  `0013_admin_write_policies.sql`.
- Verified: `tsc --noEmit` clean, full `next build` succeeds (27 routes).

Mobile app is a separate technology decision (React Native vs. a Capacitor
wrapper vs. a PWA) and needs its own scoping conversation before starting —
happy to go through the tradeoffs whenever you're ready.

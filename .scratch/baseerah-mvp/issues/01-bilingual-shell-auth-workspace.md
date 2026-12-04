# 01: Bilingual App Shell, Supabase Auth Workspace & Demo Login

**What to build:** Bootstrap the Baseerah web application styled after the `busmors-bolt` visual system (deep cosmic dark branding/navigation surfaces, lavender work canvas, electric purple primary actions, pill buttons, card/input radii, `AppShell`, `LanguageSwitcher`, `LoadingState`, `EmptyState`, and skeleton primitives). Deliver an end-to-end authentication and localization slice where HR users can sign up or log in with email and password, demo evaluators can click a one-click Demo Login button (backed by a seeded demo account), each logged-in HR user lands in an isolated **Workspace** listing their jobs, and toggling between Arabic (`ar`, RTL) and English (`en`, LTR) updates layout direction and interface text immediately.

**Blocked by:** None (can start immediately)

**Status:** done

- [x] Next.js (App Router, TypeScript) + Tailwind CSS + Drizzle ORM + Supabase (Auth, Postgres, Storage) + Playwright are configured and connect cleanly to the environment configuration (including Supabase pooler compatibility for Drizzle).
- [x] Visual theme, typography (`Inter` + Arabic sans-serif), RTL/LTR switching, and core shell components match the `busmors-bolt` interface system.
- [x] HR can sign up, sign in, and sign out via Supabase Auth, and a seeded one-click Demo Login signs directly into the demo **Workspace**.
- [x] Two distinct HR accounts cannot view each other's **Workspace** data.
- [x] A real Playwright E2E test verifies signup/login, one-click Demo Login, **Workspace** isolation, and Arabic RTL / English LTR switching against the live running app and Supabase.

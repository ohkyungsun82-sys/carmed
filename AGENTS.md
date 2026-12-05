# AGENTS.md

## Architecture
- Vite + React 19 SPA; do not introduce a full-stack framework.
- Supabase handles Auth, Postgres (with RLS), and Realtime. Configure provider credentials and environment variables outside the repository; never commit secrets.
- React Router lives in `src/main.tsx`; `/app` is protected by `useUser()` and waits for Supabase session restoration.
- Netlify serves the SPA through `netlify.toml`.

## Key files
- `src/lib/auth.ts` — Supabase Auth and user profile metadata.
- `src/lib/rooms.ts` — room, invite, and message queries.
- `supabase/schema.sql` — database schema, RLS policies, and room RPCs.
- `src/pages/AuthPage.tsx` — email and Kakao/Google sign-in.
- `src/pages/ChatApp.tsx` — empty room lobby, room creation/joining, and realtime chat.
- `src/styles.css` — shared application styles and CSS variables.

## Conventions
- UI copy is Korean.
- Keep account setup minimal; allow guest entry.
- Room membership and message access must remain enforced by database RLS.

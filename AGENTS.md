# AGENTS.md

**Continue from [PLAN.md](PLAN.md)** — milestone 1 (UI surface) is done; next is milestone 2 (Netlify Identity).

## Architecture
- Vite + React 19 SPA, no template. Started without a full-stack framework on purpose: realtime chat will need a **Netlify Server** (`netlify/server/index.ts`, WebSockets), and framework catch-all functions would swallow its traffic. Do not add TanStack Start/Next etc.
- Routing: `src/main.tsx` (react-router). `/app` is guarded by `Protected` using `useUser()`.
- `netlify.toml`: builds `dist`, SPA fallback `/* -> /index.html`. When the server is added, make sure `/api/*` reaches it (server path config) before the SPA fallback.

## Key files
- `src/data/fixtures.ts` — ALL stubbed data (servers, channels, members, messages). Replace with API calls in milestones 3–4.
- `src/lib/auth.ts` — stubbed auth (localStorage, `useSyncExternalStore`). Keep its exported API (`signUp`, `logIn`, `socialLogIn`, `guestLogIn`, `logOut`, `useUser`) when swapping to `@netlify/identity`.
- `src/pages/Landing.tsx`, `AuthPage.tsx` (login + signup via `mode` prop), `ChatApp.tsx` (whole chat shell; state is local and cloned from fixtures).
- `src/components/Brand.tsx` — logo, avatar.
- `src/styles.css` — single stylesheet, CSS variables in `:root` (dark charcoal + lime `--lime`). Display font: Black Han Sans; body: Pretendard.

## Conventions
- UI copy is Korean.
- Keep the "easy signup" principle: minimal fields, social first, guest entry always available.

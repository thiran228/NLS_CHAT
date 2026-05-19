# NLS Chat — Frontend

Next.js 14 frontend for the Neural Leap Solutions legal tech platform. Supports four role-scoped portals: **User**, **Provider**, **Firm Admin**, and **Admin**.

---

## Tech Stack

| Layer | Tool |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript 5 |
| Styling | Tailwind CSS 3 + inline styles |
| State | Zustand |
| Data fetching | SWR |
| Forms | React Hook Form + Zod |
| Auth tokens | jwt-decode |
| Backend | FastAPI at `http://18.117.109.58:8000` (proxied via `lib/gateway.ts`) |

---

## Getting Started

```bash
npm install
npm run dev        # http://localhost:3000
npm run build
npm run type-check # tsc --noEmit
npm run lint
```

---

## Project Structure

```
.
├── app/                        # Routing only — thin page wrappers
│   ├── page.tsx                # Root redirect (role-aware)
│   ├── layout.tsx              # Global layout + StoreHydration
│   ├── globals.css
│   │
│   ├── auth/                   # Shared auth pages (no role prefix)
│   │   ├── login/              # Generic login landing
│   │   ├── email-verify/       # Email OTP verification
│   │   └── partner/            # Partner application entry
│   │
│   ├── user/                   # User portal  → /user/*
│   │   ├── layout.tsx
│   │   ├── dashboard/
│   │   ├── workspace/
│   │   ├── intake/
│   │   ├── cases/[id]/
│   │   ├── chat/[conversationId]/
│   │   ├── legal-professionals/
│   │   ├── ai-settings/
│   │   ├── account/
│   │   └── login/
│   │
│   ├── admin/                  # Admin portal → /admin/*
│   ├── firm/                   # Firm portal  → /firm/*
│   ├── provider/               # Provider portal → /provider/*
│   │
│   └── api/                   # Next.js API routes (proxy to FastAPI)
│       ├── auth/
│       ├── agents/
│       ├── cases/
│       ├── conversations/
│       ├── firms/
│       ├── providers/
│       └── tokens/
│
├── modules/                    # Feature code, scoped by role
│   ├── auth/
│   │   ├── shared/             # BaseModal, AuthPrimitives, PasswordStrengthInput, etc.
│   │   ├── user/               # SignInModal, SignUpModal, UserAuthModal
│   │   ├── admin/              # AdminSignInModal, AdminAuthFlow
│   │   ├── firm/               # FirmSignInModal, FirmAuthFlow
│   │   └── provider/           # ProviderSignInModal, ProviderSignUpModal, ProviderAuthFlow
│   │
│   ├── user/
│   │   ├── shell/
│   │   │   ├── UserSidebar.tsx      # Primary sidebar (full-width, md+ breakpoint)
│   │   │   ├── UserRailSidebar.tsx  # Collapsible dark icon rail (used on case view)
│   │   │   └── CaseSidebar.tsx      # Case-detail panel sidebar
│   │   ├── account/
│   │   ├── cases/
│   │   └── chat/
│   │
│   ├── admin/shell/
│   ├── firm/shell/
│   └── provider/shell/
│
├── components/
│   ├── layout/
│   │   └── Topbar.tsx          # Top navigation bar with user dropdown
│   ├── ui/
│   │   ├── Button.tsx
│   │   ├── Badge.tsx
│   │   └── Modal.tsx
│   └── providers/
│       └── StoreHydration.tsx  # Hydrates Zustand stores + sets auth cookies for middleware
│
├── lib/
│   ├── gateway.ts              # Proxies requests to FastAPI backend
│   ├── api/
│   │   ├── client.ts           # Base fetch wrapper
│   │   ├── auth.ts
│   │   ├── cases.ts
│   │   ├── conversations.ts
│   │   ├── providers.ts
│   │   └── tokens.ts
│   ├── stores/
│   │   ├── authStore.ts        # Auth state, login/logout, role
│   │   ├── chatStore.ts
│   │   ├── sidebarStore.ts     # Sidebar expand/collapse state
│   │   └── tokenStore.ts       # Token balance
│   ├── hooks/
│   │   └── useAuthGuard.ts
│   └── utils/
│       ├── cn.ts               # clsx + tailwind-merge
│       ├── format.ts
│       └── validators.ts
│
├── types/
│   ├── index.ts                # Re-exports all domain types
│   ├── auth.ts
│   ├── api.ts                  # TokenBalance
│   ├── cases.ts
│   ├── conversations.ts
│   └── providers.ts
│
├── config/
│   └── routes.ts               # ROUTES constant map
├── constants/
│   └── index.ts                # ROUTES, COOKIE_NAMES, ROLE, etc.
│
├── middleware.ts               # Rate limiting + role-based page guard
├── tailwind.config.ts
└── tsconfig.json
```

---

## Portal URLs

| Portal | Base path | Login |
|---|---|---|
| User | `/user/*` | `/user/login` |
| Admin | `/admin/*` | `/admin/login` |
| Firm Admin | `/firm/*` | `/firm/login` |
| Provider | `/provider/*` | `/provider/login` |

Shared auth pages live under `/auth/` (login landing, email verification, partner signup).

---

## Auth Flow

1. On page load, `StoreHydration` reads `localStorage` and rehydrates `authStore`.
2. It writes short-lived cookies (`nls-access-token`, `nls-user-role`) so the middleware can read role on the edge.
3. `middleware.ts` enforces cross-portal access (e.g. a provider cannot visit `/admin/*`).
4. Client-side `useAuthGuard` handles per-page login gating after hydration.

Token refresh is handled automatically via `/api/auth/refresh` using the stored refresh token.

---

## Middleware

`middleware.ts` handles:
- **API rate limiting** — 120 req/min general, 10 req/min on auth routes (in-memory; swap to Redis for multi-instance)
- **Public page list** — defined in `PUBLIC_PAGE_ROUTES`; all user portal pages are public (login gate is client-side)
- **Role enforcement** — redirects authenticated users who visit a portal that doesn't match their role

---

## Sidebar Notes

`UserSidebar` is the primary sidebar for the user portal. It:
- Renders at `md` breakpoint and above (`hidden md:flex`)
- Injects a `<style>` tag to drive `margin-left` on `.md:ml-[220px]` content wrappers
- Supports drag-to-resize between 180–320px
- Falls back to a slide-in drawer on mobile

`UserRailSidebar` is a separate dark collapsible icon rail (collapses to 48px, expands to 160px on hover). It is used on the case detail view alongside `CaseSidebar`.

---

## Environment

No `.env` file is required for local development — the backend URL is set directly in `lib/gateway.ts`. For production, override via:

```
NEXT_PUBLIC_API_URL=https://api.yourhost.com
```

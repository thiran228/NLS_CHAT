# NLS Frontend — Full Codebase Reference

This document explains what every file and folder does, why it exists, and how the pieces connect. Use it as a map when you need to know where something lives or what to touch when adding a feature.

---

## Table of Contents

1. [How the App Boots](#1-how-the-app-boots)
2. [app/ — Routing Layer](#2-app--routing-layer)
3. [middleware.ts — Edge Guard](#3-middlewarets--edge-guard)
4. [lib/ — Shared Runtime Code](#4-lib--shared-runtime-code)
5. [modules/ — Feature UI](#5-modules--feature-ui)
6. [components/ — Shared UI Primitives](#6-components--shared-ui-primitives)
7. [types/ — TypeScript Types](#7-types--typescript-types)
8. [config/ and constants/](#8-config-and-constants)
9. [How Data Flows End-to-End](#9-how-data-flows-end-to-end)
10. [Auth Flow Step by Step](#10-auth-flow-step-by-step)
11. [Adding a New Feature — Checklist](#11-adding-a-new-feature--checklist)

---

## 1. How the App Boots

When a user opens the app, this is the exact sequence:

1. **`app/layout.tsx`** renders — this is the root shell. It wraps every page with `<StoreHydration />` and loads global CSS.
2. **`StoreHydration`** (a hidden component that renders nothing) runs `useEffect` immediately. It:
   - Calls `useAuthStore.persist.rehydrate()` to load saved auth from `localStorage`
   - Writes two browser cookies: `nls-access-token` and `nls-user-role`
   - Subscribes to the auth store so cookies stay in sync whenever auth state changes
3. **`app/page.tsx`** (the root `/` route) reads the auth store and redirects:
   - Not logged in → `/user/dashboard`
   - Logged in as user → `/user/dashboard`
   - Logged in as admin → `/admin/dashboard`
   - etc.
4. The target page renders, imports its feature component from `modules/`, and displays it.

The cookies written in step 2 are what `middleware.ts` reads on the server edge to enforce role-based routing on every subsequent page navigation.

---

## 2. app/ — Routing Layer

`app/` exists purely to satisfy Next.js's file-system router. **No business logic lives here.** Pages import from `modules/` and render them.

### Portal Structure

| Folder | URL prefix | Who uses it |
|---|---|---|
| `app/user/` | `/user/*` | End users seeking legal help |
| `app/admin/` | `/admin/*` | NLS internal admins |
| `app/firm/` | `/firm/*` | Law firm admins |
| `app/provider/` | `/provider/*` | Individual legal providers |
| `app/auth/` | `/auth/*` | Shared auth pages (no role) |

### Key Pages

**`app/page.tsx`**
The root `/` page. Reads auth state and immediately redirects to the correct portal. Users never actually see this page — it's just a router.

**`app/layout.tsx`**
Root layout that wraps every page. Mounts `<StoreHydration />` and sets the page `<title>`. Only runs once at app start.

**`app/user/layout.tsx`**
Layout wrapper for all `/user/*` pages. Anything placed here (fonts, providers, etc.) applies to the entire user portal.

**`app/user/dashboard/page.tsx`**
The main chat interface. This is the landing page for logged-in users and the fallback for guests.

**`app/user/workspace/page.tsx`**
Document upload, chat history, intake shortcut, and summaries — all in one tabbed view.

**`app/user/intake/page.tsx`**
The legal intake form. Collects name, email, issue type, urgency, and description to create a new case request.

**`app/user/cases/[id]/page.tsx`**
The case detail view. Dynamic route — `[id]` is the case ID. Shows the `UserRailSidebar`, `CaseSidebar`, and the case conversation/documents.

**`app/user/chat/[conversationId]/page.tsx`**
Direct link to a specific conversation thread.

**`app/user/account/page.tsx`**
User profile management — name, email, password, subscription.

**`app/user/legal-professionals/page.tsx`**
Browse and connect with available legal providers.

**`app/user/ai-settings/page.tsx`**
User preferences for AI behavior — model selection, response style, etc.

**`app/user/login/page.tsx`**
User portal login page.

**`app/auth/login/page.tsx`**
Generic login landing (not role-specific).

**`app/auth/email-verify/page.tsx`**
Email OTP verification step after registration.

**`app/auth/partner/page.tsx`**
Partner/provider application entry point — collects name and avatar.

### API Routes (`app/api/`)

These are **server-side** Next.js route handlers. They act as a proxy between the browser and the FastAPI backend. The browser never calls FastAPI directly — it calls these routes, which forward to FastAPI via `lib/gateway.ts`.

| Route | What it proxies |
|---|---|
| `app/api/auth/*` | Register, login, refresh, logout, get current user |
| `app/api/cases/*` | Case CRUD |
| `app/api/conversations/[id]/messages` | Fetch / send messages |
| `app/api/conversations/[id]/stream` | Streaming AI responses (SSE) |
| `app/api/agents/chat` | General AI chat endpoint |
| `app/api/agents/providers/[id]/chat` | Chat with a specific provider's AI agent |
| `app/api/providers/*` | Provider and agent management |
| `app/api/firms/*` | Firm management |
| `app/api/tokens` | Token balance |

---

## 3. middleware.ts — Edge Guard

Runs on **every request** before the page renders, at the Cloudflare/Vercel edge. It does two things:

### API Rate Limiting
- General API routes: 120 requests per minute per IP
- Auth routes (`/api/auth/*`): 10 requests per minute per IP (stricter to prevent brute force)
- Returns `429 Too Many Requests` with a `Retry-After` header when exceeded
- Currently uses in-memory storage — swap to Redis for multi-server deployments

### Page Role Enforcement
Reads two cookies set by `StoreHydration`:
- `nls-access-token` — the JWT (fallback, used if role cookie is missing)
- `nls-user-role` — the plain role string (`user`, `admin`, `firm_admin`, `provider`)

Logic:
1. If the page is in `PUBLIC_PAGE_ROUTES` → allow through (no auth check)
2. If no cookies exist → allow through (client-side `LoginGate` handles it)
3. If cookies exist and role doesn't match the page prefix → redirect to correct portal home

Example: a `provider` visiting `/admin/dashboard` gets redirected to `/provider/dashboard`.

**Important:** The middleware only blocks cross-portal access. It does not block unauthenticated users from `/user/dashboard` — that's intentional because the user portal has a guest mode.

---

## 4. lib/ — Shared Runtime Code

Everything in `lib/` is shared infrastructure that has no routing concern. Any module, page, or component can import from here.

---

### `lib/gateway.ts` — Server Proxy Core

**Server-only** (used in `app/api/` route handlers, never in the browser).

Holds the FastAPI backend URL (`http://18.117.109.58:8000` or `BACKEND_URL` env var). Exports:

- **`gatewayFetch(req, path, options)`** — the core proxy function. Takes an incoming Next.js request, forwards it to FastAPI with auth headers and a request ID. Handles both normal JSON responses and streaming (SSE) responses.
- **`requireAuth(req)`** — helper that extracts the Bearer token or returns a 401 response. Used at the top of protected API routes.
- **`extractToken(req)`** — pulls the Bearer token from the `Authorization` header.

---

### `lib/api/client.ts` — Browser Fetch Base

**Browser-only** (never runs on the server).

The base fetch layer that all domain API files build on. Exports:

- **`getToken()`** — reads the access token from `localStorage` (`nls-auth` key, Zustand's persisted store)
- **`api`** object — `api.get()`, `api.post()`, `api.patch()`, `api.delete()`. Each call automatically attaches the Bearer token and points to `/api` (the Next.js proxy layer).
- **`GatewayError`** — error class thrown on non-2xx responses. Has `code`, `status`, and `message` fields matching the FastAPI error shape.
- **401 handling** — if any request returns 401, it clears `localStorage` and redirects to `/` to force a fresh login.

---

### `lib/api/auth.ts` — Auth API Functions

Typed wrappers for the identity endpoints. All calls go to `/api/auth/*`.

| Function | What it does |
|---|---|
| `register(payload)` | Create a new account (any role) |
| `login(payload)` | Email + password login, returns access + refresh tokens |
| `refreshTokens(refreshToken)` | Rotate the token pair silently |
| `logout(accessToken, refreshToken?)` | Blacklists the token server-side |
| `getMe(accessToken)` | Fetch the current user's profile |

---

### `lib/api/cases.ts` — Cases API

```ts
casesApi.list()           // GET all cases for current user
casesApi.get(id)          // GET one case
casesApi.create(data)     // POST new case
casesApi.submit(id)       // POST submit a draft case for review
casesApi.abandon(id)      // POST mark a case as abandoned
```

---

### `lib/api/conversations.ts` — Conversations API

```ts
conversationsApi.getMessages(id)              // GET message history
conversationsApi.sendMessage(id, content)     // POST a message (waits for full response)
conversationsApi.streamMessage(id, content)   // POST a message, returns a raw streaming Response
```

`streamMessage` returns a raw `Response` object (not parsed JSON) so the caller can read the SSE stream chunk by chunk as the AI types.

---

### `lib/api/providers.ts` — Providers, Firms, Agents

Three grouped APIs:

- **`providersApi`** — list, get by slug/ID, create, update, delete providers
- **`firmsApi`** — list, get, create, update, delete firms
- **`agentsApi`** — list, get, create, update, delete AI agents scoped to a provider

---

### `lib/api/tokens.ts` — Token Balance

```ts
tokensApi.getBalance()   // GET current user's token usage and plan tier
```

---

### `lib/stores/authStore.ts` — Auth State

The most important store. Persisted to `localStorage` key `nls-auth`.

**What it holds:**
- `user` — the logged-in user object (id, name, email, role, avatarUrl, etc.)
- `token` — the current access token (JWT, 15-min TTL)
- `refreshToken` — the refresh token (longer-lived, used to get new access tokens)
- `isAuthenticated` — boolean
- `_hydrated` — whether Zustand has finished loading from localStorage. **Always check this before reading auth state in components.**
- `modal` — which auth modal step is currently open (`none`, `signin`, `phone`, `otp`, `password`, `signup`, `email`)

**Key actions:**
- `setUser(user, token, refreshToken?)` — called after successful login
- `refreshAccessToken()` — silently rotates tokens. Called automatically before token expiry.
- `logoutAndClear()` — calls the backend logout endpoint, then wipes all local auth state
- `openModal(step)` / `closeModal()` — controls which auth modal is visible

**What is NOT persisted:** `modal`, `pendingPhone`. These reset to defaults on every page load.

---

### `lib/stores/chatStore.ts` — Chat State

Persisted to `localStorage` key `nls-chat`. Persists only `messagesByConversation` — everything else is session-only.

**What it holds:**
- `messagesByConversation` — all messages grouped by conversation ID. Survives page refresh.
- `activeTabByCaseId` — which tab (`request`, `documents`, `summary`) is open on each case. Session-only.
- `typingByCaseId` — whether the AI is currently typing on a given case. Session-only.
- `dismissedBannerByCaseId` — whether the user has dismissed a banner per case. Session-only.

**Key actions:** `addMessage`, `updateMessage`, `clearMessages`, `setActiveTab`, `setTyping`, `dismissBanner`

---

### `lib/stores/sidebarStore.ts` — Sidebar State

Persisted to `localStorage` key `nls-sidebar`.

- `mode` — `user`, `provider`, or `progress`. Persisted so the sidebar remembers its last mode.
- `isExpanded` — whether the `UserRailSidebar` is expanded. **Not persisted** — always starts collapsed.

---

### `lib/stores/tokenStore.ts` — Token Balance State

Not persisted — fetched fresh from the API.

- `total`, `used`, `remaining` — raw numbers
- `planTier` — `freemium`, `pro`, or `firm`
- `isOverLimit`, `usagePercent` — computed derived values
- `setBalance(total, used, tier)` — called after fetching from `tokensApi.getBalance()`
- `consumeTokens(count)` — called locally when the AI sends a response to optimistically update the UI

Plan limits: freemium = 3M tokens, pro = 10M, firm = 50M.

---

### `lib/hooks/useAuthGuard.ts` — Client-Side Role Guard

```ts
const { ready, user } = useAuthGuard("admin");
if (!ready) return null;
```

Waits for `_hydrated`, then:
- If not logged in — does nothing (the shell's `LoginGate` handles showing the sign-in modal)
- If logged in with the **wrong role** — redirects to their correct portal

This is a second protection layer on top of `middleware.ts`. The middleware catches hard navigations (typing a URL, refreshing). This hook catches client-side navigation (clicking a Link) where the middleware doesn't re-run.

Pass an array to allow multiple roles: `useAuthGuard(["admin", "firm_admin"])`.

---

### `lib/realtime.ts` — WebSocket Client

A singleton `realtimeClient` for receiving push events from the backend over WebSocket.

```ts
realtimeClient.connect(url, token)   // open connection
realtimeClient.on("event_type", handler)   // subscribe
realtimeClient.off("event_type", handler)  // unsubscribe
realtimeClient.disconnect()          // close
```

Auto-reconnects with a 1-second delay on disconnect. Not yet wired into any component — ready to use when real-time features (live case updates, notifications) are needed.

---

### `lib/utils/`

- **`cn.ts`** — `cn(...classes)` combines `clsx` (conditional classes) and `tailwind-merge` (deduplicate conflicting Tailwind classes). Use instead of template string class names.
- **`format.ts`** — shared formatters (dates, currency, text truncation)
- **`validators.ts`** — shared Zod schemas or validation functions used across forms

---

### `lib/auth.config.ts`

Placeholder for Clerk auth configuration. Currently unused — the app uses its own JWT auth system. If Clerk is added later, keys go here.

---

## 5. modules/ — Feature UI

This is where the actual UI lives. Modules are scoped by role and domain. Pages in `app/` import from here — they don't contain their own UI logic.

### `modules/auth/`

All authentication UI. Split into `shared/` (reusable primitives) and role-specific folders.

**`modules/auth/shared/`**
- **`BaseModal.tsx`** — the base modal shell (backdrop, close button, sizing). All auth modals extend this.
- **`AuthPrimitives.tsx`** — reusable auth form building blocks: `AuthField`, `AuthButton`, `AuthError`, `AuthDivider`, `useAuthForm` hook, `validate` helpers.
- **`PasswordStrengthInput.tsx`** — password field with a live strength indicator bar.
- **`EmailLoginModal.tsx`** — email + password login step.
- **`PasswordModal.tsx`** — standalone password entry/reset modal.
- **`PhoneModal.tsx`** — phone number entry step.
- **`SmsOtpModal.tsx`** — SMS OTP code entry step.
- **`ConfirmDeletePopup.tsx`** — generic "are you sure?" confirmation dialog.
- **`AuthFlow.tsx`** — orchestrates the multi-step auth flow (phone → OTP → password → done).

**`modules/auth/user/`**
- **`SignInModal.tsx`** — user sign-in form. Imports from `../shared/`.
- **`SignUpModal.tsx`** — user sign-up form. Imports from `../shared/`.
- **`UserAuthModal.tsx`** — wrapper that decides which modal step to show based on `authStore.modal`.

**`modules/auth/admin/`**, **`modules/auth/firm/`**, **`modules/auth/provider/`**
Same pattern — role-specific sign-in/sign-up modals and auth flow orchestrators.

---

### `modules/user/`

**`modules/user/shell/`**

- **`UserSidebar.tsx`** — the primary navigation sidebar for the user portal. Appears at `md` breakpoint and above. Features: drag-to-resize (180–320px), collapsible drawer on mobile, CSS injection to push page content right. Contains all main nav links (`/user/dashboard`, `/user/workspace`, etc.).
- **`UserRailSidebar.tsx`** — a compact dark icon rail sidebar (background `#2A2826`). Used on the case detail view alongside `CaseSidebar`. Collapses to 48px wide, expands to 160px on hover. Has 4 items: Dashboard, Log Out, New Request, Settings.
- **`CaseSidebar.tsx`** — the right-side panel on the case detail view. Shows case metadata, status, and actions.

**`modules/user/account/`**
- **`AccountSection.tsx`** — user profile settings UI (name, email, password, plan, logout button).

**`modules/user/cases/`**
- **`CaseView.tsx`** — full case detail layout combining sidebar, chat, and tabs.
- **`CaseProgress.tsx`** — visual step indicator showing where a case is in the workflow.
- **`DocumentsTab.tsx`** — the documents panel within a case view.
- **`SummaryTab.tsx`** — the AI-generated summary panel within a case view.

**`modules/user/chat/`**
- **`ChatInput.tsx`** — the message input bar with file attachment support.

---

### `modules/admin/`, `modules/firm/`, `modules/provider/`

Same structural pattern as `modules/user/` — each has a `shell/` folder with the portal's sidebar and layout components, plus feature folders for domain-specific UI.

---

## 6. components/ — Shared UI Primitives

Generic components with no domain or role knowledge. Used across all portals.

**`components/layout/Topbar.tsx`**
The top navigation bar. Shows the NLS logo, current section title, and a user dropdown menu (profile, account link, logout). Used on pages that need a top bar instead of or alongside a sidebar.

**`components/ui/Button.tsx`**
Reusable button with variant support (primary, secondary, ghost, danger).

**`components/ui/Badge.tsx`**
Status badge for case states, urgency levels, etc.

**`components/ui/Modal.tsx`**
Generic modal shell — different from `BaseModal` in `modules/auth/shared/` which is auth-specific.

**`components/providers/StoreHydration.tsx`**
Invisible component mounted in `app/layout.tsx`. On mount it:
1. Rehydrates the Zustand auth store from `localStorage`
2. Writes `nls-access-token` and `nls-user-role` cookies so `middleware.ts` can read them on the server edge
3. Subscribes to auth state changes and keeps cookies in sync

This is critical — without it, `middleware.ts` would never know the user is logged in and would not enforce role-based routing.

---

## 7. types/ — TypeScript Types

All shared type definitions. Organized by domain.

| File | Contains |
|---|---|
| `types/auth.ts` | Auth-related types (login payloads, token responses, user profile) |
| `types/api.ts` | `TokenBalance` |
| `types/cases.ts` | `Case`, `CreateCaseInput` |
| `types/conversations.ts` | `Message` |
| `types/providers.ts` | `Provider`, `Firm`, `Agent` and their create/update input types |
| `types/index.ts` | Re-exports everything above — import from `@/types` |

Types in `lib/api/auth.ts` are co-located with that file because they're tightly coupled to the auth API shape. Everything else lives in `types/`.

---

## 8. config/ and constants/

**`config/routes.ts`**
The `ROUTES` constant map — every URL in the app in one place. Use `ROUTES.USER_LOGIN` instead of hardcoding `"/user/login"`. Makes global URL changes a single-file edit.

**`constants/index.ts`**
Broader app constants:
- `ROUTES` — same URL map (kept in sync with `config/routes.ts`)
- `COOKIE_NAMES` — `nls-access-token`, `nls-user-role`
- `LOCAL_STORAGE_KEYS` — `nls-auth`
- `TOKEN_TTL_SECONDS` — `900` (15 minutes, matches the JWT expiry)
- `ROLE` — `user`, `provider`, `admin`, `firm_admin`

---

## 9. How Data Flows End-to-End

Example: user sends a chat message.

```
1. ChatInput.tsx (modules/user/chat/)
        ↓  calls
2. conversationsApi.streamMessage(id, content)  (lib/api/conversations.ts)
        ↓  fetch POST to
3. /api/conversations/[id]/stream  (app/api/conversations/[id]/stream/route.ts)
        ↓  calls gatewayFetch(..., stream: true)
4. lib/gateway.ts  →  FastAPI :8000/v1/conversations/{id}/stream
        ↓  SSE stream piped back through
5. The Response body streams back to ChatInput.tsx
        ↓  chunks appended to
6. chatStore.updateMessage(...)  (lib/stores/chatStore.ts)
        ↓  React re-renders
7. The message bubble updates in real time as tokens arrive
```

---

## 10. Auth Flow Step by Step

### Login
1. User clicks "Sign In" anywhere → `authStore.openModal("signin")`
2. `UserAuthModal` reads `authStore.modal` and renders `SignInModal`
3. User submits → `lib/api/auth.ts login()` → `/api/auth/login` → FastAPI
4. On success: `authStore.setUser(user, accessToken, refreshToken)`
5. `StoreHydration` subscriber fires → writes `nls-access-token` and `nls-user-role` cookies
6. App redirects to `/user/dashboard`

### Token Refresh
- Access tokens live 15 minutes (`TOKEN_TTL_SECONDS = 900`)
- When a request returns 401, `lib/api/client.ts` clears auth and redirects to `/`
- Proactive refresh: call `authStore.refreshAccessToken()` before the token expires — it calls `lib/api/auth.ts refreshTokens()` and updates the store silently

### Logout
1. `authStore.logoutAndClear()` called
2. Calls `lib/api/auth.ts logout()` → backend blacklists the token
3. `authStore.clearAuth()` wipes user, token, refreshToken, isAuthenticated
4. `StoreHydration` subscriber fires → clears both cookies
5. `middleware.ts` sees no cookies on next navigation → lets the client handle it

---

## 11. Adding a New Feature — Checklist

**New page in the user portal:**
1. Create `app/user/your-page/page.tsx` — import and render from `modules/`
2. Add your UI to `modules/user/your-feature/YourComponent.tsx`
3. Add a nav link to `NAV_ITEMS` in `modules/user/shell/UserSidebar.tsx`
4. If the page is public (no login required): add `/user/your-page` to `PUBLIC_PAGE_ROUTES` in `middleware.ts`

**New API call:**
1. Add the backend route to the appropriate `app/api/` file (proxy via `gatewayFetch`)
2. Add the typed function to the appropriate `lib/api/` domain file
3. Call it from your component

**New shared type:**
1. Add to the appropriate file in `types/`
2. Export it from `types/index.ts`

**New global state:**
1. Add to an existing store in `lib/stores/` if it fits, or create a new one
2. Decide: should it be persisted to `localStorage`? Use `persist` middleware if yes.
3. Export from `lib/stores/index.ts`

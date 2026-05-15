# Vercel Environment Variables Setup

## Variables to add in Vercel Dashboard
(Settings → Environment Variables)

---

### 1. BACKEND_URL
- **Value:** `https://your-production-api.com` (your FastAPI/backend URL)
- **Environment:** Production
- **Exposed to browser:** No (server-side only)

---

### 2. NEXT_PUBLIC_COGNITO_USER_POOL_ID
- **Value:** your AWS Cognito User Pool ID
- **Environment:** Production
- **Exposed to browser:** Yes

---

### 3. NEXT_PUBLIC_COGNITO_CLIENT_ID
- **Value:** your AWS Cognito Client ID
- **Environment:** Production
- **Exposed to browser:** Yes

---

## Variables you do NOT need to add

| Variable | Reason |
|---|---|
| `NEXT_PUBLIC_API_URL` | Already set to `/api` — works on all environments automatically |

---

## Notes
- Never commit your `.env.local` file to Git
- `BACKEND_URL` is never exposed to the browser — it is server-side only
- The frontend talks to `/api/*` on Vercel, which forwards to `BACKEND_URL` behind the scenes

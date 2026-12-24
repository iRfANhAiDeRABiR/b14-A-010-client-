# CareSync Deployment Guide

This guide covers preparing and deploying the **CareSync Next.js Client** to **Vercel** alongside the future **Express.js Backend API** (planned for **Render** or Vercel serverless Node).

> **Important:** The Express backend (`C:\PH\A10\server`) is planned for the next development phase. Live cross-service flows (JWT login persistence, SSLCommerz gateway verification, PDF generation, ImgBB upload, and Google Gemini AI chat) cannot be verified end-to-end until the Express server is implemented and deployed.

---

## 01. Local Prerequisites

- Node.js 20.x LTS or newer (`>= 20`)
- npm 10+ (matching committed `package-lock.json`)
- Git configured with access to `https://github.com/iRfANhAiDeRABiR/b14-A-010-client-.git`
- Express backend running locally on `http://localhost:5000` when testing full API flows

---

## 02. Required Client Environment Variables (Vercel)

Configure these variables inside **Vercel -> Project -> Settings -> Environment Variables**:

| Variable | Visibility | Required | Purpose | Example (Production) |
| --- | --- | --- | --- | --- |
| `API_ORIGIN` | Server-runtime only | **Yes** | Target origin used by `next.config.ts` `/api/:path*` rewrites and SSR metadata fetches | `https://your-caresync-api.onrender.com` |
| `NEXT_PUBLIC_APP_URL` | Public browser | **Yes** | Canonical URL used by metadata `metadataBase`, `sitemap.ts`, and `robots.ts` | `https://caresync-health.vercel.app` |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Public browser | Optional | Google Identity Services Web Client ID (`@react-oauth/google`) | `<your-google-oauth-client-id>.apps.googleusercontent.com` |
| `NEXT_PUBLIC_PAYMENT_PROVIDER` | Public browser | Optional | Public gateway label (`sslcommerz`) | `sslcommerz` |
| `NEXT_PUBLIC_PAYMENT_ENVIRONMENT` | Public browser | Optional | Payment environment display flag (`sandbox` or `live`) | `sandbox` |
| `NEXT_PUBLIC_ENABLE_DEMO_DATA` | Public browser | Optional | Must remain `false` in production (code enforces `NODE_ENV === "development"` anyway) | `false` |
| `NEXT_PUBLIC_SOCIAL_X_URL` | Public browser | Optional | Verified public CareSync X profile URL for footer link | Leave blank if unconfigured |
| `NEXT_PUBLIC_SUPPORT_EMAIL` / phone / office | Public browser | Optional | Public support contact & map office metadata displayed on `/contact` | Leave blank if unconfigured |

**Never add `MONGODB_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, `SSLCOMMERZ_STORE_PASSWORD`, `GOOGLE_CLIENT_SECRET`, or `IMGBB_API_KEY` to Vercel client variables or prefix any secret with `NEXT_PUBLIC_`.**

---

## 03. Required Future Backend Environment Configuration (Render / Express Server)

When deploying the separate Express server, configure these server-only variables:

- `NODE_ENV=production`
- `PORT=5000` (or platform-injected `PORT`)
- `CLIENT_ORIGIN=https://caresync-health.vercel.app`
- `MONGODB_URI=<your-mongodb-atlas-connection-string>`
- `JWT_SECRET=<strong-random-256-bit-secret>`
- `JWT_EXPIRES_IN=7d`
- `GOOGLE_CLIENT_ID=<matching-public-client-id>`
- `GOOGLE_CLIENT_SECRET=<server-oauth-secret>`
- `GEMINI_API_KEY=<server-google-ai-studio-key>`
- `SSLCOMMERZ_STORE_ID=<sandbox-store-id>`
- `SSLCOMMERZ_STORE_PASSWORD=<sandbox-store-password>`
- `SSLCOMMERZ_IS_LIVE=false`
- `IMGBB_API_KEY=<server-imgbb-key>`
- Initial admin seed configuration matching assignment credentials only in isolated evaluation setups.

---

## 04. Vercel Import Configuration

1. Open Vercel Dashboard -> **Add New Project** -> Import `iRfANhAiDeRABiR/b14-A-010-client-`.
2. **Branch**: `main`.
3. **Root Directory**: Repository root (`/` — the client project itself is at repository root).
4. **Framework Preset**: `Next.js`.

---

## 05. Next.js Build Settings

Use Vercel defaults matching `package.json`:

- **Install Command**: `npm ci` (or default matching `package-lock.json`)
- **Build Command**: `npm run build`
- **Output Directory**: `.next` (framework default — do NOT override with `out/` or custom SPA catch-all rewrites)
- `next.config.ts` does **not** disable ESLint or TypeScript build checks.

---

## 06. Production API Proxy Configuration

`next.config.ts` proxies all same-origin `/api/:path*` browser calls directly to `${API_ORIGIN}/api/:path*`:

```ts
rewrites: async () => [
  { source: "/api/:path*", destination: `${apiOrigin}/api/:path*` },
]
```

This same-origin proxy avoids cross-site cookie blocking and simplifies browser CORS, provided `API_ORIGIN` is correctly set in Vercel (`https://...` without trailing slash or `/api` suffix, and **never** pointing to `localhost` in production). Express must still allow `https://caresync-health.vercel.app` with `credentials: true` for server redirects and direct requests.

---

## 07. Authentication Cookie Considerations

- The client expects HttpOnly JWT cookies (`withCredentials: true`) verified via `GET /api/auth/me`.
- In production over HTTPS:
  - Express should issue cookies with `httpOnly: true`, `secure: true`, `sameSite: "lax"` (when same-origin proxied via Vercel `/api/:path*` rewrites) or `sameSite: "none"; secure: true` if direct cross-origin requests occur.
  - Because `ProtectedRoute` waits cleanly while `authQuery.isPending` (`status === "initializing"`) before evaluating redirect rules, refreshing private routes such as `/dashboard/patient` or `/book/[id]` restores session state seamlessly once Express `/api/auth/me` responds.

---

## 08. Google Authentication Configuration

In **Google Cloud Console -> APIs & Services -> Credentials**:
- **Authorized JavaScript origins**:
  - `http://localhost:3000`
  - `https://caresync-health.vercel.app`
- Set `NEXT_PUBLIC_GOOGLE_CLIENT_ID` on Vercel and validate the credential token server-side on `POST /api/auth/google`.

---

## 09. SSLCommerz Callback Responsibilities

1. Patient submits Checkout (`/checkout/[appointmentId]`) -> client calls `POST /api/payments/initiate` -> redirects browser to backend-validated SSLCommerz gateway URL.
2. SSLCommerz sends server callback / IPN to Express backend routes.
3. Express verifies `val_id` with SSLCommerz Transaction Validation API, updates MongoDB payment (`Paid`) and appointment (`Confirmed`), and redirects the browser cleanly to client callback pages:
   - `https://caresync-health.vercel.app/success?ref=<txRef>`
   - `https://caresync-health.vercel.app/fail?ref=<txRef>`
   - `https://caresync-health.vercel.app/cancel?ref=<txRef>`
4. Each client callback route independently calls `GET /api/payments/status/:reference` so direct page reloads remain accurate.

---

## 10. Gemini Server-Side Configuration

- `POST /api/ai/chat` runs exclusively on Express using `GEMINI_API_KEY`.
- Enforce patient JWT auth (`role === "patient"`), input validation (`1`–`2000` chars), emergency detection, and MongoDB verification of returned `recommendedDepartment` and `recommendedDoctors`.

---

## 11. Image Host Configuration

`next.config.ts` restricts Next.js `<Image>` optimization (`formats: ["image/avif", "image/webp"]`) to:
- `i.ibb.co` (user/doctor public avatars uploaded server-side via ImgBB)
- `lh3.googleusercontent.com` (Google OAuth avatars)
- `images.unsplash.com` & `res.cloudinary.com` (clinic/provider assets)
All bundled static images reside under `public/images/` with exact lowercase/case-sensitive paths for Linux hosting on Vercel.

---

## 12. Direct Route Refresh Testing Checklist

After deploying client + backend, directly open and hard-refresh (`Ctrl+Shift+R`) these URLs:
- Public: `/`, `/doctors`, `/doctors/[id]`, `/clinics`, `/clinics/[id]`, `/about`, `/how-it-works`, `/contact`, `/ai-assistant`
- Auth & System: `/login`, `/register`, `/unauthorized`, `/non-existent-url` (custom 404)
- Private (authenticated): `/dashboard/patient`, `/dashboard/patient/appointments`, `/dashboard/patient/payments`, `/dashboard/operator`, `/dashboard/operator/slots`, `/dashboard/admin`, `/book/[id]`, `/checkout/[id]`, `/success`, `/fail`, `/cancel`.

---

## 13. Deployment Smoke Tests

- [ ] `GET /robots.txt` excludes `/dashboard`, `/checkout`, `/book`, `/success`, `/fail`, `/cancel`, `/api`.
- [ ] `GET /sitemap.xml` lists canonical `https://caresync-health.vercel.app` public pages.
- [ ] Theme switcher toggles Light/Dark/System and persists across reload without hydration mismatch.
- [ ] `POST /api/auth/login` -> reload `/dashboard/patient` keeps session active.
- [ ] Unauthenticated `GET /dashboard/admin` redirects cleanly to `/login?returnTo=%2Fdashboard%2Fadmin`.
- [ ] SSLCommerz sandbox checkout redirects to `/success` and persists `Paid` status + downloadable PDF receipt.
- [ ] AI Health Assistant (`/ai-assistant`) returns live department/specialist suggestions for an authenticated patient and displays emergency `999`/`16263` guidance appropriately.

---

## 14. Common Deployment Troubleshooting

| Symptom | Likely Cause | Fix |
| --- | --- | --- |
| `504` / `502` on `/api/*` in Vercel | Missing `API_ORIGIN` or pointing to `localhost:5000`; Render free-tier cold start | Set `API_ORIGIN` to live HTTPS Express URL in Vercel Env Vars and redeploy; Express health-check keeps cold starts minimal |
| Private routes bounce back to `/login` on refresh | Cookie rejected by browser (missing `Secure` or mismatched CORS/proxy) | Route browser API calls through Vercel `/api/*` same-origin rewrite and set HTTPS cookie flags properly |
| `404` on `/doctors/abc` or `/success` | Domain mismatch or trailing slash rewrite override | Do NOT add catch-all static `rewrites` over App Router routes |
| Image domain error in console | External URL hostname missing from `remotePatterns` | Validate avatar upload hosts (`i.ibb.co`, `lh3.googleusercontent.com`) or add authorized CDN host |
| Double `/api/api/...` URL | `API_ORIGIN` includes `/api` suffix | Ensure `API_ORIGIN` is strictly origin (`https://api.example.com`), never `https://api.example.com/api` |

---

## 15. Final Submission Link Checklist

Before submitting Programming Hero Assignment 10:
- [ ] **Live Frontend URL**: `https://caresync-health.vercel.app` (verified active)
- [ ] **Client GitHub Repository**: `https://github.com/iRfANhAiDeRABiR/b14-A-010-client-` (>= 20 meaningful commits verified)
- [ ] **Server GitHub Repository**: `https://github.com/iRfANhAiDeRABiR/b14-A-010-server` (>= 12 meaningful commits verified)
- [ ] **Demo Credentials Verified on Live Deployment**: Admin (`admin@caresync.com`), Doctor/Operator, Patient

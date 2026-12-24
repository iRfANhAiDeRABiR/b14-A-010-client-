# CareSync — Next-Gen Telehealth & Specialist Care Booking Platform

**CareSync** is a full-stack, role-based telehealth and specialist care booking web application (Next.js App Router client) connecting **Patients**, verified **Medical Specialists / Clinic Providers (Operators)**, and **Platform Administrators**.

---

## Project Overview

Finding verified specialists with transparent consultation fees, real appointment availability, and organized post-consultation records is often fragmented across disconnected clinics. CareSync unifies:

- **Specialist Discovery & Booking**: Search physicians by name, specialty, medical condition, location, consultation mode (`Online` / `In-Person`), rating, and BDT fee range; inspect open slots; and reserve appointments with conflict recovery.
- **Role-Based Care Workspaces**: Dedicated experiences for Patients (bookings, digital prescriptions, consultation notes, payment history, PDF invoices, saved specialists), Specialists/Operators (schedule CRUD, daily queue, attendance, consultation progress, prescription editor, analytics), and Administrators (account moderation, credential verification, department management, global bookings, transaction auditing, support tickets).
- **Secure Payments & AI Health Triage (Client-Ready)**: Frontend integrations for SSLCommerz Sandbox checkout/callbacks and a memory-only AI Health Assistant prepared for server-side Google Gemini integration.

> **Current Stage Note:** This repository contains the completed **Next.js Client Application**. Live database persistence, authentication cookies, SSLCommerz gateway sessions, PDF binary streaming, ImgBB uploads, and Google Gemini AI responses depend on the companion **Express.js + MongoDB backend**, which is planned for the server phase.

---

## Live Website

- **Planned Production Client URL:** `https://caresync-health.vercel.app` *(awaiting live backend integration and Vercel deployment verification)*

---

## GitHub Repositories

- **Client Repository:** https://github.com/iRfANhAiDeRABiR/b14-A-010-client-
- **Server Repository (Upcoming):** https://github.com/iRfANhAiDeRABiR/b14-A-010-server

---

## Key Features

### Public Website & Discovery
- **Homepage**: Animated hero showcase, live specialist/city search bar, popular specialty chips, dynamic featured specialists, 6 core medical departments, 4-step booking workflow, trust metrics, testimonial slider, and AI assistant promo.
- **Find Specialists (`/doctors`)**: Compound filtering (`search`, `department`, `location`, `minFee`, `maxFee`, `mode`, `minRating`), sorting, grid/list layout toggle, URL query synchronization, and server-style pagination.
- **Doctor Profiles & Availability (`/doctors/[id]`)**: Qualifications, clinical bio, clinic details, interactive availability calendar, slot selection, and verified patient feedback.
- **Clinics & Departments (`/clinics`, `/clinics/[id]`)**: Browse medical centers, diagnostic hubs, departments, and affiliated specialists.
- **Informational & Support Pages**: `/about`, `/how-it-works`, `/contact` (interactive Leaflet map, emergency `999`/`16263` helplines, support ticket submission), custom `/not-found`, `/unauthorized`, and `/ai-assistant`.

### Authentication & Role Security
- **Email/Password Registration & Login** (`/register`, `/login`) with role selector (`Patient` or `Doctor / Provider`), password validation (`>= 6` characters, uppercase + lowercase), and **Google OAuth** button integration.
- **HttpOnly JWT Session Architecture**: Restores authenticated user state via `GET /api/auth/me` and enforces route guards (`ProtectedRoute` / `GuestRoute`) with open-redirect protection (`returnTo`).

### Patient Workspace (`/dashboard/patient`)
- Overview KPIs, pending payment alerts, quick actions, and upcoming consultation cards.
- **My Appointments** (`/dashboard/patient/appointments` & `[id]`): Live status badges (`Pending`, `Confirmed`, `Completed`, `Cancelled`), cancellation dialog for eligible pending holds, consultation details, digital prescription viewer, downloadable notes, and post-visit reviews.
- **Payment History & Receipts** (`/dashboard/patient/payments`, `[id]`, `[id]/invoice`): Transaction history, consultation fee breakdowns, printable A4 invoice preview, and authenticated PDF receipt download (`api.downloadPdf`) *(requires live backend)*.
- **Saved Specialists** (`/dashboard/patient/saved`): Wishlist bookmarking with optimistic UI and isolated account cleanup.
- **AI Health Assistant** (`/ai-assistant`): Memory-only English/Bangla triage conversation UI, safety disclaimers, emergency `999`/`16263` guidance, and recommended specialist links *(requires backend `POST /api/ai/chat`)*.

### Doctor / Operator Workspace (`/dashboard/operator`)
- **Professional Profile & Credential Onboarding** (`/dashboard/operator/profile`): Multi-step registration, BMDC/license document upload, and verification status tracking.
- **Schedule Management** (`/dashboard/operator/slots`): Interactive calendar and table CRUD for `Online` and `In-Person` slots with client overlap prevention *(server enforces atomic collision checks)*.
- **Patient Queue & Consultations** (`/dashboard/operator/queue` & `[appointmentId]`): Attendance tracking, `Pending -> In-Progress -> Completed` workflow, patient symptom history, clinical notes + attachments, and **Digital Prescription Editor**.
- **Analytics & Earnings** (`/dashboard/operator/analytics`): Revenue and volume charts connected to `GET /api/analytics/operator` *(requires Express MongoDB aggregation)*.

### Administrator Workspace (`/dashboard/admin`)
- **Platform Overview & Analytics** (`/dashboard/admin`): Revenue trends, appointment volume, status breakdowns, and top specialties.
- **Account & Verification Governance**: User role and suspension controls (`/dashboard/admin/users`), pending doctor review & private PDF/image credential inspection (`/dashboard/admin/doctors` & `[id]`), and department CRUD (`/dashboard/admin/departments`).
- **Operations Monitoring**: Global appointments (`/dashboard/admin/bookings`), SSLCommerz transaction ledger (`/dashboard/admin/transactions`), and customer support tickets (`/dashboard/admin/tickets`).

### Distinction & Polish
- Persistent Light / Dark / System theme switcher (`next-themes`) across all public routes and dashboards.
- Print-ready A4 Consultation Invoices and authenticated backend PDF receipt downloads.
- Saved Specialists wishlist scoped cleanly per patient account.

---

## User Roles

| Role | Access Scope | Core Capabilities |
| --- | --- | --- |
| **Patient** (`patient`) | Public site, Booking, Checkout, AI Chat, `/dashboard/patient/*`, `/dashboard/profile` | Search doctors, bookmark favorites, book & pay for slots, join online consultations, cancel pending holds, read prescriptions, download PDF receipts, rate doctors, chat with AI assistant |
| **Doctor / Operator** (`operator`) | Public site, `/dashboard/operator/*`, `/dashboard/profile` | Submit medical credentials, manage daily consultation slots, run scheduled patient queue, mark attendance, issue digital prescriptions & notes, track earnings analytics |
| **Administrator** (`admin`) | Public site, `/dashboard/admin/*`, `/dashboard/profile` | Verify doctor applications & licenses, manage user roles & suspensions, maintain departments, monitor all bookings & payments, resolve support tickets |

---

## Demo Login Credentials

Assignment test credentials for isolated evaluation environments (hardcoded frontend authentication is intentionally **not** implemented; authentication activates once connected to the Express backend):

| Role | Email | Password | Status |
| --- | --- | --- | --- |
| **Administrator** | `admin@caresync.com` | `Admin@1234` | Specified in assignment; awaiting backend database seeding |
| **Doctor / Operator** | Pending backend setup | Pending backend setup | Will be documented after Express server seeding |
| **Patient** | Pending backend setup | Pending backend setup | Will be documented after Express server seeding |

---

## Technology Stack

### Client Stack (Installed in `package.json`)
- **Framework:** Next.js `16.5.3` (App Router, Turbopack) + React `19.3.1`
- **Language:** TypeScript `^5` (`strict: true`)
- **Styling & UI:** Tailwind CSS `4.3.3`, shadcn/ui + Radix UI (`^1.9.1`), Lucide React (`^1.96.0`), Motion (`^15.0.3`), `next-themes` (`^0.4.6`)
- **Data & State:** TanStack Query (`^5.108.9`), Axios (`^1.23.0`)
- **Forms & Validation:** React Hook Form (`^7.94.0`), Zod (`^4.6.7`), `@hookform/resolvers` (`^7.0.27`)
- **Charts, Maps & Utilities:** Recharts (`^3.11.3`), Leaflet / `react-leaflet` (`^1.9.4` / `^5.0.0`), `@react-oauth/google` (`^0.13.5`), Sonner (`^2.0.8`), `date-fns` (`^4.4.0`), `embla-carousel-react` (`^8.6.0`)
- **Testing:** Vitest (`^5.1.2`), Testing Library (`@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`)

### Planned Server & External Services (Upcoming Express Phase)
- Express.js (Node.js) + MongoDB Atlas
- Cookie-based JWT Authentication + Role Middleware
- SSLCommerz Sandbox (Payments & IPN Validation)
- Google Gemini API (`@google/genai` server-side only)
- ImgBB API (Server-side image hosting for avatars)

---

## Local Installation

```bash
# 1. Clone the client repository
git clone https://github.com/iRfANhAiDeRABiR/b14-A-010-client-.git

# 2. Enter the project directory
cd b14-A-010-client-

# 3. Install dependencies
npm install

# 4. Create your local environment configuration
cp .env.example .env.local
# On Windows PowerShell: Copy-Item .env.example .env.local

# 5. Start the development server
npm run dev
```

Open **http://localhost:3000** in your browser. Start the companion Express backend on `http://localhost:5000` (configured via `API_ORIGIN`) for live database operations, authentication, SSLCommerz payments, and AI chat.

---

## Environment Variables

| Variable | Visibility | Required | Purpose | Safe Example Value |
| --- | --- | --- | --- | --- |
| `API_ORIGIN` | Server-runtime only | Yes | Origin used by Next.js `/api/:path*` rewrites and SSR metadata fetches | `http://localhost:5000` |
| `NEXT_PUBLIC_APP_URL` | Public browser | Yes | Canonical client base URL for metadata, `sitemap.xml`, and `robots.txt` | `http://localhost:3000` |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Public browser | Optional | Public Google OAuth Web Client ID | `""` |
| `NEXT_PUBLIC_PAYMENT_PROVIDER` | Public browser | Optional | Public gateway identifier displayed in checkout UI | `sslcommerz` |
| `NEXT_PUBLIC_PAYMENT_ENVIRONMENT` | Public browser | Optional | Payment environment label (`sandbox` or `live`) | `sandbox` |
| `NEXT_PUBLIC_ENABLE_DEMO_DATA` | Public browser | Optional | Enables isolated UI preview fixtures in `development` mode only | `false` |
| `NEXT_PUBLIC_SOCIAL_*_URL` | Public browser | Optional | Verified social links in the footer (`X`, Facebook, Instagram, LinkedIn) | `""` |
| `NEXT_PUBLIC_SUPPORT_*` / `OFFICE_*` | Public browser | Optional | Verified support email/phone/address metadata for `/contact` | `""` |

> Never commit `.env.local` or store backend secrets (`MONGODB_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, `SSLCOMMERZ_STORE_PASSWORD`, `GOOGLE_CLIENT_SECRET`, `IMGBB_API_KEY`) in client environment variables.

---

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Next.js development server (`next dev`) |
| `npm run build` | Builds the optimized production bundle (`next build`) |
| `npm run start` | Starts the production Next.js server (`next start`) |
| `npm run lint` | Runs ESLint across the client codebase (`eslint`) |
| `npm run typecheck` | Runs strict TypeScript validation (`tsc --noEmit`) |
| `npm run test` | Executes the full Vitest automated test suite (`vitest run`) |

---

## Project Structure

```text
client/
├── docs/                           # Consolidated API contracts, deployment & compliance checklists
├── public/images/                  # Optimized local healthcare imagery
└── src/
    ├── app/                        # Next.js App Router layouts, public routes, dashboards, SEO & errors
    ├── components/                 # Shared UI primitives, navbar, footer, homepage, doctor & chart shells
    ├── constants/                  # Route tables, role navigation, departments, workflow & safety copy
    ├── features/                   # Modular domain modules (auth, doctors, clinics, appointments,
    │                               #   payments, patient, operator, schedule, consultations, prescriptions,
    │                               #   analytics, admin, ai-assistant, contact, profile, reviews, wishlist)
    ├── lib/                        # Centralized Axios client (/api proxy), env validation & file utilities
    ├── providers/                  # ThemeProvider, QueryProvider, AuthProvider & AppProvider
    ├── types/                      # Shared domain & navigation TypeScript interfaces
    └── utils/                      # BDT currency, Asia/Dhaka date/time & error formatting utilities
```

---

## API Integration

Browser requests target same-origin `/api/*` endpoints configured via `src/lib/api.ts` (`withCredentials: true`). Next.js proxies `/api/:path*` cleanly to `API_ORIGIN` so HttpOnly JWT cookies travel reliably across requests without exposing backend infrastructure credentials. All client-side request contracts, authentication guarantees, SSLCommerz callback validation steps, and Gemini AI server boundaries are documented in **[docs/API_CONTRACT.md](docs/API_CONTRACT.md)**.

---

## Challenge Requirements Coverage

1. **Operator Analytics Aggregation (`GET /api/analytics/operator`)**: Client services and Recharts visualizations are wired cleanly for backend MongoDB `$match`, `$group`, and `$project` revenue, volume, and rating pipelines *(backend pending)*.
2. **Slot Collision & Double-Booking Prevention**: Client calendar booking handles live slot refreshes, hold countdowns, duplicate-submit locks, and HTTP `409 Conflict` recovery cleanly *(atomic database guard pending)*.
3. **Role-Based JWT Middleware**: Client HttpOnly cookie auth + `ProtectedRoute` UI enforcement (`/unauthorized`, safe `returnTo`) aligned with independent backend `401`/`403` middleware *(backend middleware pending)*.
4. **Compound Doctor Search, Sorting & `.skip()`/`.limit()` Pagination (`GET /api/doctors`)**: URL-synced multi-parameter filtering with debounced search, request cancellation (`AbortSignal`), and server pagination contracts *(backend query pending)*.

---

## Optional Distinction Features

- **Persistent Light & Dark Theme**: Full theme toggle (`caresync-theme`) across public pages, forms, tables, charts, dialogs, and printable invoices.
- **PDF Consultation Invoices & Receipts**: Printable A4 consultation invoice view (`/dashboard/patient/payments/[id]/invoice`) plus authenticated `application/pdf` receipt downloads (`GET /api/payments/:id/receipt`).
- **Saved Specialists Wishlist**: Account-isolated patient bookmarks (`/dashboard/patient/saved`) with optimistic updates and error rollback.

---

## Deployment

- **Frontend Hosting (Planned):** Vercel (`npm run build`, framework default `.next`, `API_ORIGIN` pointing to backend HTTPS origin)
- **Backend Hosting (Planned):** Render / Node.js Express API with MongoDB Atlas

Full configuration checklists and troubleshooting steps live in **[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)** and **[docs/ASSIGNMENT_CHECKLIST.md](docs/ASSIGNMENT_CHECKLIST.md)**.

---

## Author

- **GitHub:** [@iRfANhAiDeRABiR](https://github.com/iRfANhAiDeRABiR)

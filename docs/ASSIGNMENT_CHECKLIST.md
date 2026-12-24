# CareSync Client — Assignment 10 Compliance Checklist

Evaluated strictly against **Assignment-10_CAT_0001.pdf** following Client Step 20.
Status legend:
- **Client verified**: Implemented in the Next.js client, lint/typechecked, built cleanly, and covered by client automated tests.
- **Awaiting backend**: Complete client UI, schemas, and API service contracts exist; requires Express + MongoDB implementation (`C:\PH\A10\server`) to verify end-to-end.
- **Awaiting live integration**: Requires external third-party sandbox/service response relayed through the Express backend (SSLCommerz, Google Gemini, Google OAuth, ImgBB).
- **Awaiting deployment**: Production Vercel client + Render backend deployment not yet triggered (per Step 20 scope limit).

---

## 1. Basic & Repository Requirements

| Requirement | Implementation | Status | Remaining Verification |
| --- | --- | --- | --- |
| Minimum 20 meaningful client commits | 19 commits completed prior to Step 20; Step 20 creates commit 20 | Client verified | Confirm final commit count `>= 20` on `origin/main` after Step 20 push |
| Minimum 12 meaningful server commits | Out of scope for client phase (`C:\PH\A10\server` untouched) | Awaiting backend | Complete in Express server development steps |
| Professional `README.md` | Full CareSync README with architecture, setup, roles, scripts, and honest status | Client verified | Add live screenshot links / confirmed live status after deployment |
| Environment variable security (`.env.example`) | `.env.local` ignored; `.env.example` documents `API_ORIGIN` & public vars only; zero secret keys in client | Client verified | Configure live env vars in Vercel & Render during deployment |
| Zero Lorem Ipsum & zero native browser `alert`/`confirm`/`prompt` | Automated scan confirmed zero matches; Sonner toasts & accessible `ConfirmDialog` used | Client verified | None on client |
| Responsive mobile, tablet & desktop design | Fluid grids, mobile Sheet drawers, responsive tables/cards | Client verified (JSDOM/code) | Visual inspection in Chrome DevTools (`chrome_devtools` unavailable during Step 20) |
| Live deployment without 404/504/CORS & reload auth persistence | Custom 404, `global-error.tsx`, `/unauthorized`, `/api/*` rewrite, `ProtectedRoute` initializing wait | Awaiting deployment | Live smoke test after Vercel + Render deployment |

## 2. Public Website & Layout

| Requirement | Implementation | Status | Remaining Verification |
| --- | --- | --- | --- |
| Navbar (`Home`, `Find Specialists`, `Clinics & Departments`, `How It Works`, `AI Health Assistant`) | `Navbar`, `DesktopNavigation`, `MobileNavigation`, active links, theme toggle, role-aware `UserMenu` | Client verified | Live backend session check in `UserMenu` |
| Footer (Brand logo, disclaimer, copyright, quick links, modern X icon) | `Footer`, dynamic copyright year, healthcare disclaimer, modern X SVG icon, no dead `#` links | Client verified | Configure verified social URLs via `NEXT_PUBLIC_SOCIAL_*` when ready |
| Homepage Hero + specialist search (specialty/city) | `HeroSection`, `HeroSearch`, keyboard combobox, `PopularSpecialties` | Client verified | Live autocomplete suggestions from Express |
| Featured Medical Specialists & 6 Departments | `FeaturedDoctors`, `DepartmentSection` (Cardiology, Neurology, Pediatrics, Dermatology, Orthopedics, General Medicine) | Client verified (isolated preview) / Awaiting backend | Live MongoDB queries on `/api/doctors/featured` & `/api/departments` |
| How CareSync Works (4 steps) & Trust Metrics / Testimonials | `HowItWorksSection` (4 steps), `TrustMetrics`, `TestimonialsSection` + `TestimonialSlider` | Client verified | Live metrics & verified reviews from `GET /api/home` |
| Find Specialists Page (`/doctors`) | `DoctorsCatalog`, search, filters, fee bounds, sorting, URL sync, pagination | Client verified | Live MongoDB filtering verification |
| Clinics & Departments (`/clinics`, `/clinics/[id]`) & Doctor Details (`/doctors/[id]`) | `ClinicDirectory`, `ClinicDetails`, `DoctorProfileView`, `AppointmentCalendar` | Client verified | Live MongoDB clinic & doctor responses |
| About Us (`/about`) & How It Works (`/how-it-works`) | Mission/vision, advisory roles, illustrative facility overview, standards, workflow timeline, FAQ | Client verified | None |
| Contact & Support (`/contact`) | Subject-aware contact form (`Zod` + `RHF`), emergency `999`/`16263`, Leaflet interactive map, FAQs | Client verified / Awaiting backend | Persist support tickets on `POST /api/contact` |

## 3. Authentication & Route Security

| Requirement | Implementation | Status | Remaining Verification |
| --- | --- | --- | --- |
| Registration (`Patient` & `Doctor/Operator`, password >= 6 w/ upper+lower, profile image URL) | `RegisterForm`, `registerSchema`, `PasswordRequirements`, `RoleSelector`, `ProfileImagePreview` | Client verified / Awaiting backend | Server user creation & cookie issuance (`POST /api/auth/register`) |
| Email/Password Login & Google OAuth | `LoginForm`, `GoogleLoginButton`, credential error mapping | Client verified / Awaiting live integration | Live JWT cookie & Google token verification on Express |
| HttpOnly JWT Session Persistence & Role Guards | `AuthProvider` (`GET /api/auth/me`), `ProtectedRoute`, `GuestRoute`, safe `returnTo` validation, `/unauthorized` | Client verified / Awaiting backend | Live cookie persistence & independent backend JWT middleware |
| My Profile (`/dashboard/profile`) + ImgBB Avatar Upload | `ProfileView`, `PersonalInfoForm`, `AvatarUploader` (`POST /api/profile/avatar`) | Client verified / Awaiting live integration | Server ImgBB relay implementation |

## 4. Dynamic Role-Based Dashboards

| Requirement | Implementation | Status | Remaining Verification |
| --- | --- | --- | --- |
| Patient Dashboard (`/dashboard/patient`), My Appointments, Details & Pending Cancellation | `PatientDashboard`, `PatientAppointments`, status filters (`Pending`, `Confirmed`, `Completed`, `Cancelled`), `CancelAppointmentDialog`, post-visit reviews | Client verified / Awaiting backend | Live MongoDB appointment CRUD & status updates |
| Patient Payment History, Transactions & PDF Receipts | `PaymentHistory`, `PaymentDetailView`, `InvoicePreview`, `triggerAuthenticatedBlobDownload` | Client verified / Awaiting backend | Authoritative transaction query & server PDF rendering |
| Doctor/Operator Schedule & Slots (`/dashboard/operator/slots`) | `SlotManagement`, `SlotFormDialog`, calendar/list views, client overlap & valid-time validation | Client verified / Awaiting backend | Authoritative server overlap & ownership enforcement |
| Doctor Patient Queue, Attendance, Progress, Prescriptions & Notes | `PatientQueue`, `ConsultationWorkspace` (`Pending -> In-Progress -> Completed`), `PrescriptionEditor`, `ConsultationNotesSection` | Client verified / Awaiting backend | Live queue API, signed PDF prescriptions & attachment uploads |
| Doctor Analytics & Earnings (`/dashboard/operator/analytics`) | `OperatorAnalyticsDashboard`, Recharts KPI visualizations wired to `GET /api/analytics/operator` | Client verified / Awaiting backend | Express MongoDB aggregation pipeline |
| Admin Dashboard (`/dashboard/admin/*`) | Users, Roles, Suspensions, Doctor Applications & Credential Viewer, Verification Badges, Departments CRUD, Platform Analytics, Global Bookings, Transactions Audit, Support Tickets | Client verified / Awaiting backend | Express admin authorization, moderation audits & analytics aggregation |

## 5. Booking, Payment, AI, Mandatory Challenges & Optional Features

| Requirement | Implementation | Status | Remaining Verification |
| --- | --- | --- | --- |
| Appointment Booking & Hold Timer (`/book/[doctorId]`, `/booking/[appointmentId]`) | Multi-step booking workspace, symptoms & medical history, hold countdown, `409 Conflict` recovery | Client verified / Awaiting backend | Atomic server slot reservation |
| SSLCommerz Sandbox (`/checkout/[appointmentId]`, `/success`, `/fail`, `/cancel`) | Authoritative fee display, gateway redirect URL validation, reference-based verification pages | Client verified / Awaiting live integration | Express SSLCommerz sandbox initialization, IPN, and validation |
| AI Health Assistant (`/ai-assistant`) | Memory-only chat, Bangla + English support, starter prompts, `SafetyDialog`, emergency guidance (`999`/`16263`), specialist cards wired to `POST /api/ai/chat` | Client verified / Awaiting live integration | Express Google Gemini integration & MongoDB doctor matching |
| Mandatory Challenge 1: MongoDB Aggregation (`GET /api/analytics/operator`) | Client typed contract & charts prepared; uses `$match`, `$group`, `$project` on backend | Awaiting backend | Implement Express aggregation pipeline |
| Mandatory Challenge 2: Atomic Double-Booking Prevention | Client `409` handling, slot refresh recovery, duplicate submit locks | Awaiting backend | Implement atomic MongoDB slot conflict guard |
| Mandatory Challenge 3: Role-Based JWT Middleware (`401`/`403`) | Client HttpOnly cookie transport & `ProtectedRoute` UI enforcement | Awaiting backend | Implement Express JWT + role middleware |
| Mandatory Challenge 4: Compound Query, Sort & `.skip()`/`.limit()` Pagination (`GET /api/doctors`) | Client URL-synced query builder, `AbortController`, pagination UI | Awaiting backend | Implement MongoDB compound search query |
| Optional: Persistent Light & Dark Theme | `ThemeProvider` (`next-themes`, `caresync-theme`), `ThemeSwitcher`, semantic CSS variables | Client verified | None |
| Optional: Downloadable PDF Consultation Invoice | `InvoicePreview` (`@media print` + A4 layout) & authenticated `api.downloadPdf` (`/api/payments/:id/receipt`) | Client verified / Awaiting backend | Implement server PDF generator |
| Optional: Saved Specialists / Wishlist (`/dashboard/patient/saved`) | Account-scoped bookmarks, optimistic updates w/ isolated rollback, guest login prompt | Client verified / Awaiting backend | Persist bookmarks in MongoDB |

## 6. Assignment Submission Checklist

| Submission Item | Current Value / Status | Remaining Action |
| --- | --- | --- |
| Client Repository | `https://github.com/iRfANhAiDeRABiR/b14-A-010-client-` (`main`) | Verify Step 20 push (`>= 20` commits) |
| Server Repository | `https://github.com/iRfANhAiDeRABiR/b14-A-010-server` | Build and push Express backend (`>= 12` commits) |
| Live Site Link | `https://caresync-health.vercel.app` (**Planned target — Awaiting deployment**) | Deploy Vercel client & Render server and verify live health |
| Admin Demo Credentials | `admin@caresync.com` / `Admin@1234` | Seed/verify inside isolated backend database |
| Patient & Operator Demo Credentials | Marked as **Pending backend setup** in `README.md` | Seed isolated demo accounts on backend and update `README.md` |

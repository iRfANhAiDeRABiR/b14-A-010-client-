# CareSync Client — Master Backend API Integration Contract

> **Integration Status:** Proposed Client Contract (Awaiting Express.js + MongoDB Backend Implementation & Live Verification).
>
> All browser requests use the centralized Axios instance (`src/lib/api.ts`) with `baseURL: "/api"`, `withCredentials: true`, and `Accept: "application/json"`. Next.js server-side rewrites (`next.config.ts`) forward `/api/:path*` to `process.env.API_ORIGIN`. Never invoke MongoDB, SSLCommerz private keys, ImgBB server keys, or Google Gemini directly from browser code.

---

## Shared Platform Conventions

- **Identifier Format**: Opaque string resource IDs (`id`), never trusted from client role overrides or raw query price parameters.
- **Timezone & Dates**: Scheduled calendar dates use canonical `YYYY-MM-DD` strings and `HH:mm` 24-hour slot ranges evaluated under **Asia/Dhaka** (`UTC+06:00`). Timestamps use ISO-8601 UTC strings (`YYYY-MM-DDTHH:mm:ss.sssZ`). Date-only schedules must never shift dates across midnight via browser-local UTC parsing.
- **Currency**: Authoritative **BDT** integers stored and verified on the server (`consultationFee`, `amount`, `platformFee`, `totalAmount`). Client price parameters in URLs are strictly ignored.
- **User Roles (`UserRole`)**: `"patient"` | `"operator"` | `"admin"`.
- **Account Statuses**: `"active"` | `"suspended"`.
- **Verification Statuses**: `"Pending"` | `"Approved"` | `"Rejected"` | `"Suspended"` (plus boolean `isVerified` badge for public specialist listings).
- **Appointment Booking Statuses**: `"Pending"` | `"Confirmed"` | `"Completed"` | `"Cancelled"`.
- **Consultation Progress Workflow**: `"Pending"` -> `"In-Progress"` -> `"Completed"` (kept independent from booking status and payment status).
- **Payment Statuses**: `"Paid"` | `"Unpaid"`.
- **Support Ticket Statuses**: `"Open"` | `"In Progress"` | `"Resolved"`.
- **Response Envelopes**:
  - Success: `{ "success": true, "message": "...", "data": ... , "meta"?: { "page", "limit", "total", "totalPages" } }`
  - Error: `{ "success": false, "message": "...", "code"?: "...", "errors"?: Record<string, string[]> }`
- **Mandatory Backend Middleware**: Every private endpoint requires Express **HttpOnly JWT cookie authentication** (`401 Unauthorized` when missing/expired) and strict **role authorization** (`403 Forbidden` when role is not permitted), plus account-status checks (`403` for suspended restricted actions).

---

## 01. Authentication

Service: `src/features/auth/services/auth.service.ts`

| Endpoint | Method | Auth / Role | Purpose | Status |
| --- | --- | --- | --- | --- |
| `/api/auth/register` | `POST` | Public | Register `patient` or `operator` (`name`, `email`, `password` min 6 chars w/ upper+lower, `role`, `profileImage`); never allow public `admin` signup; sets HttpOnly JWT cookie | Proposed |
| `/api/auth/login` | `POST` | Public | Email/password sign-in; sets HttpOnly JWT cookie and returns sanitized `user` | Proposed |
| `/api/auth/google` | `POST` | Public | Verifies Google OAuth identity token server-side (`google-auth-library`) and issues HttpOnly JWT cookie | Proposed |
| `/api/auth/me` | `GET` | Any authenticated | Restores current user session from HttpOnly cookie across browser reloads | Proposed |
| `/api/auth/logout` | `POST` | Any authenticated | Clears HttpOnly auth cookies cleanly | Proposed |

Errors: `400` / `422` validation, `401` invalid credentials or expired session, `403` suspended account, `409` duplicate email.

---

## 02. User Profiles

Service: `src/features/profile/services/profile.service.ts`

| Endpoint | Method | Auth / Role | Purpose | Status |
| --- | --- | --- | --- | --- |
| `/api/profile` | `GET` | Authenticated (`patient`, `operator`, `admin`) | Fetch current user profile (editable and read-only identity metadata) | Proposed |
| `/api/profile` | `PATCH` | Authenticated (`patient`, `operator`, `admin`) | Update strictly allowed profile fields (`name`, `phone`, `bio`, `gender`, `dateOfBirth`, `address`, `profileImage`); ignores any injected `role` or `accountStatus` | Proposed |

---

## 03. Image Uploads

Service: `src/features/profile/services/profile.service.ts` (`postForm`)

| Endpoint | Method | Auth / Role | Purpose | Status |
| --- | --- | --- | --- | --- |
| `/api/profile/avatar` | `POST` | Authenticated (`patient`, `operator`, `admin`) | `multipart/form-data` (`image` file); Express validates MIME/size and uploads via server-held `IMGBB_API_KEY`, returning hosted `profileImage` URL without exposing private ImgBB credentials | Proposed |

---

## 04. Doctor Applications

Service: `src/features/operator/services/operator.service.ts`

| Endpoint | Method | Auth / Role | Purpose | Status |
| --- | --- | --- | --- | --- |
| `/api/operator/profile` | `GET` | Authenticated (`operator`) | Retrieve operator professional profile, clinic details, application status (`Pending`/`Approved`/`Rejected`), and verification badge state | Proposed |
| `/api/operator/documents` | `POST` | Authenticated (`operator`) | Upload protected medical license/degree credentials (`multipart/form-data`) stored privately on server storage (never public ImgBB) | Proposed |
| `/api/operator/profile` | `PUT` | Authenticated (`operator`) | Submit or update professional profile & verification application (`professionalTitle`, `departmentId`, `registrationNumber`, `experience`, `consultationFee`, `qualifications`, `clinic`, attached `documentIds`) | Proposed |

---

## 05. Doctor Verification (Admin)

Service: `src/features/admin/services/adminDoctors.service.ts`

| Endpoint | Method | Auth / Role | Purpose | Status |
| --- | --- | --- | --- | --- |
| `/api/admin/doctors` | `GET` | Authenticated (`admin`) | Paginated doctor applications & listings with status/verification/search/department filters | Proposed |
| `/api/admin/doctors/:doctorId` | `GET` | Authenticated (`admin`) | Detailed doctor credential inspection view including submitted documents metadata | Proposed |
| `/api/admin/doctors/:doctorId/documents/:documentId` | `GET` | Authenticated (`admin`) | Authenticated binary stream/preview (`PDF`, `JPEG`, `PNG`) for private medical credentials | Proposed |
| `/api/admin/doctors/:doctorId/approve` | `PATCH` | Authenticated (`admin`) | Approve pending doctor application (optional auto-verify or separate verification toggle) | Proposed |
| `/api/admin/doctors/:doctorId/reject` | `PATCH` | Authenticated (`admin`) | Reject pending doctor application with mandatory moderation `reason` | Proposed |
| `/api/admin/doctors/:doctorId/verify` | `PATCH` | Authenticated (`admin`) | Toggle verified specialist badge (`{ isVerified: boolean }`) | Proposed |

---

## 06. Departments

Services: `src/features/departments/services/department.service.ts`, `src/features/admin/services/adminDepartments.service.ts`

| Endpoint | Method | Auth / Role | Purpose | Status |
| --- | --- | --- | --- | --- |
| `/api/departments` | `GET` | Public | List active medical departments (Cardiology, Neurology, Pediatrics, Dermatology, Orthopedics, General Medicine, etc.) | Proposed |
| `/api/admin/departments` | `GET` | Authenticated (`admin`) | List all departments (active + inactive) with doctor counts and filters | Proposed |
| `/api/admin/departments` | `POST` | Authenticated (`admin`) | Create new medical department (`409` on duplicate name/slug) | Proposed |
| `/api/admin/departments/:departmentId` | `PATCH` | Authenticated (`admin`) | Edit department fields or toggle `isActive` visibility | Proposed |
| `/api/admin/departments/:departmentId` | `DELETE` | Authenticated (`admin`) | Delete department if unreferenced (`409` when linked doctors/appointments exist) | Proposed |

---

## 07. Clinics

Service: `src/features/clinics/services/clinic.service.ts`

| Endpoint | Method | Auth / Role | Purpose | Status |
| --- | --- | --- | --- | --- |
| `/api/clinics` | `GET` | Public | Filterable, paginated directory of clinics & diagnostic centers (`search`, `location`, `department`, `category`, `page`, `limit`) | Proposed |
| `/api/clinics/:id` | `GET` | Public | Clinic profile details, coordinates/address, offered departments, and affiliated verified doctors | Proposed |

---

## 08. Doctor Discovery & Compound Filtering (Challenge 04)

Services: `src/features/homepage/services/homepage.service.ts`, `src/features/doctors/services/doctor.service.ts`

| Endpoint | Method | Auth / Role | Purpose | Status |
| --- | --- | --- | --- | --- |
| `/api/home` | `GET` | Public | Aggregated homepage trust metrics (`completedConsultations`, `verifiedDoctors`, `activeDepartments`, `satisfactionPercentage`, `ratingCount`) and verified testimonials | Proposed |
| `/api/doctors/featured` | `GET` | Public | Top-rated verified doctors for homepage discovery (`limit`) | Proposed |
| `/api/doctors` | `GET` | Public | **Challenge 04**: Compound query supporting `search`, `department`, `location`, `clinicId`, `condition`, `minFee`, `maxFee`, `mode`, `minRating`, `sort`, plus server-side `.skip()` / `.limit()` pagination (`page`, `limit`) | Proposed |
| `/api/doctors/suggestions` | `GET` | Public | Fast specialist/department autocomplete suggestions (`q`, `limit`) | Proposed |
| `/api/doctors/locations` | `GET` | Public | Distinct available clinic cities for location filtering | Proposed |
| `/api/doctors/:id` | `GET` | Public | Verified specialist public profile details (`id`, qualifications, clinic, fee, modes, stats) | Proposed |
| `/api/doctors/:id/related` | `GET` | Public | Related verified doctors in matching or complementary specialties | Proposed |

---

## 09. Consultation Slots

Services: `src/features/appointments/services/availability.service.ts`, `src/features/schedule/services/slot.service.ts`

| Endpoint | Method | Auth / Role | Purpose | Status |
| --- | --- | --- | --- | --- |
| `/api/doctors/:doctorId/availability` | `GET` | Public | Available open slots for a doctor on a given `date` and optional `mode` | Proposed |
| `/api/doctors/:doctorId/availability/:slotId` | `GET` | Public | Single slot validation details before booking review | Proposed |
| `/api/doctors/:doctorId/availability-summary` | `GET` | Public | Calendar monthly summary indicating dates with open availability (`year`, `month`, `mode`) | Proposed |
| `/api/slots` | `GET` | Authenticated (`operator`) | List authenticated doctor's own slots filtered by date range, mode, status, sort, pagination | Proposed |
| `/api/slots/summary` | `GET` | Authenticated (`operator`) | Summary metrics for operator schedule dashboard | Proposed |
| `/api/slots/:slotId` | `GET` | Authenticated (`operator`) | Fetch single owned slot details | Proposed |
| `/api/slots` | `POST` | Authenticated (`operator`, verified/approved) | Create slot (`date`, `startTime`, `endTime`, `consultationFee`, `consultationMode`). Server injects `doctorId`, `doctorName`, and `clinic` exclusively from JWT session; rejects overlaps (`409`) | Proposed |
| `/api/slots/:slotId` | `PATCH` | Authenticated (`operator`) | Update eligible slot (`409` if booked or overlapping) | Proposed |
| `/api/slots/:slotId` | `DELETE` | Authenticated (`operator`) | Delete unbooked slot (`409` if an appointment holds it) | Proposed |

---

## 10. Appointment Booking & Double-Booking Prevention (Challenge 02)

Service: `src/features/appointments/services/appointment.service.ts`

| Endpoint | Method | Auth / Role | Purpose | Status |
| --- | --- | --- | --- | --- |
| `/api/appointments` | `POST` | Authenticated (`patient`) | **Challenge 02**: Atomically checks and reserves consultation slot (`doctorId`, `slotId`, `consultationMode`, `symptoms`, `medicalHistory`). Rejects colliding `Confirmed` / active-hold bookings with **`409 Conflict`** cleanly. Computes authoritative fee and `reservationExpiresAt` server-side | Proposed |

---

## 11. Patient Appointment Management

Service: `src/features/appointments/services/appointment.service.ts`, `src/features/patient/services/patient.service.ts`

| Endpoint | Method | Auth / Role | Purpose | Status |
| --- | --- | --- | --- | --- |
| `/api/analytics/patient` | `GET` | Authenticated (`patient`) | Patient overview KPIs (upcoming, completed, pending payments, next appointment) | Proposed |
| `/api/appointments` | `GET` | Authenticated (`patient`) | Paginated patient appointments filtered by booking `status`, mode, search, sort | Proposed |
| `/api/appointments/:appointmentId` | `GET` | Authenticated (`patient`, owner only) | Detailed appointment view, hold expiration, doctor/clinic info, payment link | Proposed |
| `/api/appointments/:appointmentId/cancel` | `PATCH` | Authenticated (`patient`, owner only) | Cancel eligible `Pending` reservation (`409` if already paid/confirmed/expired) | Proposed |
| `/api/appointments/:appointmentId/meeting` | `GET` | Authenticated (`patient` or assigned `operator`) | Retrieve authorized video consultation link (`https:` validated) once confirmed | Proposed |

---

## 12. Operator Consultation Workflow

Service: `src/features/consultations/services/consultation.service.ts`

| Endpoint | Method | Auth / Role | Purpose | Status |
| --- | --- | --- | --- | --- |
| `/api/operator/appointments` | `GET` | Authenticated (`operator`) | Scheduled patients queue filtered by `date`, `status`, `progress`, `attendance`, `search`, pagination | Proposed |
| `/api/operator/appointments/summary` | `GET` | Authenticated (`operator`) | Daily queue summary metrics (`date=YYYY-MM-DD`) | Proposed |
| `/api/operator/appointments/:appointmentId` | `GET` | Authenticated (`operator`, owner only) | Full patient queue consultation workspace (patient history, symptom log, booking & progress status) | Proposed |
| `/api/operator/appointments/:appointmentId/attendance` | `PATCH` | Authenticated (`operator`, owner only) | Mark patient attendance (`Present`, `No-Show`, etc.) | Proposed |
| `/api/operator/appointments/:appointmentId/progress` | `PATCH` | Authenticated (`operator`, owner only) | Advance consultation progress (`Pending` -> `In-Progress` -> `Completed`) | Proposed |

---

## 13. Digital Prescriptions

Service: `src/features/prescriptions/services/prescription.service.ts`

| Endpoint | Method | Auth / Role | Purpose | Status |
| --- | --- | --- | --- | --- |
| `/api/appointments/:appointmentId/prescription` | `GET` | Authenticated (`patient` or assigned `operator`) | View digital prescription medicines, dosage schedule, advice, and issue metadata | Proposed |
| `/api/operator/appointments/:appointmentId/prescription/draft` | `PUT` | Authenticated (`operator`, owner only) | Save draft digital prescription before finalizing | Proposed |
| `/api/operator/appointments/:appointmentId/prescription` | `POST` | Authenticated (`operator`, owner only) | Issue final signed digital prescription for consultation | Proposed |
| `/api/appointments/:appointmentId/prescription/download` | `GET` | Authenticated (`patient` or assigned `operator`) | Authenticated PDF digital prescription download (`application/pdf`) | Proposed |

---

## 14. Consultation Notes

Services: `src/features/consultation-notes/services/consultation-notes.service.ts`, `src/features/prescriptions/services/prescription.service.ts`

| Endpoint | Method | Auth / Role | Purpose | Status |
| --- | --- | --- | --- | --- |
| `/api/appointments/:appointmentId/notes` | `GET` | Authenticated (`patient` or assigned `operator`) | List clinical notes and downloadable attachments for consultation | Proposed |
| `/api/operator/appointments/:appointmentId/notes` | `POST` | Authenticated (`operator`, owner only) | Save clinical consultation summary/follow-up notes | Proposed |
| `/api/operator/appointments/:appointmentId/notes/attachments` | `POST` | Authenticated (`operator`, owner only) | Upload downloadable consultation attachment document (`multipart/form-data`) | Proposed |
| `/api/operator/appointments/:appointmentId/notes/:noteId` | `DELETE` | Authenticated (`operator`, owner only) | Remove attachment note | Proposed |
| `/api/appointments/:appointmentId/notes/:noteId/download` | `GET` | Authenticated (`patient` or assigned `operator`) | Authenticated binary PDF/document download | Proposed |

---

## 15. Patient Reviews

Services: `src/features/reviews/services/review.service.ts`, `src/features/doctors/services/doctor.service.ts`

| Endpoint | Method | Auth / Role | Purpose | Status |
| --- | --- | --- | --- | --- |
| `/api/appointments/:appointmentId/review` | `POST` | Authenticated (`patient`, completed consultation only) | Submit star rating (`1`–`5`) and feedback comment (`409` on duplicate review) | Proposed |
| `/api/doctors/:id/reviews` | `GET` | Public | Paginated, sortable public reviews for specialist profile | Proposed |

---

## 16. Payments (SSLCommerz Sandbox)

Service: `src/features/payments/services/payment.service.ts`

| Endpoint | Method | Auth / Role | Purpose | Status |
| --- | --- | --- | --- | --- |
| `/api/payments/initiate` | `POST` | Authenticated (`patient`, owner only) | Initializes SSLCommerz Sandbox session for pending reservation (`Idempotency-Key` supported); server validates reservation ownership, expiry, and BDT amount; returns verified SSLCommerz `gatewayUrl` + transaction reference | Proposed |
| `/api/payments/status/:reference` | `GET` | Authenticated (`patient`, owner only) | Authoritative verification endpoint queried by `/success`, `/fail`, and `/cancel` callback pages (frontend never trusts URL query params as proof of payment) | Proposed |

> Server-only callback routes also required on Express: `POST /api/payments/sslcommerz/success`, `POST /api/payments/sslcommerz/fail`, `POST /api/payments/sslcommerz/cancel`, and `POST /api/payments/sslcommerz/ipn` (validating SSLCommerz `val_id` / transaction hash before transitioning appointment to `Confirmed` & payment to `Paid`, then redirecting browser cleanly to client `/success`, `/fail`, `/cancel`).

---

## 17. Financial History

Service: `src/features/payments/services/payment.service.ts`

| Endpoint | Method | Auth / Role | Purpose | Status |
| --- | --- | --- | --- | --- |
| `/api/payments/summary` | `GET` | Authenticated (`patient`) | Aggregated patient spend & transaction counts | Proposed |
| `/api/payments` | `GET` | Authenticated (`patient`) | Filtered, sorted, server-paginated patient payment records (`status`, `search`, date range) | Proposed |
| `/api/payments/:paymentId` | `GET` | Authenticated (`patient`, owner only) | Individual transaction details (`transactionId`, `bookingReference`, `paymentStatus`, `paidAt`, breakdown) | Proposed |

---

## 18. PDF Receipts & Invoices

Service: `src/features/payments/services/payment.service.ts`

| Endpoint | Method | Auth / Role | Purpose | Status |
| --- | --- | --- | --- | --- |
| `/api/payments/:paymentId/invoice` | `GET` | Authenticated (`patient`, owner only) | Structured invoice data (appointment details, doctor BMDC/registration number, BDT fee breakdown, confirmation metadata) for paid bookings | Proposed |
| `/api/payments/:paymentId/receipt` | `GET` | Authenticated (`patient`, owner only) | Authenticated PDF receipt binary stream (`Content-Type: application/pdf`, `Content-Disposition: attachment`); returns `403`/`409` if unpaid | Proposed |

---

## 19. Operator Analytics (Mandatory Challenge 01)

Service: `src/features/analytics/services/analytics.service.ts`

| Endpoint | Method | Auth / Role | Purpose | Status |
| --- | --- | --- | --- | --- |
| `/api/analytics/operator` | `GET` | Authenticated (`operator`) | **Challenge 01**: MongoDB aggregation pipeline using **`$match`**, **`$group`**, and **`$project`** resolved by authenticated JWT doctor ID to calculate total revenue, monthly appointment volume, consultation status splits, and average patient ratings (`dateFrom`, `dateTo`, `groupBy`) | Proposed |

---

## 20. Administrator Analytics

Service: `src/features/admin/services/adminAnalytics.service.ts`

| Endpoint | Method | Auth / Role | Purpose | Status |
| --- | --- | --- | --- | --- |
| `/api/admin/analytics` | `GET` | Authenticated (`admin`) | Platform-wide MongoDB aggregation returning total revenue, registered users breakdown, active appointments, top medical specialties, monthly revenue & user growth trends, and pending operational queue counts | Proposed |

---

## 21. Administrator Account Management

Service: `src/features/admin/services/adminUsers.service.ts`

| Endpoint | Method | Auth / Role | Purpose | Status |
| --- | --- | --- | --- | --- |
| `/api/admin/users` | `GET` | Authenticated (`admin`) | Paginated directory of platform accounts with role/status/search filters | Proposed |
| `/api/admin/users/:userId` | `GET` | Authenticated (`admin`) | Account profile & moderation summary | Proposed |
| `/api/admin/users/:userId/role` | `PATCH` | Authenticated (`admin`) | Update account role (`patient`/`operator`/`admin`), enforcing backend last-administrator protection (`409`) | Proposed |
| `/api/admin/users/:userId/status` | `PATCH` | Authenticated (`admin`) | Suspend or reactivate user account with moderation reason (`409` preventing self/last-admin suspension) | Proposed |

---

## 22. Administrator Appointment Monitoring

Service: `src/features/admin/services/adminAppointments.service.ts`

| Endpoint | Method | Auth / Role | Purpose | Status |
| --- | --- | --- | --- | --- |
| `/api/admin/appointments` | `GET` | Authenticated (`admin`) | Global paginated appointment monitor across doctors, patients, statuses, and modes | Proposed |
| `/api/admin/appointments/:appointmentId` | `GET` | Authenticated (`admin`) | Administrative appointment metadata & linked transaction summary (intentionally excludes private clinical symptoms & prescriptions) | Proposed |

---

## 23. Administrator Transaction Monitoring

Service: `src/features/admin/services/adminTransactions.service.ts`

| Endpoint | Method | Auth / Role | Purpose | Status |
| --- | --- | --- | --- | --- |
| `/api/admin/transactions` | `GET` | Authenticated (`admin`) | Platform payment ledger with transaction ID/reference search, status, amount range, and date filtering | Proposed |
| `/api/admin/transactions/:transactionId` | `GET` | Authenticated (`admin`) | Full transaction audit details & SSLCommerz gateway validation metadata (never leaks `store_passwd`) | Proposed |

---

## 24. Support Tickets & Contact

Services: `src/features/contact/services/contact.service.ts`, `src/features/admin/services/adminTickets.service.ts`

| Endpoint | Method | Auth / Role | Purpose | Status |
| --- | --- | --- | --- | --- |
| `/api/contact` | `POST` | Public (guest or authenticated) | Submit customer support request (`name`, `email`, `subject`, `message`, optional `Idempotency-Key`); returns verified backend `ticketReference` | Proposed |
| `/api/admin/tickets` | `GET` | Authenticated (`admin`) | Paginated support ticket queue (`status`, `category`, `search`, unresolved count metrics) | Proposed |
| `/api/admin/tickets/:ticketId` | `GET` | Authenticated (`admin`) | Support ticket details & history | Proposed |
| `/api/admin/tickets/:ticketId/status` | `PATCH` | Authenticated (`admin`) | Transition ticket status (`Open` -> `In Progress` -> `Resolved`) with optimistic/conflict handling | Proposed |

---

## 25. Saved Specialists / Wishlist

Service: `src/features/saved-specialists/services/saved-doctor.service.ts`

| Endpoint | Method | Auth / Role | Purpose | Status |
| --- | --- | --- | --- | --- |
| `/api/saved-specialists` | `GET` | Authenticated (`patient`) | Retrieve authenticated patient's bookmarked specialists list | Proposed |
| `/api/saved-specialists/:doctorId` | `PUT` | Authenticated (`patient`) | Idempotently bookmark specialist into patient's wishlist | Proposed |
| `/api/saved-specialists/:doctorId` | `DELETE` | Authenticated (`patient`) | Remove specialist from patient's wishlist | Proposed |

---

## 26. AI Health Assistant

Service: `src/features/ai-assistant/services/ai.service.ts` (detailed spec in `docs/ai-health-assistant-api-contract.md`)

| Endpoint | Method | Auth / Role | Purpose | Status |
| --- | --- | --- | --- | --- |
| `/api/ai/chat` | `POST` | Authenticated (`patient`) | Calls Google Gemini API strictly on Express server (`GEMINI_API_KEY` server-only), classifies safety/urgency (`routine`, `prompt`, `urgent`, `emergency`), matches real verified MongoDB departments & doctors, never diagnoses or logs private symptom text to shared logs | Proposed |

# CareSync Dashboard Architecture & Overview API Contract

**Frontend Step:** Client Step 09 of 20  
**Scope:** Private dashboard session restoration, role-based authorization, and future overview analytics endpoints.

---

## 1. Session Restoration & Authentication Persistence

All private dashboard routes (`/dashboard`, `/dashboard/profile`, `/dashboard/patient/*`, `/dashboard/operator/*`, `/dashboard/admin/*`) rely on secure **HttpOnly JWT cookies** managed exclusively by the Express.js backend.

### `GET /api/auth/me`
- **Credentials:** `withCredentials: true` (cookie-based JWT)
- **Success (`200 OK`):**
```json
{
  "success": true,
  "message": "Authenticated user retrieved.",
  "data": {
    "user": {
      "id": "66f1a2b3c4d5e6f7a8b9c0d1",
      "name": "Nusrat Jahan",
      "email": "nusrat@example.com",
      "profileImage": "https://i.ibb.co/example/avatar.jpg",
      "role": "patient",
      "accountStatus": "active",
      "verificationStatus": "verified",
      "createdAt": "2026-01-10T08:00:00.000Z",
      "updatedAt": "2026-03-15T10:30:00.000Z"
    }
  }
}
```
- **Unauthenticated (`401 Unauthorized`):** Frontend clears `["auth", "me"]`, `["profile"]`, `["operator-profile"]`, and `["saved-specialists"]` caches and redirects to `/login?returnTo=<safe-encoded-path>`.
- **Backend Unavailable (`Network Error` / `502` / `503` / `504`):** Frontend surfaces an explicit service-unavailable retry screen without assuming authentication or creating mock sessions.

---

## 2. Role Authorization Matrix

| Route Prefix | Allowed Roles | Unauthorized Authenticated Behavior |
| :--- | :--- | :--- |
| `/dashboard` | `patient`, `operator`, `admin` | Redirects to `/dashboard/{role}` |
| `/dashboard/profile` | `patient`, `operator`, `admin` | Available to all authenticated roles |
| `/dashboard/patient/*` | `patient` | Redirects to the user's own role dashboard |
| `/dashboard/operator/*` | `operator` | Redirects to the user's own role dashboard |
| `/dashboard/admin/*` | `admin` | Redirects to the user's own role dashboard |

> **Security Rule:** Frontend route guards improve UX, but the Express.js backend MUST enforce JWT verification and `role` authorization middleware on every `/api/*` endpoint.

---

## 3. Planned Role Overview Analytics Endpoints (Future Milestones)

In Step 09, Patient, Operator, and Admin overviews display live data where already integrated (Saved Specialists, Operator Verification Status, Account Status) and honest `"—"` structural placeholders for future modules.

### `GET /api/analytics/patient` (Planned — Step 12)
Returns `{ upcomingAppointmentsCount, completedAppointmentsCount, totalPaidAmount, savedSpecialistsCount }`.

### `GET /api/analytics/operator` (Planned — Steps 14–16)
Returns `{ verificationStatus, activeSlotsCount, todayQueueCount, completedConsultationsCount, monthlyEarnings }`.

### `GET /api/admin/analytics` (Planned — Steps 17–18)
Returns `{ totalUsers, pendingDoctorVerifications, activeDepartments, totalBookings, auditedTransactionsTotal, openSupportTickets }`.

---

## 4. Private Route SEO Policy

All `/dashboard/*` layouts and pages emit:
```ts
robots: { index: false, follow: false }
```
Preventing search engines from indexing private healthcare workspaces.

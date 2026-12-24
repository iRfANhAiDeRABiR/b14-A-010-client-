# CareSync Admin Management API Contract (Step 17)

This document defines the REST API contract consumed by the CareSync Administrator Workspace (`/dashboard/admin/*`) for User Governance, Doctor Application & Verification Review, and Medical Department Management.

All endpoints below require an authenticated administrator session via secure HttpOnly JWT cookie (`role === "admin"`). Requests from `patient`, `operator`, or unauthenticated callers must return `401 Unauthorized` or `403 Forbidden`.

---

## 1. User Management (`/api/admin/users`)

### `GET /api/admin/users`
Paginated list of registered platform users with search, role/status filtering, sorting, and optional overview counts.

- **Query Parameters**:
  - `search` (`string`, optional) — case-insensitive match against `name` or `email`
  - `role` (`"patient" | "operator" | "admin"`, optional)
  - `status` (`"active" | "suspended"`, optional)
  - `sort` (`"newest" | "oldest" | "name_asc" | "name_desc"`, default `"newest"`)
  - `page` (`number`, default `1`)
  - `limit` (`number`, default `10`)
- **Response (`200 OK`)**:
  ```json
  {
    "success": true,
    "message": "Users retrieved successfully",
    "data": [
      {
        "id": "usr_123",
        "name": "Dr. Farhana Rahman",
        "email": "farhana@caresync.example",
        "profileImage": null,
        "role": "operator",
        "accountStatus": "active",
        "createdAt": "2026-02-02T09:00:00.000Z"
      }
    ],
    "meta": { "page": 1, "limit": 10, "total": 42, "totalPages": 5 },
    "summary": {
      "totalUsers": 42,
      "patientCount": 30,
      "operatorCount": 10,
      "adminCount": 2,
      "suspendedCount": 1
    }
  }
  ```

### `GET /api/admin/users/:id`
Fetch inspection details for a specific user on demand.
- **Privacy Guarantee**: Must strictly omit `password`, password hashes, refresh/access tokens, payment secrets, patient symptom logs, and consultation clinical notes.
- **Response (`200 OK`)**: Returns `{ success: true, data: AdminUserDetails }`.

### `PATCH /api/admin/users/:id/role`
Update a user's platform role.
- **Request Body**: `{ "role": "patient" | "operator" | "admin" }`
- **Guard**: Backend must reject self-demotion when `req.user.id === :id` and `role !== "admin"` (`400` / `403`).

### `PATCH /api/admin/users/:id/status`
Suspend or reactivate a user account.
- **Request Body**: `{ "status": "active" | "suspended", "reason"?: string }`
- **Guards**:
  - Backend must reject self-suspension (`req.user.id === :id` with `status: "suspended"`).
  - Require non-empty `reason` when `status === "suspended"`.
  - When suspending an `operator`, restrict operator login/scheduling and exclude them from active public specialist discovery until reactivated.

---

## 2. Doctor Application & Verification (`/api/admin/doctors`)

CareSync enforces strict separation between three orthogonal clinical governance fields:
1. `applicationStatus`: `"pending" | "approved" | "rejected"`
2. `isVerified`: `boolean` (CareSync Verified Specialist trust seal)
3. `accountStatus`: `"active" | "suspended"`

### `GET /api/admin/doctors`
- **Query Parameters**:
  - `applicationStatus` (`"pending" | "approved" | "rejected"`, optional)
  - `search` (`string`, optional — name, email, registrationNumber, specialty)
  - `departmentId` (`string`, optional)
  - `isVerified` (`boolean`, optional)
  - `accountStatus` (`"active" | "suspended"`, optional)
  - `sort` (`"newest" | "oldest" | "name_asc" | "experience_desc"`)
  - `page`, `limit`
- **Response (`200 OK`)**: `{ success, data: AdminDoctorItem[], meta, summary: AdminDoctorSummary }`.

### `GET /api/admin/doctors/:id`
Full credential review payload (`DoctorReviewDetails`) including qualifications, treated conditions, clinic affiliation, rejection/resubmission history, and uploaded credential metadata (`documents`).

### `GET /api/admin/doctors/:id/documents/:documentId`
Protected binary download/preview endpoint for private medical registration certificates and degrees.
- Requires active `admin` authentication via HttpOnly cookie.
- Must stream binary bytes (`Content-Type: application/pdf | image/jpeg | image/png`).
- **Security**: Never return inline `text/html` or `image/svg+xml`; frontend rejects unsupported MIME types (`415`).

### `PATCH /api/admin/doctors/:id/approve`
- **Request Body**: `{ "reviewedChecklist": true }`
- Updates `applicationStatus` to `"approved"`, records `reviewedAt` and clearing `rejectionReason`. Returns updated `DoctorReviewDetails`. Return `409 Conflict` if already approved.

### `PATCH /api/admin/doctors/:id/reject`
- **Request Body**: `{ "reason": string }` (10–1000 characters)
- Updates `applicationStatus` to `"rejected"`, stores `rejectionReason`, clears `isVerified = false`, and returns updated `DoctorReviewDetails`.

### `PATCH /api/admin/doctors/:id/verify`
- **Request Body**: `{ "isVerified": boolean, "reason"?: string }`
- Toggles the public CareSync Verification Badge. Requires `applicationStatus === "approved"` (`409 Conflict` if pending or rejected).

---

## 3. Medical Department Management (`/api/admin/departments`)

### `GET /api/admin/departments`
- **Query Parameters**:
  - `search` (`string`, optional)
  - `isActive` (`boolean`, optional)
  - `sort` (`"name_asc" | "newest"`)
- **Response (`200 OK`)**: `{ success, data: AdminDepartment[], summary: AdminDepartmentSummary }`.

### `POST /api/admin/departments`
- **Request Body**: `{ "name": string, "slug": string, "description": string, "icon": string, "isActive": boolean }`
- Return `409 Conflict` if `name` or `slug` already exists.

### `PATCH /api/admin/departments/:id`
- **Request Body**: Partial `{ name, slug, description, icon, isActive }`.
- Return `409 Conflict` if updated `name` or `slug` collides with another department.

### `DELETE /api/admin/departments/:id`
- Permanently deletes an unused department.
- If active or historical doctors reference this department, backend must return `409 Conflict` with a descriptive message so admins can deactivate instead or reassign specialists first.

---

## 4. Platform Analytics (`/api/admin/analytics`) — Step 18 Proposed Contract

All analytics calculations MUST be aggregated server-side in MongoDB (`$match`, `$group`, `$project`). The client never downloads collections to compute totals.

### `GET /api/admin/analytics`
- **Query Parameters**:
  - `startDate` (`YYYY-MM-DD`, optional)
  - `endDate` (`YYYY-MM-DD`, optional)
  - `interval` (`"day" | "week" | "month"`, default `"month"`)
  - `timezone` (default `"Asia/Dhaka"`)
- **Definitions**:
  - **Verified Revenue**: Sums only verified `Paid` / `Successful` transactions within `[startDate, endDate]`; excludes Failed, Cancelled, Pending, Unpaid, and refunded payments.
  - **Total Registered Users**: Distinct lifetime user accounts (`_id`), never double-counting users whose roles changed.
  - **Active Appointments**: Currently valid `Pending` and `Confirmed` appointments (excludes `Completed` and `Cancelled`).
  - **Top Specialty**: Medical department with highest booking volume in the selected period (`null` when empty).
- **Response (`200 OK`)**:
  - `summary`: `{ totalRevenue, revenueChangePercent?, totalUsers, userGrowthPercent?, activeAppointments, activeAppointmentsDefinition?, totalDoctors, pendingDoctorApplications, unresolvedTickets, activeDepartments?, suspendedUsers?, currency }`
  - `topSpecialty`: `{ departmentId?, slug?, name, appointmentCount, percentage?, icon? } | null`
  - `revenueTrend`: `Array<{ period, label?, revenue, verifiedPayments }>`
  - `appointmentTrend`: `Array<{ period, label?, pending, confirmed, completed, cancelled, totalAppointments? }>`
  - `appointmentStatusDistribution`: `Array<{ status, count, percentage? }>`
  - `topSpecialties`: `Array<{ departmentId?, slug?, name, appointmentCount, percentage?, icon? }>`
  - `userGrowth`: `Array<{ period, label?, newUsers, newPatients?, newOperators?, approvedOperators? }> | null`

---

## 5. Global Appointment Monitoring (`/api/admin/appointments`) — Step 18

### `GET /api/admin/appointments`
- **Query Parameters**: `page`, `limit` (`10 | 20 | 50`), `search`, `status` (`Pending | Confirmed | Completed | Cancelled`), `paymentStatus` (`Paid | Unpaid`), `department`, `consultationType` (`Online | In-Person`), `startDate`, `endDate`, `sort` (`newest | oldest | date_asc | date_desc | fee_desc | fee_asc`).
- **Response (`200 OK`)**: `{ success, data: AdminAppointment[], meta, summary: { total, pending, confirmed, completed, cancelled } }`.
- **Privacy Guarantee**: Responses omit `symptoms`, `medicalHistory`, `consultationNotes`, `prescription`, and private video meeting links/tokens.

### `GET /api/admin/appointments/:id`
- Returns `AdminAppointmentDetails` with `timeline` events (`Booking created`, `Payment verified`, `Appointment confirmed`, `Consultation completed`, `Appointment cancelled`), service/total fees, and linked `transactionId`. Returns `404` when not found.

---

## 6. Transaction Auditing (`/api/admin/transactions`) — Step 18

### `GET /api/admin/transactions`
- **Query Parameters**: `page`, `limit`, `search`, `status` (`Successful | Pending | Failed | Cancelled | Refunded`), `gateway` (`SSLCommerz`), `minAmount`, `maxAmount`, `startDate`, `endDate`, `sort` (`newest | oldest | amount_desc | amount_asc`).
- **Response (`200 OK`)**: `{ success, data: AdminTransaction[], meta, summary: { totalVerifiedRevenue, successfulCount, pendingCount, failedCount, cancelledCount, refundedCount?, currency } }`.
- **Financial Security**: Strictly excludes SSLCommerz store passwords, gateway secrets, raw gateway payloads, and masked/full PANs or card security codes. No manual Mark Paid, refund, or delete mutations are exposed on the client.

### `GET /api/admin/transactions/:id`
- Returns `AdminTransactionDetails` including verified timestamps, fee breakdown, and `receiptAvailable`. Official receipt downloads reuse the verified Step 13 binary PDF endpoint (`GET /api/payments/:id/receipt`) strictly for verified `Paid` records.

---

## 7. Support Ticket Management (`/api/admin/tickets`) — Step 18 & Step 08 Integration

Tickets originate from public `POST /api/contact` submissions (`{ name, email, subject, message }`). Unauthenticated visitors only receive a confirmation token (`ticketId`, `status`, `createdAt`) and cannot list tickets.

### `GET /api/admin/tickets`
- **Query Parameters**: `page`, `limit`, `search`, `status` (`open | in-progress | resolved`), `startDate`, `endDate`, `sort` (`newest | oldest | updated_desc`).
- **Response (`200 OK`)**: `{ success, data: AdminSupportTicket[], meta, summary: { total, open, inProgress, resolved } }`. Unresolved count badge displays `summary.open + summary.inProgress`.

### `GET /api/admin/tickets/:id`
- Returns full `AdminSupportTicketDetails` including submitted `message` (rendered by client strictly as plain text without HTML injection) and `history` timestamps.

### `PATCH /api/admin/tickets/:id/status`
- **Request Body**: `{ "status": "open" | "in-progress" | "resolved", "note"?: string }`
- Returns `409 Conflict` if an invalid state transition or concurrent update occurred.

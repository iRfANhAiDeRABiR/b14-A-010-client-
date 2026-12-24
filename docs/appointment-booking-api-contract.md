# CareSync Appointment Booking & Slot Collision API Contract

**Frontend Step:** Client Step 10 of 20  
**Assignment Challenge:** Mandatory Technical Challenge 02 — Slot Collision & Double-Booking Prevention  
**Frontend Services:**
- `src/features/appointments/services/availability.service.ts`
- `src/features/appointments/services/appointment.service.ts`

**Protected Patient Routes:**
- `/book/[doctorId]` (optional `?slotId=<slotId>`) — `robots: noindex, nofollow`
- `/booking/[appointmentId]` — `robots: noindex, nofollow`

---

## 1. Independent Status Architecture

CareSync maintains **three separate status fields** on every appointment document. They MUST NEVER be collapsed into a single status string.

| Field | Allowed Values | Initial Reservation | After Verified Payment | During Visit | Completed | Cancelled Unpaid |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `appointmentStatus` | `Pending` \| `Confirmed` \| `Completed` \| `Cancelled` | `Pending` | `Confirmed` | `Confirmed` | `Completed` | `Cancelled` |
| `paymentStatus` | `Paid` \| `Unpaid` | `Unpaid` | `Paid` | `Paid` | `Paid` | `Unpaid` |
| `consultationProgress` | `Pending` \| `In-Progress` \| `Completed` | `Pending` | `Pending` | `In-Progress` | `Completed` | `Pending` |

---

## 2. Timezone & Monetary Conventions

- **Timezone:** All calendar date queries (`YYYY-MM-DD`) and schedule displays operate in **`Asia/Dhaka` (UTC+06:00)**. Slot timestamps (`startAt`, `endAt`, `reservationExpiresAt`, `serverTime`) are transmitted as ISO-8601 UTC or offset timestamps (`+06:00`).
- **Currency & Pricing:** Displayed fees are formatted in BDT (`৳`). The backend MUST derive `consultationFee` and payment totals strictly from the authoritative MongoDB slot/doctor record (never from request bodies or query parameters). Recommended backend storage is integer minor units (poisha) or exact decimal, serialized as numeric BDT with `"currency": "BDT"`.

---

## 3. Endpoints

### 3.1 `GET /api/doctors/:doctorId`
Returns the public verified doctor profile, supported `consultationModes`, qualifications, clinic details, and base `consultationFee`. Returns `404` if missing, inactive, or unverified/unavailable.

---

### 3.2 `GET /api/doctors/:doctorId/availability`
- **Query Parameters:** `date=YYYY-MM-DD` (in `Asia/Dhaka`), `mode=Online|In-Person` (optional)
- **Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Availability retrieved successfully",
  "data": [
    {
      "id": "slot_6700abcd",
      "doctorId": "doc_67001234",
      "clinicId": "clinic_01",
      "clinicName": "Square Hospitals Ltd.",
      "clinicAddress": "18/F Bir Uttam Qazi Nuruzzaman Sarak, Panthapath, Dhaka",
      "startAt": "2026-12-27T10:00:00+06:00",
      "endAt": "2026-12-27T10:30:00+06:00",
      "consultationMode": "Online",
      "consultationFee": 1200,
      "status": "available"
    }
  ],
  "meta": {
    "date": "2026-12-27",
    "timezone": "Asia/Dhaka",
    "nextAvailableDate": "2026-12-27"
  }
}
```

---

### 3.3 `GET /api/doctors/:doctorId/availability/:slotId`
Resolves a preselected `?slotId=` link from `/doctors/[id]` without assuming today's date.

- **Validation:** Backend verifies `slotId` belongs to `:doctorId` and returns its live status (`available | booked | expired | unavailable`).
- **Response (`200 OK`):** `{ "success": true, "data": <AppointmentSlot> }`
- **Errors:** `404` when slot does not exist or belongs to a different doctor.

---

### 3.4 `POST /api/appointments`
Creates a temporary **Pending / Unpaid** reservation for the authenticated patient.

- **Auth:** Required (`role === "patient"` via HttpOnly JWT cookie). Operators/Admins receive `403`.
- **Required Header:** `Idempotency-Key: <unique-client-uuid>`
- **Request Body (`application/json`):**
```json
{
  "slotId": "slot_6700abcd",
  "symptoms": "Persistent mild chest tightness during brisk walking over the last week.",
  "medicalHistory": "Mild hypertension managed with lifestyle changes."
}
```
> **Security Rule:** The client MUST NOT send `patientId`, `doctorId`, `consultationFee`, `amount`, `appointmentStatus`, or `paymentStatus`. All authoritative identity, schedule, and fee values MUST be resolved server-side.

- **Success (`201 Created`):**
```json
{
  "success": true,
  "message": "Appointment reserved successfully",
  "data": {
    "id": "apt_6701efgh",
    "appointmentReference": "CS-APT-849201",
    "slotId": "slot_6700abcd",
    "doctor": {
      "id": "doc_67001234",
      "name": "Dr. Ayesha Rahman",
      "departmentName": "Cardiology",
      "clinicName": "Square Hospitals Ltd.",
      "clinicCity": "Dhaka"
    },
    "appointmentStatus": "Pending",
    "paymentStatus": "Unpaid",
    "consultationProgress": "Pending",
    "consultationMode": "Online",
    "consultationFee": 1200,
    "currency": "BDT",
    "startAt": "2026-12-27T10:00:00+06:00",
    "endAt": "2026-12-27T10:30:00+06:00",
    "reservationExpiresAt": "2026-12-27T04:10:00.000Z",
    "serverTime": "2026-12-27T04:00:00.000Z"
  }
}
```

- **Slot Collision Conflict (`409 Conflict`):**
```json
{
  "success": false,
  "message": "This appointment slot is no longer available",
  "error": {
    "code": "SLOT_ALREADY_BOOKED"
  }
}
```
Supported conflict codes handled by the frontend:
- `SLOT_ALREADY_BOOKED`
- `SLOT_UNAVAILABLE`
- `SLOT_ON_HOLD`
- `RESERVATION_EXPIRED`
- `SCHEDULE_CHANGED`

---

### 3.5 `GET /api/appointments/:id`
Restores authoritative appointment status on `/booking/[appointmentId]` across page reloads and countdown expiry reconciliation.

- **Auth:** Required (`role === "patient"` AND `appointment.patientId === req.user.id`).
- **Errors:** `401` unauthenticated, `403` non-owner / wrong role, `404` invalid ID.
- **Response (`200 OK`):** Same `AppointmentRecord` payload including fresh `serverTime`, `appointmentStatus`, `paymentStatus`, `consultationProgress`, and `reservationExpiresAt`.

---

### 3.6 `PATCH /api/appointments/:id/cancel`
Cancels an eligible unpaid `Pending` reservation owned by the authenticated patient and releases the slot.

- **Auth:** Required (`role === "patient"` AND owner).
- **Eligibility:** Allowed ONLY when `appointmentStatus === "Pending"` and `paymentStatus === "Unpaid"`.
- **Conflict (`409`):** Reject if payment was already verified (`Paid` / `Confirmed`) or consultation is `Completed`.
- **Response (`200 OK`):** Updated `AppointmentRecord` with `appointmentStatus: "Cancelled"`, `paymentStatus: "Unpaid"`, `cancelledAt`.

---

### 3.7 Future Payment Integration Boundary — `POST /api/payments/initiate` (Client Step 11)
- **Auth:** Required (`role === "patient"` AND owner of `appointmentId`).
- **Request Body:** `{ "appointmentId": "apt_6701efgh" }`
- **Behavior:** Backend validates reservation is `Pending`, `Unpaid`, and `now < reservationExpiresAt`, computes authoritative BDT amount from MongoDB, initializes SSLCommerz sandbox session using server-only store credentials, and returns gateway redirect URL.

---

## 4. Mandatory Technical Challenge 02 — Backend Collision Protection Requirements

Frontend availability checks and button disabling improve UX, **but database-level concurrency safety MUST be enforced by the Express.js + MongoDB backend**:

1. Verify authenticated patient identity from the HttpOnly JWT cookie.
2. Verify doctor eligibility (`active`, `verified`, non-suspended).
3. Verify the requested `slotId` belongs to the specified doctor.
4. Verify the slot's `startAt` is strictly in the future.
5. Check existing `Confirmed` appointments for the same doctor, date, and time interval.
6. Check active non-expired `Pending` unpaid reservations for the same slot.
7. Check overlapping time intervals (`startAt < existing.endAt && endAt > existing.startAt`) for the same doctor.
8. Atomically reserve the selected slot (MongoDB conditional `findOneAndUpdate` and/or replica-set transaction).
9. Prevent multiple active bookings for the same slot via unique partial index (e.g., unique on `{ doctorId, startAt }` where `appointmentStatus in ["Pending", "Confirmed"]` and unexpired).
10. Use MongoDB constraints and transactions so simultaneous requests cannot race past read-then-write checks.
11. Return `HTTP 409 Conflict` with a documented conflict code (`SLOT_ALREADY_BOOKED`, `SLOT_ON_HOLD`, etc.).
12. Release expired or cancelled unpaid reservations safely via background sweep or atomic compare-and-set on reservation expiry.
13. Prevent an older expired hold cleanup from accidentally releasing a newer active hold (match by `activeReservationId` / `version`).
14. Validate verified payment before transitioning `appointmentStatus` to `Confirmed` and `paymentStatus` to `Paid`.
15. Enforce patient-scoped `Idempotency-Key` deduplication: return the existing reservation for identical retries and reject incompatible key reuse.

---

## 5. Frontend Cache Invalidation Rules

- **After `POST /api/appointments` success:** Seed `["appointment-detail", appointment.id]`; invalidate `["doctor-availability", doctorId]`, `["doctor-availability-summary", doctorId]`, and `["appointments"]`.
- **After `POST /api/appointments` HTTP 409 conflict:** Invalidate `["doctor-availability", doctorId]` and `["doctor-availability-summary", doctorId]`; preserve in-memory `symptoms` and `medicalHistory`; clear `slotId` and return to Step 1.
- **After `PATCH /api/appointments/:id/cancel` success:** Update `["appointment-detail", id]`; invalidate `["doctor-availability", doctorId]`, `["doctor-availability-summary", doctorId]`, and `["appointments"]`.
- **On logout / account switch / session expiry:** Remove all `["appointments"]` and `["appointment-detail"]` queries to prevent cross-account medical data exposure.

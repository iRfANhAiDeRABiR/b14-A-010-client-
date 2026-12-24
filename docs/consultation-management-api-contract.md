# CareSync Consultation Management, Attendance & Meeting API Contract

**Frontend Step:** Client Step 15 of 20  
**Protected Route (`robots: noindex, nofollow`):** `/dashboard/operator/queue/[appointmentId]`  
**Service:** `src/features/consultations/services/consultation.service.ts`

---

## 1. Independent Status Architecture

CareSync maintains four strictly independent status fields:

- **`appointmentStatus`:** `"Pending" | "Confirmed" | "Completed" | "Cancelled"`
- **`paymentStatus`:** `"Paid" | "Unpaid"`
- **`attendance`:** `"Not Marked" | "Present" | "Absent"`
- **`consultationProgress`:** `"Pending" | "In-Progress" | "Completed"`

---

## 2. Attendance Management

`PATCH /api/operator/appointments/:id/attendance`

- **Payload:** `{ "attendance": "Present" | "Absent", "version"?: number | string }`
- **Rules:**
  - Reject with `403` if caller is not the assigned verified operator.
  - Reject with `409` if appointment is `Cancelled` or locked historical record (`canMarkAttendance === false`), or if concurrent `version` check mismatches.
  - Recording `"Absent"` does NOT automatically cancel or refund the appointment.

---

## 3. Consultation Progress Transitions

`PATCH /api/operator/appointments/:id/progress`

- **Payload:** `{ "consultationProgress": "In-Progress" | "Completed", "version"?: number | string }`
- **Mandatory Transitions:**
  - `Pending -> In-Progress`: requires `appointmentStatus === "Confirmed"`, `paymentStatus === "Paid"`, `consultationProgress === "Pending"`, and non-`Absent` attendance (`409` if already started or ineligible). Records server `startedAt`.
  - `In-Progress -> Completed`: rejects invalid skips (such as `Pending -> Completed`) with `409`. Atomically updates `consultationProgress = "Completed"`, `appointmentStatus = "Completed"`, and `completedAt = now`, unlocking post-visit patient review eligibility.

---

## 4. Protected Online Consultation Access

`GET /api/appointments/:id/meeting`

- Authorizes either the assigned patient OR the assigned verified operator (`403` otherwise).
- Returns `{ available, status, meetingUrl, providerName, availableFrom, message }`.
- Frontend strictly enforces HTTPS (`https:`) destination validation before opening links (`noopener,noreferrer`).

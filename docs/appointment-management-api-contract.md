# CareSync Patient Appointment Management API Contract

Status: Frontend Integration Contract (Client Step 12)

## 1. List Patient Appointments (Paginated & Filtered)

`GET /api/appointments`

### Query Parameters

- `group`: `"all" | "upcoming" | "pending_payment" | "completed" | "cancelled"` (default `"all"`)
- `search`: optional string matching doctor name, specialty/department, or `appointmentReference`
- `status`: `"Pending" | "Confirmed" | "Completed" | "Cancelled"`
- `paymentStatus`: `"Paid" | "Unpaid"`
- `mode`: `"Online" | "In-Person"`
- `dateFrom`, `dateTo`: `YYYY-MM-DD` evaluated against appointment schedule in `Asia/Dhaka`
- `sort`: `"upcoming" | "recent" | "oldest"` (default `"upcoming"`)
- `page`: positive integer (default `1`)
- `limit`: positive integer (default `10`, capped on server e.g. `<= 50`)

### Authorization & Pagination Rules

- Strictly scoped to `patientId === req.user.id`.
- Server applies MongoDB filtering, sorting, counting (`total`), `.skip((page - 1) * limit)`, and `.limit(limit)`.
- Returns `meta` (`page`, `limit`, `total`, `totalPages`, `hasNextPage`, `hasPrevPage`) plus `counts` (`all`, `upcoming`, `pending_payment`, `completed`, `cancelled`) for segmented tab badges.

## 2. Get Single Appointment Details

`GET /api/appointments/:id`

- Verifies `appointment.patientId === req.user.id` (`403 Forbidden` if another patient, `404 Not Found` if missing).
- Includes lifecycle timestamps when recorded (`createdAt`, `paidAt`, `confirmedAt`, `startedAt`, `completedAt`, `cancelledAt`, `prescriptionIssuedAt`), `reservationExpiresAt`, `serverTime`, `paymentProcessing`, `hasPrescription`, `hasConsultationNotes`, `hasReview`, `review`, `canCancel`, `canJoin`, `canReview`, clinic address/coordinates, and `arrivalInstructions`.
- Never embeds unverified or sensitive host credentials directly inside list responses.

## 3. Cancel Eligible Pending Appointment

`PATCH /api/appointments/:id/cancel`

- Verifies `appointment.patientId === req.user.id`.
- Only permits cancellation when `appointmentStatus === "Pending"`, `paymentStatus === "Unpaid"`, `!paymentProcessing`, and `consultationProgress === "Pending"`.
- Returns `409 Conflict` if payment has already completed, appointment is already `Confirmed` / `Completed` / `Cancelled`, or consultation is `In-Progress`.
- Atomically marks `appointmentStatus = "Cancelled"`, sets `cancelledAt`, and releases the booked `ConsultationSlot` back to open availability (`bookedCount` / `isBooked` transition inside transaction).

## 4. Verify & Access Online Consultation Room

`GET /api/appointments/:id/meeting`

- Verifies `appointment.patientId === req.user.id`.
- Verifies `consultationMode === "Online"`, `appointmentStatus === "Confirmed"`, `paymentStatus === "Paid"`, and join-window readiness.
- Returns `{ available, status, meetingUrl, providerName, availableFrom, message }`.
- Frontend strictly enforces `https://` protocol validation (`isSafeMeetingUrl`) before opening `meetingUrl` in a new tab (`noopener,noreferrer`).

## Live Status Synchronization Note

- Patient appointment list and detail views currently use **controlled 8-second visible-tab polling** via TanStack Query (`refetchInterval` active only while `document.visibilityState === "visible"` and non-terminal appointments exist; polling stops immediately on `Cancelled` or completed+prescription states and on errors).
- Contract fields are compatible with future WebSocket / Server-Sent Events push invalidation.

# CareSync Operator Patient Queue API Contract

**Frontend Step:** Client Step 15 of 20  
**Protected Route (`robots: noindex, nofollow`):** `/dashboard/operator/queue`  
**Service:** `src/features/consultations/services/consultation.service.ts`

---

## 1. Security & Operator Ownership Rules

- All `/api/operator/appointments*` routes require an authenticated `HttpOnly` JWT session with `role === "operator"` (`401` when unauthenticated, `403` for patients, admins, suspended accounts, or unapproved doctor applications).
- Backend MUST resolve the authenticated `doctorId` exclusively from `req.user.id` / verified operator profile — NEVER trust a `doctorId` supplied via query string or JSON body.
- Patient queue list responses MUST return minimized patient card fields (`id`, `name`, `profileImage`, `appointmentReference`, times, status flags) and omit full symptoms, clinical medical histories, prescriptions, password hashes, or financial tokens.

---

## 2. Endpoints

### 2.1 `GET /api/operator/appointments`
- **Query Params:** `date` (`YYYY-MM-DD`, evaluated in `Asia/Dhaka`), `dateFrom`, `dateTo`, `search` (patient name or booking reference), `appointmentStatus`, `consultationProgress` (`Pending | In-Progress | Completed`), `attendance` (`Not Marked | Present | Absent`), `mode` (`Online | In-Person`), `sort` (`earliest`), `page`, `limit`.
- **Ordering:** Chronological by slot start time (`startAt` ascending), optionally attaching `queuePosition` if computed authoritatively on server.
- **Response Shape:** `{ success, message, data: OperatorAppointmentQueueItem[], meta: PaginationMeta, summary?: OperatorQueueSummary }`.

### 2.2 `GET /api/operator/appointments/summary?date=YYYY-MM-DD`
- **Response:**
```json
{
  "success": true,
  "data": {
    "date": "2026-12-28",
    "scheduledCount": 6,
    "presentCount": 3,
    "inProgressCount": 1,
    "completedCount": 2,
    "absentCount": 1,
    "waitingCount": 1,
    "remainingCount": 4
  }
}
```
- Totals MUST reflect the full day's dataset across `Asia/Dhaka`, never only the active paginated slice.

### 2.3 `GET /api/operator/appointments/:id`
- Verifies `appointment.doctorId === verifiedDoctorId` (`403` if owned by a different doctor, `404` if missing).
- Returns patient symptoms verbatim, patient-provided medical history, explicitly authorized `previousVisits`, saved clinical notes summary, independent statuses (`appointmentStatus`, `paymentStatus`, `consultationProgress`, `attendance`), lifecycle timestamps, record `version`, and fine-grained `permissions` flags.

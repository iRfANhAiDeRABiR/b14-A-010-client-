# CareSync Operator Schedule Management API Contract

**Frontend Step:** Client Step 14 of 20  
**Related Challenge:** Mandatory Technical Challenge 02 — Slot Collision & Double-Booking Prevention  
**Frontend Service:** `src/features/schedule/services/slot.service.ts`  
**Protected Route (`robots: noindex, nofollow`):** `/dashboard/operator/slots`

---

## 1. Security, Identity Injection & Authorization Rules

All `/api/slots*` endpoints protect doctor scheduling operations using `HttpOnly` JWT middleware (`role === "operator"`).

### Mandatory 20 Backend Responsibilities

1. Validate operator JWT authentication (`401 Unauthorized` when absent/expired).
2. Restrict `/api/slots*` schedule mutation routes to verified `"operator"` accounts (`403 Forbidden` for patients or admins trying to create via operator routes).
3. Resolve `doctorId` solely from `req.user.id` / authenticated doctor mapping — NEVER trust `doctorId` sent in query or request bodies.
4. Inject `doctorName` from trusted database user/profile records.
5. Inject `clinicId` and `clinicName` from trusted operator profile/clinic records (when mode is `"In-Person"` or affiliated clinic exists).
6. Require approved application eligibility (`applicationStatus === "approved"` and `canManageSlots !== false`), returning `403` when pending, rejected, or unsubmitted.
7. Reject suspended accounts (`accountStatus === "suspended"`) with `403`.
8. Validate `date` (`YYYY-MM-DD`, valid calendar date, non-past in `Asia/Dhaka`).
9. Validate `startTime` and `endTime` (`HH:mm`, same-day non-overnight `startTime < endTime`, future time when today in Dhaka).
10. Validate `consultationFee` (`>= 0`, finite number in `BDT`, matching business upper limits) and `consultationMode` (`"In-Person" | "Online"` supported by the doctor's profile).
11. Reject exact duplicate slots (`startAt === existing.startAt && endAt === existing.endAt`).
12. Reject partial time overlaps (`existingStart < newEnd && existingEnd > newStart`) across ALL modes (`Online` + `In-Person` cannot overlap) and clinics for the same doctor.
13. Reject fully contained / enclosing time overlaps.
14. Allow adjacent non-overlapping back-to-back slots (e.g., `10:00–10:30` followed by `10:30–11:00`).
15. Prevent concurrent conflicting slot creation using database-level atomic concurrency protection.
16. Reject unauthorized editing (`403` if slot belongs to another doctor, `409` if `status !== "available"`).
17. Exclude the edited `:id` from self-conflict checks when updating via `PATCH /api/slots/:id`.
18. Prevent deleting actively `held` or `booked` slots (`DELETE /api/slots/:id` -> `409 SLOT_ALREADY_BOOKED` / `SLOT_ON_HOLD`).
19. Store authoritative `startAt` and `endAt` timestamps consistently in **UTC ISO-8601**, interpreting doctor-entered `YYYY-MM-DD` + `HH:mm` strictly in **`Asia/Dhaka` (`UTC+06:00`)**.
20. Return HTTP `409 Conflict` with standardized codes (`SLOT_OVERLAP`, `SLOT_ALREADY_EXISTS`, `SLOT_ALREADY_BOOKED`, `SLOT_ON_HOLD`, `SLOT_NO_LONGER_EDITABLE`, `SCHEDULE_CHANGED`) and ensure public `GET /api/doctors/:doctorId/availability` immediately reflects updates.

### Concurrency Protection Note

> [!IMPORTANT]
> A sequential `findOne` overlap check followed by `insertOne` is **NOT concurrency-safe** under parallel requests. The Express backend MUST perform slot creation/resizing inside a MongoDB transaction (`withTransaction`) or atomic serializable doctor-schedule lock / unique interval guard so two concurrent tabs cannot both succeed on overlapping intervals.

---

## 2. Endpoints

### 2.1 `GET /api/slots` (Range-Based Calendar & Paginated List)
- **Query Params:** `date`, `dateFrom`, `dateTo`, `consultationMode`, `status`, `sort` (`earliest | latest | fee_asc | fee_desc`), `page`, `limit` (`<= 200` for full visible calendar month/week ranges; `10 | 20 | 50` for list pagination).
- **Date Filtering:** `date`, `dateFrom`, and `dateTo` are inclusive calendar bounds evaluated in `Asia/Dhaka`.
- **Privacy:** Never embed patient clinical symptoms, medical history, or prescriptions inside general schedule objects.

### 2.2 `GET /api/slots/summary`
- **Query Params:** optional `dateFrom`, `dateTo` matching the active reporting range.
- **Response:**
```json
{
  "success": true,
  "data": {
    "todaySlots": 8,
    "availableSlots": 18,
    "bookedSlots": 12,
    "upcomingConsultations": 10
  }
}
```

### 2.3 `GET /api/slots/:id`
- Enforces `slot.doctorId === verifiedDoctorId` (`403` / `404`).

### 2.4 `POST /api/slots`
- **Request Body:**
```json
{
  "date": "2026-12-28",
  "startTime": "09:00",
  "endTime": "09:30",
  "consultationFee": 1200,
  "consultationMode": "Online"
}
```
- **Error Responses:** `400/422` validation failure, `401` unauthenticated, `403` ineligible/unapproved/suspended doctor, `409` (`SLOT_OVERLAP` | `SLOT_ALREADY_EXISTS`).

### 2.5 `PATCH /api/slots/:id`
- **Request Body:** Same editable fields (`date`, `startTime`, `endTime`, `consultationFee`, `consultationMode`).
- Excludes `:id` from collision checks; returns `409` if slot became `held` or `booked` while editing or if new interval overlaps another active slot.

### 2.6 `DELETE /api/slots/:id`
- Verifies ownership (`403`) and ensures slot is `available` (`409` if `held` or `booked`). Never deletes associated patient appointment records.

### 2.7 Public Separation
- Doctor management strictly uses `GET /api/slots*` (operator JWT).
- Public patient booking discovery strictly uses `GET /api/doctors/:doctorId/availability` and `GET /api/doctors/:doctorId/availability-summary`.

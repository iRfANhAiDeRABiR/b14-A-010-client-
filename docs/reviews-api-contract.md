# CareSync Patient Reviews & Feedback API Contract

Status: Frontend Integration Contract (Client Step 12)

## Endpoint

`POST /api/appointments/:appointmentId/review`

## Authentication & Eligibility Rules

- Requires authenticated `HttpOnly` JWT session with role `"patient"`.
- Verifies that `appointment.patientId === req.user.id` (`403 Forbidden` if another patient, `404 Not Found` if appointment does not exist).
- Requires `appointment.appointmentStatus === "Completed"` before accepting a review (`400 Bad Request` / `409 Conflict` otherwise).
- Enforces **strict one-review-per-appointment** uniqueness (`409 Conflict` if a review already exists for `:appointmentId`).

## Request Payload

```json
{
  "rating": 5,
  "comment": "Clear explanation of test results and helpful follow-up plan."
}
```

### Validation Rules

- `rating`: required integer `1..5`.
- `comment`: optional string; whitespace trimmed; maximum `1000` characters.

## Response Payload

```json
{
  "success": true,
  "message": "Review submitted successfully",
  "data": {
    "id": "rev-101",
    "appointmentId": "apt-101",
    "doctorId": "doc-1",
    "rating": 5,
    "comment": "Clear explanation of test results and helpful follow-up plan.",
    "createdAt": "2026-12-20T12:00:00.000Z"
  }
}
```

## Side Effects & Cache Invalidation

1. Persist review linked to `appointmentId`, `patientId`, and `doctorId`.
2. Set `hasReview = true` / embed summary on `AppointmentRecord`.
3. Atomically recompute doctor `ratingAverage` and `ratingCount` inside the database so public endpoints (`GET /api/doctors`, `GET /api/doctors/:id`, `GET /api/doctors/:id/reviews`) immediately display verified ratings.

# CareSync Patient Dashboard Analytics API Contract

Status: Frontend Integration Contract (Client Step 12)

## Endpoint

`GET /api/analytics/patient`

## Authentication & Authorization

- Requires a verified `HttpOnly` JWT session cookie.
- Restricted to authenticated users whose verified role is `"patient"` (or `"admin"` only when explicitly scoped by admin tooling; patient frontend expects own-user scope).
- The Express backend MUST derive patient identity solely from `req.user.id` and MUST NOT accept `patientId` or `userId` overrides from query params.
- Returns `401 Unauthorized` when unauthenticated and `403 Forbidden` when role mismatches.

## Response Shape

```json
{
  "success": true,
  "message": "Patient analytics loaded",
  "data": {
    "upcomingAppointments": 3,
    "completedAppointments": 2,
    "totalPaidAmount": 4400,
    "savedSpecialists": 4,
    "pendingPayments": 1,
    "nextAppointment": {
      "id": "apt-101",
      "appointmentReference": "CS-APT-2026-0101",
      "slotId": "slot-101",
      "doctor": {
        "id": "doc-1",
        "name": "Dr. Ayesha Rahman",
        "departmentName": "Cardiology",
        "profileImage": "https://...",
        "qualifications": ["MBBS", "FCPS"],
        "isVerified": true
      },
      "appointmentStatus": "Confirmed",
      "paymentStatus": "Paid",
      "consultationProgress": "Pending",
      "consultationMode": "Online",
      "consultationFee": 1500,
      "currency": "BDT",
      "startAt": "2026-12-26T04:00:00.000Z",
      "endAt": "2026-12-26T04:30:00.000Z",
      "hasPrescription": false,
      "hasConsultationNotes": false,
      "hasReview": false,
      "canCancel": false,
      "canJoin": true,
      "canReview": false
    },
    "upcomingList": [],
    "recentAppointments": []
  }
}
```

## Backend Integrity Rules

1. `totalPaidAmount` MUST aggregate only verified `Paid` payment/appointment records belonging to `req.user.id` — never compute from unpaid reservations or client-submitted totals.
2. `upcomingAppointments` counts active future or pending-confirmation appointments (`Pending` unpaid within window or `Confirmed`).
3. `pendingPayments` counts unpaid `Pending` reservations whose hold has not expired.
4. `nextAppointment` is the earliest chronological active appointment (`Confirmed` first, or next valid upcoming `Pending`).
5. Never fabricate placeholder growth percentages, satisfaction deltas, or synthetic records in backend responses.

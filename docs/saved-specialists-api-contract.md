# CareSync — Saved Specialists (Wishlist) API Contract

This document defines the HTTP contract for the **Optional Distinction Requirement: Saved Specialists / Wishlist**, consumed by `SaveDoctorButton`, `useSavedDoctors`, `useToggleSavedDoctor`, and `/dashboard/patient/saved`.

- **Client Proxy Base:** `/api` (`withCredentials: true`, HttpOnly JWT cookie)
- **Authorization:** Authenticated **Patient (`role: "patient"`)** only.
  - Unauthenticated requests MUST return `401 Unauthorized`.
  - Authenticated `operator` or `admin` requests MUST return `403 Forbidden`.
- **Identity Derivation:** The patient ID MUST be derived exclusively from the verified JWT session cookie on the server. The client NEVER sends a trusted `patientId` in URLs or request bodies.

---

## 1. Retrieve Authenticated Patient's Saved Specialists

`GET /api/saved-specialists`

Returns all currently eligible saved specialists for the signed-in patient, ordered by most recently saved (`savedAt: -1`).

### Expected Response (`200 OK`)

```json
{
  "success": true,
  "message": "Saved specialists retrieved successfully",
  "data": [
    {
      "id": "67a1b2c3d4e5f67890123456",
      "fullName": "Dr. Farhana Rahman",
      "professionalTitle": "Senior Consultant Cardiologist",
      "profileImage": "https://res.cloudinary.com/caresync/image/upload/v1/doctors/farhana.jpg",
      "department": {
        "id": "67a1b2c3d4e5f67890123001",
        "name": "Cardiology",
        "slug": "cardiology"
      },
      "qualifications": ["MBBS", "MD (Cardiology)", "FCPS"],
      "experience": 14,
      "clinic": {
        "id": "67a1b2c3d4e5f67890123101",
        "name": "United Heart & Vascular Care",
        "city": "Dhaka"
      },
      "consultationFee": 1500,
      "consultationModes": ["In-Person", "Online"],
      "averageRating": 4.9,
      "totalReviews": 128,
      "isVerified": true,
      "savedAt": "2026-12-24T16:10:00.000Z"
    }
  ]
}
```

---

## 2. Save a Specialist (Idempotent)

`PUT /api/saved-specialists/:doctorId`

Adds `:doctorId` to the authenticated patient's MongoDB saved specialists collection.

### Expected Response (`200 OK`)

```json
{
  "success": true,
  "message": "Specialist saved successfully",
  "data": {
    "doctorId": "67a1b2c3d4e5f67890123456",
    "saved": true
  }
}
```

### Idempotency & Duplicate Prevention
- Enforce a unique compound MongoDB index `{ patientId: 1, doctorId: 1 }` with `{ unique: true }` and perform an upsert (`updateOne(..., { upsert: true })`).
- Repeated `PUT` requests for an already-saved doctor MUST succeed idempotently without creating duplicate records or returning `409`.
- Return `404 Not Found` if `:doctorId` does not reference an eligible public doctor profile.

---

## 3. Remove a Saved Specialist (Idempotent)

`DELETE /api/saved-specialists/:doctorId`

Removes `:doctorId` from the authenticated patient's saved collection.

### Expected Response (`200 OK`)

```json
{
  "success": true,
  "message": "Specialist removed from your saved list",
  "data": {
    "doctorId": "67a1b2c3d4e5f67890123456",
    "saved": false
  }
}
```

### Expected Error Codes
- `401 Unauthorized` — Missing or expired session cookie (client clears `["saved-specialists"]` cache and prompts sign-in).
- `403 Forbidden` — Authenticated user is `operator` or `admin`.
- `404 Not Found` — Target `doctorId` does not exist (for `PUT`).
- `500 Internal Server Error` — Client rolls back ONLY the targeted optimistic update while preserving concurrent saves.

---

## 4. Security & Privacy Rules
- Never return another patient's saved specialists.
- Project only public `PublicDoctor` fields in `GET /api/saved-specialists`.
- Exclude deleted/suspended doctors from returned lists or clean up orphaned references gracefully.

# CareSync — Doctor Details, Availability, Reviews & Related Specialists API Contract

This document defines the HTTP contract consumed by the CareSync client on `/doctors/[id]`.

- **Client Proxy Base:** `/api` (rewritten to `API_ORIGIN`)
- **Timezone:** `Asia/Dhaka` (`UTC+06:00`) for calendar day boundaries and Morning/Afternoon/Evening slot grouping.
- **Currency Units:** Displayed whole BDT (Bangladeshi Taka). Convert to/from minor units (paisa) on the server if persisted as integer minor units.

---

## 1. Doctor Profile Details

`GET /api/doctors/:id`

Returns the complete public profile for an active, eligible medical specialist.

- **Auth:** Public (no authentication required).
- **404 / 410 Behavior:** Return `404 Not Found` if the ID is malformed/missing or `404` / `410 Gone` if the operator account is suspended, rejected, deleted, or unavailable publicly. Never leak internal moderation or rejection reasons.

### Expected Response (`200 OK`)

```json
{
  "success": true,
  "message": "Doctor profile retrieved successfully",
  "data": {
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
    "registrationNumber": "BMDC-A-54821",
    "biography": "Public professional biography...",
    "clinicalInterests": ["Hypertension", "Preventive Cardiology"],
    "medicalConditions": ["Hypertension", "Chest Pain", "Heart Rhythm"],
    "education": [
      {
        "degree": "MD (Cardiology)",
        "specialization": "Cardiology",
        "institution": "Bangabandhu Sheikh Mujib Medical University",
        "year": 2012
      }
    ],
    "experienceHistory": [
      {
        "position": "Senior Consultant Cardiologist",
        "institution": "United Heart & Vascular Care",
        "department": "Cardiology",
        "startYear": 2018,
        "endYear": null,
        "summary": "Outpatient consultations and cardiovascular diagnostics."
      }
    ],
    "languages": ["English", "Bengali"],
    "clinic": {
      "id": "67a1b2c3d4e5f67890123101",
      "name": "United Heart & Vascular Care",
      "category": "Specialist Clinic",
      "city": "Dhaka",
      "address": "Plot 15, Road 71, Gulshan-2, Dhaka 1212",
      "image": "https://res.cloudinary.com/caresync/image/upload/v1/clinics/united-heart.jpg",
      "phone": "+880 2-5504-1201",
      "coordinates": { "lat": 23.7925, "lng": 90.4078 },
      "consultationModes": ["In-Person", "Online"]
    },
    "additionalClinics": [],
    "consultationFee": 1500,
    "feeVariesBySlot": false,
    "consultationModes": ["In-Person", "Online"],
    "averageRating": 4.9,
    "totalReviews": 128,
    "isVerified": true
  }
}
```

### Privacy Rules
NEVER expose `email`, private `phone`, `passwordHash`, `bmdcCertificateUrl`, `nationalId`, license document files, or internal verification rejection reasons.

---

## 2. Consultation Availability Slots (By Date & Mode)

`GET /api/doctors/:id/availability?date=2026-12-28&mode=Online`

### Query Parameters
| Parameter | Type | Required | Rules |
| --- | --- | --- | --- |
| `date` | `string` | Required | Calendar date in `YYYY-MM-DD` interpreted in `Asia/Dhaka` (`UTC+06:00`). |
| `mode` | `"In-Person" \| "Online"` | Optional | Filters slots to the requested consultation mode. |

### Expected Response (`200 OK`)

```json
{
  "success": true,
  "message": "Availability retrieved successfully",
  "data": [
    {
      "id": "67b1slot001",
      "doctorId": "67a1b2c3d4e5f67890123456",
      "clinicId": "67a1b2c3d4e5f67890123101",
      "clinicName": "United Heart & Vascular Care",
      "clinicAddress": "Plot 15, Road 71, Gulshan-2, Dhaka 1212",
      "startAt": "2026-12-28T04:00:00.000Z",
      "endAt": "2026-12-28T04:30:00.000Z",
      "consultationMode": "Online",
      "consultationFee": 1500,
      "status": "available"
    }
  ],
  "meta": {
    "date": "2026-12-28",
    "timezone": "Asia/Dhaka",
    "nextAvailableDate": "2026-12-29"
  }
}
```

### Backend Requirements
- Past slots (`startAt <= now`) MUST be excluded or marked `"expired"`.
- Return authoritative slot-level `consultationFee`; final reservation collision checks happen atomically during appointment creation (Client Step 10 / Server Step).

---

## 3. Monthly Availability Summary (Optional Calendar Dots)

`GET /api/doctors/:id/availability-summary?month=2026-12&mode=Online`

Avoids issuing 30 individual date requests to populate one calendar month.

### Expected Response (`200 OK`)

```json
{
  "success": true,
  "data": {
    "month": "2026-12",
    "availableDates": ["2026-12-25", "2026-12-26", "2026-12-28"],
    "unavailableDates": ["2026-12-27"]
  }
}
```

---

## 4. Public Patient Reviews

`GET /api/doctors/:id/reviews?page=1&limit=5&sort=recent`

### Query Parameters
| Parameter | Type | Default | Values |
| --- | --- | --- | --- |
| `page` | `integer` | `1` | `>= 1` |
| `limit` | `integer` | `5` | `1..20` |
| `sort` | `string` | `"recent"` | `recent`, `highest`, `lowest` |

### Expected Response (`200 OK`)

```json
{
  "success": true,
  "message": "Reviews retrieved successfully",
  "data": [
    {
      "id": "rev_001",
      "patientName": "Nadia Karim",
      "patientAvatar": null,
      "rating": 5,
      "comment": "Clear explanation and attentive consultation.",
      "createdAt": "2026-12-18T08:15:00.000Z",
      "isVerifiedConsultation": true
    }
  ],
  "meta": {
    "page": 1,
    "limit": 5,
    "total": 128,
    "totalPages": 26,
    "hasNextPage": true,
    "hasPrevPage": false
  },
  "summary": {
    "averageRating": 4.9,
    "totalReviews": 128,
    "distribution": [
      { "stars": 5, "count": 100, "percentage": 78 },
      { "stars": 4, "count": 20, "percentage": 16 },
      { "stars": 3, "count": 5, "percentage": 4 },
      { "stars": 2, "count": 2, "percentage": 1 },
      { "stars": 1, "count": 1, "percentage": 1 }
    ]
  }
}
```

### Privacy & Aggregation Rules
- `summary.distribution` MUST be aggregated across ALL published reviews for the doctor (not only the current paginated page).
- NEVER return patient email, phone, symptoms, medical history, prescriptions, private consultation notes, or appointment reference IDs.

---

## 5. Related Specialists

`GET /api/doctors/:id/related?limit=4`

Returns up to `limit` eligible public doctors from the same medical department (preferring similar city where applicable), strictly excluding `:id` and eliminating duplicates.

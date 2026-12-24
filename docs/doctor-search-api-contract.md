# CareSync — Doctor Discovery, Compound Query & Pagination API Contract

This document defines the frontend-to-backend HTTP contract implemented by the CareSync client for the All Doctors / Find Specialists directory (`/doctors`), directly covering **Mandatory Technical Challenge 04 (Compound Query, Pagination & Filtering)**.

- **Client Proxy Base:** `/api` (rewritten by Next.js to `API_ORIGIN`, e.g., `http://localhost:5000`)
- **Currency Unit in Public Query Contract:** Whole BDT (Bangladeshi Taka), e.g., `minFee=500`, `maxFee=2000`.
  - If the backend stores monetary amounts in integer minor units (paisa, `BDT * 100`), the backend MUST convert `minFee` / `maxFee` query values to minor units before querying MongoDB and serialize public `consultationFee` values back to displayed BDT units (or document an explicit conversion helper shared across endpoints).
- **Timezone:** `Asia/Dhaka` (`UTC+06:00`) for calendar day comparisons on availability summaries.

---

## 1. Primary Endpoint — Compound Specialist Catalog

`GET /api/doctors`

Returns a filtered, stably sorted, and server-side paginated list of eligible public medical specialists.

### Query Parameters

| Parameter | Type | Required | Default | Validation Rules | Example | Behavior |
| --- | --- | --- | --- | --- | --- | --- |
| `search` | `string` | Optional | `undefined` | Trimmed, max 100 chars | `Rahman` | Case-insensitive match across doctor `fullName`, `professionalTitle`, `department.name`, `qualifications`, `clinic.name`, and supported `conditions`. |
| `condition` | `string` | Optional | `undefined` | Trimmed, max 100 chars | `Migraine` | Filters specialists whose supported `conditions` or specialty keywords match the condition term. |
| `department` | `string` | Optional | `undefined` | Trimmed, max 80 chars | `Cardiology` or `cardiology` | Case-insensitive exact match against `department.name`, `department.slug`, or `department.id`. Single-selection by default. |
| `location` | `string` | Optional | `undefined` | Trimmed, max 80 chars | `Dhaka` | Case-insensitive match against `clinic.city`, `clinic.address`, or clinic area. |
| `clinicId` | `string` | Optional | `undefined` | Trimmed, max 80 chars | `67a1b2c3d4e5f67890123101` | Exact match against the doctor's affiliated `clinic.id` (or `additionalClinics[].id`). Never fall back to city-matching. |
| `excludeId` | `string` | Optional | `undefined` | Trimmed, max 80 chars | `67a1b2c3d4e5f67890123456` | Excludes a specific doctor ID (useful for related specialist fallback queries). |
| `minFee` | `number` | Optional | `undefined` | Finite number, `>= 0`, `<= 1000000`, `minFee <= maxFee` | `500` | Matches doctors with `consultationFee >= minFee`. Excludes doctors whose fee is null/unavailable. |
| `maxFee` | `number` | Optional | `undefined` | Finite number, `>= 0`, `<= 1000000`, `maxFee >= minFee` | `2000` | Matches doctors with `consultationFee <= maxFee`. Excludes doctors whose fee is null/unavailable. |
| `mode` | `"Online" \| "In-Person"` | Optional | `undefined` | Enum (`Online`, `In-Person`) | `Online` | Matches doctors whose `consultationModes` array contains the requested mode. Doctors supporting both modes appear in both queries. |
| `minRating` | `number` | Optional | `undefined` | Finite number, `1 <= minRating <= 5` | `4.5` | Matches doctors with `totalReviews > 0` and `averageRating >= minRating`. Omitting `minRating` ("Any Rating") MUST include eligible doctors with `0` reviews (`averageRating: null`). |
| `sort` | `DoctorSortOption` | Optional | `"rating"` | Enum: `rating`, `fee_asc`, `fee_desc`, `experience_desc`, `reviews_desc` | `fee_asc` | Controls sort order applied **before** `.skip()` and `.limit()`. |
| `page` | `integer` | Optional | `1` | Positive integer `>= 1` | `2` | 1-indexed page number. `skip = (page - 1) * limit`. |
| `limit` | `integer` | Optional | `12` | Allowed sizes: `12`, `24`, `48` | `12` | Maximum records returned per page. Reject or clamp excessive values on server. |

### Supported Sort Values & Stable Tie-Breaker

All sorts MUST include a deterministic secondary tie-breaker (e.g., `_id: 1`) so documents with identical primary sort keys never duplicate or disappear between pages:

| `sort` value | MongoDB Sort Specification |
| --- | --- |
| `rating` (default) | `{ averageRating: -1, totalReviews: -1, _id: 1 }` |
| `fee_asc` | `{ consultationFee: 1, averageRating: -1, _id: 1 }` |
| `fee_desc` | `{ consultationFee: -1, averageRating: -1, _id: 1 }` |
| `experience_desc` | `{ experience: -1, averageRating: -1, _id: 1 }` |
| `reviews_desc` | `{ totalReviews: -1, averageRating: -1, _id: 1 }` |

### Example Request

```http
GET /api/doctors?search=Rahman&department=Cardiology&location=Dhaka&minFee=500&maxFee=2000&mode=Online&minRating=4.5&sort=rating&page=1&limit=12
```

### Expected Success Response (`200 OK`)

```json
{
  "success": true,
  "message": "Doctors retrieved successfully",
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
        "city": "Dhaka",
        "address": "Plot 15, Road 71, Gulshan-2, Dhaka"
      },
      "consultationFee": 1500,
      "feeVariesBySlot": false,
      "consultationModes": ["In-Person", "Online"],
      "averageRating": 4.9,
      "totalReviews": 128,
      "isVerified": true,
      "conditions": ["Hypertension", "Chest Pain", "Heart Rhythm"],
      "nextAvailableSlot": "2026-12-25T10:00:00+06:00",
      "availableSlotCount": 6,
      "hasAvailableSlots": true
    }
  ],
  "meta": {
    "page": 1,
    "limit": 12,
    "total": 36,
    "totalPages": 3,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

### Error Responses

- `400 Bad Request` — Invalid query parameters (e.g., `minFee > maxFee`, negative fee, non-numeric `page`, invalid `sort`):

```json
{
  "success": false,
  "message": "Minimum consultation fee cannot exceed maximum fee.",
  "code": "VALIDATION_ERROR",
  "errors": {
    "minFee": ["Minimum consultation fee cannot exceed maximum fee."]
  }
}
```

- `429 Too Many Requests` — Rate limit exceeded.
- `500 Internal Server Error` — Safe generic error message (never leak stack traces or raw MongoDB errors).

---

## 2. Search Autocomplete Suggestions Endpoint

`GET /api/doctors/suggestions?search=card&limit=6`

Provides lightweight grouped autocomplete candidates without downloading the full doctor directory.

### Query Parameters

| Parameter | Type | Required | Default | Rules |
| --- | --- | --- | --- | --- |
| `search` | `string` | Required | — | Minimum 2 characters, trimmed, max 80 chars |
| `limit` | `integer` | Optional | `6` | Positive integer `1..12` |

### Expected Response (`200 OK`)

```json
{
  "success": true,
  "message": "Search suggestions retrieved successfully",
  "data": {
    "departments": [
      { "name": "Cardiology", "slug": "cardiology" }
    ],
    "doctors": [
      {
        "id": "67a1b2c3d4e5f67890123456",
        "fullName": "Dr. Farhana Rahman",
        "departmentName": "Cardiology",
        "city": "Dhaka"
      }
    ],
    "conditions": [
      { "label": "Chest Pain & Heart Rhythm", "department": "Cardiology" }
    ]
  }
}
```

---

## 3. Available Locations Directory Endpoint

`GET /api/doctors/locations`

Returns distinct active cities where eligible doctors practice so the location filter stays synchronized with real database inventory.

### Expected Response (`200 OK`)

```json
{
  "success": true,
  "message": "Locations retrieved successfully",
  "data": ["Barishal", "Chattogram", "Dhaka", "Khulna", "Mymensingh", "Rajshahi", "Rangpur", "Sylhet"]
}
```

---

## 4. Medical Departments Endpoint

`GET /api/departments`

Reused from Step 04 (`docs/homepage-api-contract.md`). When the backend includes `doctorCount` (computed from eligible active specialists), the Department Filter displays real counts beside each specialty; when omitted, counts are hidden rather than fabricated.

---

## 5. Mandatory Backend Implementation Requirements (Challenge 04)

When implementing the Express + MongoDB backend, the server MUST satisfy all of the following:

1. **Single Compound Query:** Combine all active query criteria (`search`, `condition`, `department`, `location`, `minFee`, `maxFee`, `mode`, `minRating`) into one MongoDB filter document before counting or paginating.
2. **Account & Verification Eligibility:** Always exclude suspended, banned, deleted, or unapproved operator accounts from public catalog queries.
3. **Strict Parameter Allowlisting:** Validate all inputs with Zod/Joi on the server; reject unsupported `sort` keys, negative fees, `minFee > maxFee`, and oversized `limit` values (`> 48`).
4. **Filter & Sort Before Pagination:** Execute `countDocuments(filter)` on the exact compound filter, apply `.sort(...)` with deterministic `_id: 1` tie-breaker, then apply `.skip((page - 1) * limit).limit(limit)`.
5. **No N+1 Availability Queries:** Compute optional availability summary fields (`nextAvailableSlot`, `availableSlotCount`, `hasAvailableSlots`) via a batched `$lookup`/aggregation or denormalized slot summary on the catalog response rather than requiring the client to call a slot endpoint per card.
6. **Public Projection & Privacy:** Strictly project public fields only. NEVER return `passwordHash`, `refreshTokens`, `email`, `phone`, `bmdcCertificateUrl`, `nationalId`, internal moderation notes, or private registration documents in `/api/doctors` or `/api/doctors/suggestions`.
7. **Recommended MongoDB Indexes:**
   - `{ isEligible: 1, "department.slug": 1, "clinic.city": 1, consultationFee: 1 }`
   - `{ isEligible: 1, consultationModes: 1, averageRating: -1, totalReviews: -1, _id: 1 }`
   - `{ isEligible: 1, consultationFee: 1, _id: 1 }`
   - Text / regex-optimized index on `fullName`, `professionalTitle`, `department.name`, and `conditions` (with safe regex escaping to prevent ReDoS).

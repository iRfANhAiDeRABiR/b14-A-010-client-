# CareSync — Clinics & Medical Facilities API Contract

This document defines the HTTP contract consumed by the CareSync client for `/clinics` and `/clinics/[id]`.

- **Client Proxy Base:** `/api` (rewritten to `API_ORIGIN`)
- **Auth:** Public read-only endpoints.

---

## 1. Clinics Directory (Filtered & Paginated)

`GET /api/clinics`

### Query Parameters

| Parameter | Type | Required | Default | Rules | Example |
| --- | --- | --- | --- | --- | --- |
| `search` | `string` | Optional | `undefined` | Trimmed, max 100 chars | `Cardiac` |
| `location` | `string` | Optional | `undefined` | Trimmed, max 80 chars | `Dhaka` |
| `department` | `string` | Optional | `undefined` | Matches department name or slug | `Cardiology` |
| `category` | `ClinicCategory` | Optional | `undefined` | `Specialist Clinic`, `Hospital`, `Diagnostic Center`, `Telehealth Provider` | `Hospital` |
| `page` | `integer` | Optional | `1` | Positive integer `>= 1` | `1` |
| `limit` | `integer` | Optional | `9` | `1..24` | `9` |

### Expected Response (`200 OK`)

```json
{
  "success": true,
  "message": "Clinics retrieved successfully",
  "data": [
    {
      "id": "67a1b2c3d4e5f67890123101",
      "name": "United Heart & Vascular Care",
      "category": "Specialist Clinic",
      "description": "Public clinic overview...",
      "image": "https://res.cloudinary.com/caresync/image/upload/v1/clinics/united-heart.jpg",
      "city": "Dhaka",
      "address": "Plot 15, Road 71, Gulshan-2, Dhaka 1212",
      "departments": [
        { "id": "dept_1", "name": "Cardiology", "slug": "cardiology" }
      ],
      "availableServices": [
        "Echocardiography & Color Doppler",
        "12-Lead ECG & Holter Monitoring"
      ],
      "doctorCount": 4,
      "consultationModes": ["In-Person", "Online"],
      "phone": "+880 2-5504-1201",
      "openingHours": "Sat – Thu: 8:30 AM – 9:00 PM",
      "coordinates": { "lat": 23.7925, "lng": 90.4078 }
    }
  ],
  "meta": {
    "page": 1,
    "limit": 9,
    "total": 8,
    "totalPages": 1,
    "hasNextPage": false,
    "hasPrevPage": false
  }
}
```

---

## 2. Individual Clinic Details

`GET /api/clinics/:id`

Returns the full public profile for a single active medical center, or `404 Not Found` if unavailable.

### Expected Response (`200 OK`)
Returns `{ "success": true, "message": "...", "data": PublicClinic }`.

---

## 3. Clinic-Affiliated Specialists

`GET /api/doctors?clinicId=:clinicId&page=1&limit=8&sort=rating`

Reuses the compound `/api/doctors` endpoint documented in `docs/doctor-search-api-contract.md`.

### Relationship Integrity Requirement
- The server MUST match doctors strictly by their actual clinic affiliation (`clinicId` / `additionalClinics`), NEVER solely because a doctor practices in the same city.
- `doctorCount` on `PublicClinic` MUST reflect eligible active affiliated specialists only (omit `doctorCount` rather than returning fabricated counts).
- Validate any stored `coordinates` (`-90 <= lat <= 90`, `-180 <= lng <= 180`) and sanitize public address/phone fields.

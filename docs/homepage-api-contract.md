# CareSync Homepage & Discovery API Contract

This document defines the public discovery HTTP contract between the CareSync Next.js frontend and the Express.js backend. All browser calls route through `/api/*` via Next.js rewrites to `API_ORIGIN/api/*`.

## Endpoints

### 1. Featured Medical Specialists

- **Method & Path:** `GET /api/doctors/featured`
- **Query Parameters:**
  - `limit` (optional, default `4`, recommended `4` or `8`): Maximum number of featured specialists to return.
- **Eligibility Rules (Backend Enforced):**
  - Doctor account is active (`accountStatus: "active"`), approved, and verified (`isVerified: true`).
  - Ordered by rating and review quality (top-rated specialists first).
  - Response must **never** expose private medical license documents, storage URLs, passwords, or internal auth fields.
- **Success Response (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Featured specialists retrieved successfully",
    "data": [
      {
        "id": "doctor_id",
        "fullName": "Dr. Example Name",
        "professionalTitle": "Senior Consultant Cardiologist",
        "profileImage": "https://i.ibb.co/example/doctor.jpg",
        "department": {
          "id": "department_id",
          "name": "Cardiology",
          "slug": "cardiology"
        },
        "qualifications": ["MBBS", "FCPS"],
        "experience": 12,
        "clinic": {
          "id": "clinic_id",
          "name": "Example Medical Center",
          "city": "Dhaka"
        },
        "consultationFee": 1200,
        "feeVariesBySlot": false,
        "consultationModes": ["In-Person", "Online"],
        "averageRating": 4.8,
        "totalReviews": 96,
        "isVerified": true
      }
    ]
  }
  ```
- **Empty State (`200 OK`):** `{ "success": true, "message": "...", "data": [] }`
- **Rating & Fee Rules:**
  - When a specialist has zero reviews, return `totalReviews: 0` and `averageRating: null` (or `0`); frontend displays `"No reviews yet"`.
  - `consultationFee` is an integer amount in **BDT** (`৳`). Set `feeVariesBySlot: true` when slots carry distinct fees so the UI displays `"From ৳..."`.

---

### 2. Medical Departments

- **Method & Path:** `GET /api/departments`
- **Success Response (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Departments retrieved successfully",
    "data": [
      {
        "id": "department_id",
        "name": "Cardiology",
        "slug": "cardiology",
        "description": "Heart and cardiovascular care.",
        "icon": "heart-pulse",
        "doctorCount": 12,
        "isActive": true
      }
    ]
  }
  ```
- **Required Seed Departments:** `Cardiology`, `Neurology`, `Pediatrics`, `Dermatology`, `Orthopedics`, `General Medicine`.
- **Supported Icon Keys:** `heart-pulse`, `brain`, `baby`, `sparkles`, `bone`, `stethoscope`, `activity`, `eye`, `shield-plus` (unknown keys safely fall back to `stethoscope`).
- **Doctor Count:** Optional numeric field. Only displayed when provided as a non-negative number by the backend.

---

### 3. Specialist Search & Catalog (Used by Search Suggestions & Step 06 Catalog)

- **Method & Path:** `GET /api/doctors`
- **Query Parameters:**
  - `search` — Doctor name, specialty, or medical condition
  - `department` — Exact department name (e.g., `Cardiology`, `General Medicine`)
  - `location` — City name (e.g., `Dhaka`, `Chattogram`)
  - `minFee` / `maxFee` — Numeric BDT bounds
  - `sort` — Sort criterion
  - `page` / `limit` — Server-side pagination parameters
- **Success Response (`200 OK`):** Standard `PaginatedResponse<PublicDoctor>` (`{ success, message, data: PublicDoctor[], meta: PaginationMeta }`).

---

## Frontend Route Navigation Contract

| User Interaction | Destination Route |
| --- | --- |
| Hero search by specialty/doctor | `/doctors?search=Cardiology` |
| Hero search by city | `/doctors?location=Dhaka` |
| Combined hero search | `/doctors?search=Cardiology&location=Dhaka` |
| Empty hero search | `/doctors` |
| Department card / popular specialty | `/doctors?department=General%20Medicine` |
| Doctor card — View Profile | `/doctors/[doctorId]` |
| Doctor card — Book Now (Patient) | `/book/[doctorId]` |
| Doctor card — Book Now (Guest) | `/login?returnTo=%2Fbook%2F[doctorId]` |

## Error Response Format

Matches `docs/auth-api-contract.md`:

```json
{
  "success": false,
  "message": "Human-readable error description",
  "error": {
    "code": "ERROR_CODE"
  }
}
```

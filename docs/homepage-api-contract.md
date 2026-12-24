# CareSync Homepage & Discovery API Contract

This document defines the public homepage and discovery HTTP contract between the CareSync Next.js frontend and the Express.js backend. All browser calls route through `/api/*` via Next.js rewrites to `API_ORIGIN/api/*`.

## Endpoints

### 1. Aggregated Homepage Overview (`GET /api/home`)

Returns live homepage metrics and approved public testimonials in a single request so the frontend avoids redundant requests (shared via TanStack Query key `["homepage", "overview"]` with selectors).

- **Method & Path:** `GET /api/home`
- **Success Response (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Homepage data retrieved successfully",
    "data": {
      "metrics": {
        "completedConsultations": 1248,
        "verifiedDoctors": 86,
        "activeDepartments": 12,
        "satisfactionPercentage": 97.5,
        "averageRating": 4.8,
        "ratingCount": 426
      },
      "testimonials": [
        {
          "id": "review_id",
          "displayName": "Nusrat A.",
          "avatar": null,
          "rating": 5,
          "comment": "Public approved patient feedback.",
          "department": "Cardiology",
          "verifiedConsultation": true,
          "createdAt": "2026-12-10T12:00:00.000Z"
        }
      ],
      "featuredDoctors": [],
      "departments": []
    }
  }
  ```

#### Metrics Calculation Rules (Backend Enforced)
- `completedConsultations`: Count of appointments with `status: "Completed"`.
- `verifiedDoctors`: Count of active, approved, verified specialist accounts (`role: "operator"`, `isVerified: true`, `accountStatus: "active"`).
- `activeDepartments`: Count of active medical departments (`isActive: true`).
- `ratingCount`: Total count of submitted patient consultation ratings.
- `averageRating`: Mean rating (`1–5`, rounded to 1 decimal) across submitted reviews; **`null` when `ratingCount === 0`**.
- `satisfactionPercentage`: **Formula:** `(count of reviews with rating >= 4 / ratingCount) * 100`, rounded to 1 decimal; **`null` when `ratingCount === 0`** (never return `100%` when there are zero reviews).

#### Public Testimonial Privacy Policy
- Return **only** reviews approved for public display.
- Return **only** safe public fields: `id`, `displayName` (anonymized/public name such as `"Nusrat A."`), optional public `avatar`, `rating`, `comment`, optional `department`, `verifiedConsultation`, and `createdAt`.
- **Never** expose patient email, phone number, appointment ID, symptoms, medical history, or private consultation notes.
- Return `testimonials: []` when no public reviews exist.

---

### 2. Featured Medical Specialists (`GET /api/doctors/featured`)

- **Method & Path:** `GET /api/doctors/featured?limit=4`
- **Eligibility Rules:** Active, approved, verified doctors ordered by rating and review quality. Never expose private medical license files, storage URLs, passwords, or auth internals.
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

---

### 3. Medical Departments (`GET /api/departments`)

- **Method & Path:** `GET /api/departments`
- **Required Seed Departments:** `Cardiology`, `Neurology`, `Pediatrics`, `Dermatology`, `Orthopedics`, `General Medicine`.
- **Supported Icon Keys:** `heart-pulse`, `brain`, `baby`, `sparkles`, `bone`, `stethoscope`, `activity`, `eye`, `shield-plus` (unknown keys fall back safely to `stethoscope`).
- **Doctor Count:** Optional numeric field; displayed strictly when provided by the API.

---

### 4. Specialist Search & Catalog (`GET /api/doctors`)

- **Method & Path:** `GET /api/doctors`
- **Query Parameters:** `search`, `department`, `location`, `minFee`, `maxFee`, `sort`, `page`, `limit`.
- **Success Response:** `PaginatedResponse<PublicDoctor>`.

---

### 5. Public Clinics Directory (Prepared for Step 07)

- **Method & Path:** `GET /api/clinics`
- **Expected Fields:** `id`, `name`, `category`, `city`, `address`, `departments`, `image`, `summary`.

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
| How It Works CTA | `/how-it-works` |
| AI Assistant Promotion CTA | `/ai-assistant` |
| About Us / Clinics CTA | `/about`, `/clinics`, `/contact` |

## Error Response Format

```json
{
  "success": false,
  "message": "Human-readable error description",
  "error": {
    "code": "ERROR_CODE"
  }
}
```

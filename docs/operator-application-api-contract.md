# CareSync Doctor / Operator Onboarding & Protected Credentials API Contract

**Frontend Step:** Client Step 09 of 20  
**Frontend Service:** `src/features/operator/services/operator.service.ts`  
**Route:** `/dashboard/operator/profile` (restricted to `role === "operator"`)

---

## 1. Credential Privacy & Storage Policy

Medical registration licenses, BMDC certificates, and degree documents contain sensitive identity and licensing data.

- **NEVER** upload medical verification documents to ImgBB or any public image host.
- All credentials MUST be uploaded to `POST /api/operator/documents` and stored in **private, access-controlled backend storage** (e.g., private S3/R2 bucket or private server directory with signed short-lived admin download URLs).
- Only the owning `operator` and authorized `admin` reviewers may inspect uploaded credential files.

---

## 2. Endpoints

### `GET /api/operator/profile`
Fetches the authenticated operator's current professional profile and verification status.

- **Auth:** Required (`role === "operator"`)
- **Status `404 Not Found`:** Indicates the operator has not yet submitted an initial application; the frontend renders an initial `"Not Submitted"` 5-step onboarding wizard.
- **Status `200 OK`:**
```json
{
  "success": true,
  "message": "Operator profile retrieved.",
  "data": {
    "id": "6700a1b2c3d4e5f6a7b8c9d0",
    "applicationStatus": "pending",
    "isVerified": false,
    "rejectionReason": null,
    "submittedAt": "2026-03-15T12:00:00.000Z",
    "reviewedAt": null,
    "professionalTitle": "Senior Consultant",
    "departmentId": "dept-cardiology",
    "departmentName": "Cardiology",
    "specialization": "Interventional Cardiology",
    "experience": 12,
    "registrationNumber": "BMDC-A-54821",
    "biography": "Cardiologist specializing in preventive cardiology and echocardiography.",
    "medicalConditions": ["Hypertension", "Arrhythmia"],
    "qualifications": [
      {
        "degree": "MBBS",
        "institution": "Dhaka Medical College",
        "year": 2012
      },
      {
        "degree": "FCPS",
        "specialization": "Cardiology",
        "institution": "BCPS",
        "year": 2018
      }
    ],
    "clinicId": "clinic-square",
    "clinicName": "Square Hospitals Ltd.",
    "clinicAddress": "18/F Bir Uttam Qazi Nuruzzaman Sarak, Panthapath",
    "city": "Dhaka",
    "consultationFee": 1500,
    "consultationModes": ["In-Person", "Online"],
    "documents": [
      {
        "id": "doc-001",
        "category": "medical_license",
        "fileName": "bmdc-license.pdf",
        "fileSize": 420812,
        "mimeType": "application/pdf",
        "uploadedAt": "2026-03-15T11:55:00.000Z"
      }
    ]
  }
}
```

---

### `POST /api/operator/documents`
Uploads a single medical credential file to private backend storage.

- **Auth:** Required (`role === "operator"`)
- **Content-Type:** `multipart/form-data`
- **Form Fields:**
  - `document` (File): `application/pdf`, `image/jpeg`, or `image/png`, max `10 MB` (`10,485,760` bytes)
  - `category` (string): `"medical_license" | "professional_certificate" | "degree_certificate" | "other_credential"`
- **Response (`201 Created` / `200 OK`):**
```json
{
  "success": true,
  "message": "Verification document stored securely.",
  "data": {
    "id": "doc-001",
    "category": "medical_license",
    "fileName": "bmdc-license.pdf",
    "fileSize": 420812,
    "mimeType": "application/pdf",
    "uploadedAt": "2026-03-15T11:55:00.000Z"
  }
}
```

---

### `PUT /api/operator/profile`
Submits a new doctor onboarding application or resubmits an updated application after rejection.

- **Auth:** Required (`role === "operator"`, `accountStatus !== "suspended"`)
- **Request Body (`application/json`):**
```json
{
  "professionalTitle": "Senior Consultant",
  "departmentId": "dept-cardiology",
  "specialization": "Interventional Cardiology",
  "qualifications": [
    {
      "degree": "MBBS",
      "institution": "Dhaka Medical College",
      "year": 2012
    }
  ],
  "experience": 12,
  "registrationNumber": "BMDC-A-54821",
  "clinicId": "clinic-square",
  "clinicAddress": "Level 4, Cardiology Wing",
  "city": "Dhaka",
  "consultationFee": 1500,
  "consultationModes": ["In-Person", "Online"],
  "medicalConditions": ["Hypertension", "Arrhythmia"],
  "biography": "Cardiologist specializing in preventive cardiology and echocardiography.",
  "documentIds": ["doc-001"]
}
```
- **Server-Side Lifecycle Enforcement:**
  - Backend MUST verify all `documentIds` belong to the authenticated operator.
  - Backend sets `applicationStatus = "pending"` and `isVerified = false` on submission/resubmission.
  - Only an authorized `admin` review endpoint (Step 17) may transition `applicationStatus` to `"approved"` / `"rejected"` or set `isVerified = true`.

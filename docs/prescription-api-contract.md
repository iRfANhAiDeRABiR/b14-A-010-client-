# CareSync Prescriptions & Consultation Notes API Contract

Status: Frontend Integration Contract (Client Step 12)

## 1. Digital Prescription Retrieval

`GET /api/appointments/:appointmentId/prescription`

- Verifies authenticated `patient` owns `:appointmentId` (`403` / `404` otherwise).
- Returns `404 Not Found` if no prescription has been issued yet (handled gracefully in UI without treating missing document as an outage).

### Response Payload

```json
{
  "success": true,
  "message": "Prescription retrieved",
  "data": {
    "id": "rx-101",
    "appointmentId": "apt-101",
    "appointmentReference": "CS-APT-2026-0101",
    "issuedAt": "2026-12-20T10:30:00.000Z",
    "doctor": {
      "id": "doc-1",
      "name": "Dr. Ayesha Rahman",
      "qualifications": ["MBBS", "FCPS"],
      "registrationNumber": "BMDC-A-41290",
      "departmentName": "Cardiology",
      "clinicName": "CareSync Heart Center"
    },
    "patient": {
      "name": "Nusrat Jahan"
    },
    "diagnosisSummary": "Mild episodic hypertension — lifestyle & monitoring advised",
    "medications": [
      {
        "name": "Amlodipine",
        "dosage": "5 mg",
        "frequency": "Once daily",
        "duration": "30 days",
        "instructions": "Take after breakfast"
      }
    ],
    "clinicalInstructions": "Monitor morning blood pressure twice weekly.",
    "followUpGuidance": "Schedule follow-up review in 4 weeks.",
    "downloadAvailable": true
  }
}
```

## 2. Authenticated Prescription PDF Download

`GET /api/appointments/:appointmentId/prescription/download`

- Authenticates patient ownership via `HttpOnly` cookie session (`withCredentials: true`).
- Returns binary stream (`Content-Type: application/pdf`) with sanitized `Content-Disposition: attachment; filename="CareSync-Prescription-<REF>.pdf"`.
- Must never serve prescriptions over unauthenticated public URLs or predictable direct file paths.

## 3. Consultation Notes List & Secure Attachment Download

- `GET /api/appointments/:id/notes` -> lists `ConsultationNoteDocument[]` (`id`, `appointmentId`, `displayName`, `issuedAt`, `mimeType`, `fileSize`, `doctorName`, `summary`).
- `GET /api/appointments/:id/notes/:noteId/download` -> verifies ownership of both appointment and note record before streaming authenticated `Blob` download.
- Sensitive clinical summaries, prescriptions, and files MUST NOT be persisted to `localStorage` or serialized into query URLs.

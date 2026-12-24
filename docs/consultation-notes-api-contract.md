# CareSync Consultation Notes & Private Document Upload API Contract

**Frontend Step:** Client Step 15 of 20  
**Service:** `src/features/consultation-notes/services/consultation-notes.service.ts`

---

## 1. Security & Storage Rules

- **Private Storage Mandate:** All consultation note documents MUST be uploaded directly to CareSync's protected backend file storage (`multipart/form-data`) — NEVER to public image hosting (e.g., ImgBB) or predictable static URLs.
- Accepted formats: `application/pdf`, `image/jpeg`, `image/png`, max **10 MB** per document.
- Draft notes (`visibility: "doctor_draft"`) MUST NOT leak onto patient-facing responses (`GET /api/appointments/:id/notes`).

---

## 2. Endpoints

### 2.1 `POST /api/operator/appointments/:id/notes`
- **Payload:**
  ```json
  {
    "consultationSummary": "Doctor-entered summary",
    "clinicalObservations": "Observations",
    "patientInstructions": "Instructions shared with patient",
    "followUpNotes": "Follow-up notes",
    "visibility": "patient_visible"
  }
  ```
- Updates `clinicalNotes` and refreshes `hasConsultationNotes` when `visibility === "patient_visible"`.

### 2.2 `POST /api/operator/appointments/:id/notes/attachments`
- Authenticated `multipart/form-data` fields: `file` (PDF/JPEG/PNG <= 10 MB), optional `summary`, `visibility` (`"patient_visible" | "doctor_draft"`).
- Server validates file signature/MIME, ownership, and virus/size limits before creating `ConsultationNoteDocument`.

### 2.3 `DELETE /api/operator/appointments/:id/notes/:noteId`
- Permitted ONLY when backend explicitly flags editable draft attachments (`canDelete === true`). Returns `403/409` if clinical record is already finalized or finalized for patient release.

### 2.4 `GET /api/appointments/:id/notes` & `GET /api/appointments/:id/notes/:noteId/download`
- Shared authorized retrieval endpoints consumed by both Patient Consultation Details (Step 12) and Operator Consultation Workspace (Step 15).

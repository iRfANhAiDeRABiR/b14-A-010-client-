# CareSync Prescriptions & Consultation Notes API Contract

Status: Frontend Integration Contract (Updated Client Step 15)

## 1. Digital Prescription Retrieval & Patient Download

- `GET /api/appointments/:id/prescription`
  - Accessible to assigned patient OR assigned verified doctor (`403` / `404` otherwise).
  - Returns `404 Not Found` if no draft or issued prescription exists yet.
  - Supports both structured medication fields (`name`, `strength`, `dose`, `frequency`, `duration`, `route`, `instructions`) and summary fields (`clinicalAssessment`, `additionalInstructions`, `followUpDate`, `followUpInstructions`), keeping compatibility with Step 12 `diagnosisSummary`, `dosage`, `clinicalInstructions`, and `followUpGuidance`.
- `GET /api/appointments/:id/prescription/download`
  - Streams binary `application/pdf` with `Content-Disposition: attachment; filename="CareSync-Prescription-<REF>.pdf"` over authenticated cookies.

## 2. Operator Prescription Draft & Issuance

- `PUT /api/operator/appointments/:id/prescription/draft`
  - Restricted to assigned verified `operator` on paid, non-cancelled appointments.
  - Saves draft state (`status: "draft"`) without releasing to patient views (`409` if already `issued`).
- `POST /api/operator/appointments/:id/prescription`
  - **Payload (strictly doctor-entered clinical fields):**
    ```json
    {
      "clinicalAssessment": "Mild episodic checkup observation",
      "medicines": [
        {
          "name": "Example Medicine",
          "strength": "5 mg",
          "dose": "1 tablet",
          "frequency": "Once daily",
          "duration": "14 days",
          "route": "Oral",
          "instructions": "After meal"
        }
      ],
      "additionalInstructions": "Maintain hydration.",
      "followUpDate": "2027-01-15",
      "followUpInstructions": "Book follow-up in 2 weeks."
    }
    ```
  - **Server Rules:**
    1. Derives doctor identity, qualifications, BMDC/professional registration number, clinic affiliation, and patient assignment solely from authenticated session & booking records.
    2. Prevents duplicate issuance (`409` if already issued; corrections require an explicit audited revision workflow).
    3. Marks `status: "issued"`, `issuedAt`, and authoritative `prescriptionReference` (`downloadAvailable: true`).

## 3. Consultation Notes List & Secure Attachment Download

- `GET /api/appointments/:id/notes` -> returns authorized `ConsultationNoteDocument[]`.
- `GET /api/appointments/:id/notes/:noteId/download` -> verifies ownership before streaming binary download (`Blob`).
- See `docs/consultation-notes-api-contract.md` for operator notes save and private attachment upload rules.

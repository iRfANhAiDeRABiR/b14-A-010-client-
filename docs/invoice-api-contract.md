# CareSync Consultation Invoice & Authenticated PDF Receipt API Contract

**Frontend Step:** Client Step 13 of 20 (Optional Distinction Feature + Payment Receipts)  
**Frontend Service:** `src/features/payments/services/payment.service.ts`  
**Protected Route (`robots: noindex, nofollow`):** `/dashboard/patient/payments/[id]/invoice`

---

## 1. Mandatory Assignment Requirements

Every generated PDF consultation receipt MUST authoritatively include:

1. **Appointment details** (Appointment Reference, Consultation Date & Time in `Asia/Dhaka`, Consultation Mode, clinic when In-Person)
2. **Doctor registration number** (verified physician license / BMDC registration identifier)
3. **Consultation fee breakdown** (line item description, consultation fee, any additional verified charges, total paid in `BDT`)
4. **Payment confirmation** (`Status: Paid`, `Transaction ID`, `Payment Timestamp`, safe `Payment Method` label, `Invoice Number`)

---

## 2. Historical Snapshot & Data Integrity Rules (Server Step 07)

- **Immutable Receipt Snapshot:** When payment succeeds and the invoice record is finalized, the backend MUST persist a snapshot containing `doctorName`, `doctorRegistrationNumber`, `department`, `clinicName`, `patientName`, `consultationFee`, `additionalCharges`, `totalPaid`, and `invoiceNumber`.
- If a doctor later edits their profile, fee, or clinic affiliation, previously issued consultation invoices MUST continue reflecting the exact amounts and credentials recorded at payment time.
- Invoices MUST ONLY exist for verified `Paid` transactions (`paymentStatus === "Paid"` and `gatewayStatus !== "REQUIRES_RECONCILIATION"`). Unpaid or cancelled payments MUST return `409 Conflict`.
- **Never generate receipts client-side in production** from URL params or editable form values.

---

## 3. `GET /api/payments/:id/invoice`

- **Auth:** `HttpOnly` JWT session (`role === "patient"` AND `payment.patientId === req.user.id`).
- **Errors:**
  - `401 Unauthorized`
  - `403 Forbidden` (another patient's payment)
  - `404 Not Found` (unknown transaction or invoice still being generated)
  - `409 Conflict` (`UNPAID_TRANSACTION` — rejects unpaid/failed records)

```json
{
  "success": true,
  "message": "Consultation invoice retrieved",
  "data": {
    "invoiceNumber": "INV-2026-000841",
    "paymentId": "pay_6702ijkl",
    "transactionId": "CS-SSL-20261227-88412",
    "appointmentId": "apt_6701efgh",
    "appointmentReference": "CS-APT-849201",
    "issuedAt": "2026-12-27T04:04:20.000Z",
    "paidAt": "2026-12-27T04:04:18.000Z",
    "currency": "BDT",
    "patientName": "Nusrat Jahan",
    "doctorName": "Dr. Ayesha Rahman",
    "doctorRegistrationNumber": "BMDC-A-41290",
    "department": "Cardiology",
    "clinicName": "CareSync Heart Center",
    "clinicAddress": "18/F Bir Uttam Qazi Nuruzzaman Sarak, Dhaka",
    "consultationMode": "Online",
    "appointmentStartAt": "2026-12-27T04:30:00.000Z",
    "appointmentEndAt": "2026-12-27T05:00:00.000Z",
    "durationMinutes": 30,
    "consultationFee": 1500,
    "additionalCharges": [],
    "totalPaid": 1500,
    "paymentStatus": "Paid",
    "paymentMethod": "SSLCommerz (bKash)",
    "isSandbox": true
  }
}
```

---

## 4. `GET /api/payments/:paymentId/receipt` (Authenticated PDF Download)

- **Auth:** `HttpOnly` cookie session verifying `payment.patientId === req.user.id` and `paymentStatus === "Paid"`. Never expose unauthenticated public URLs or predictable disk links.
- **Required Response Headers:**
  - `Content-Type: application/pdf`
  - `Content-Disposition: attachment; filename="CareSync-Invoice-<InvoiceNumber>.pdf"`
  - `Cache-Control: private, no-store`
- **Unicode & Currency Requirement:** Backend PDF generation (e.g., PDFKit with embedded Noto Sans / Noto Sans Bengali or headless Chromium print engine) MUST embed fonts supporting the Bangladeshi Taka symbol (`৳`), Latin characters, and Bengali/Bangla doctor or patient names without glyph tofu boxes (`□`) or clipped transaction IDs.
- **Frontend Validation:** Frontend verifies response `Content-Type`, parses unexpected JSON error Blobs, rejects disguised HTML payloads, sanitizes filenames, and revokes `URL.createObjectURL` after triggering browser download.
- **Error Statuses:** `401` Unauthorized, `403` Forbidden, `404` Receipt not ready/not found, `409` Transaction unpaid/ineligible, `500` PDF generation failure.

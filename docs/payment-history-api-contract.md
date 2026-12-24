# CareSync Patient Payment History & Transaction Details API Contract

**Frontend Step:** Client Step 13 of 20  
**Related Contracts:** `docs/payment-api-contract.md`, `docs/invoice-api-contract.md`  
**Frontend Service:** `src/features/payments/services/payment.service.ts`  
**Protected Routes (`robots: noindex, nofollow`):**
- `/dashboard/patient/payments`
- `/dashboard/patient/payments/[id]`

---

## 1. Security & Monetary Conventions

- **Session Identity Derivation:** All `/api/payments*` endpoints require an authenticated `HttpOnly` JWT session (`role === "patient"`). Patient ownership (`patientId === req.user.id`) MUST be derived exclusively from the verified token — never trust a query param `patientId` or `userId`.
- **Monetary Representation:** CareSync stores and transmits `amount`, `consultationFee`, and `totalPaid` in consistent major BDT integer/numeric units (matching Checkout, Appointments, and Analytics) without ambiguous mixed minor/major conversion.
- **Zero Sensitive Leakage:** Responses MUST NEVER include full card numbers, CVVs, banking credentials, SSLCommerz store secrets, raw validation payloads, or unrelated patient clinical notes/symptoms.
- **Verified Revenue Integrity:** Unsuccessful/failed/cancelled attempts keep `paymentStatus: "Unpaid"` and MUST NEVER contribute to `totalPaidAmount`, `paidTransactionCount`, or `currentMonthPaidAmount`. If multiple attempts exist for one `appointmentId`, include `latestAppointmentPaid: true` / `canRetry: false` on earlier failed attempts once the appointment is confirmed/paid so they never render as outstanding debt.

---

## 2. `GET /api/payments/summary`

Returns authoritative financial aggregates scoped to `req.user.id` evaluated using `Asia/Dhaka` calendar month boundaries.

```json
{
  "success": true,
  "message": "Payment summary retrieved",
  "data": {
    "totalPaidAmount": 12500,
    "paidTransactionCount": 10,
    "pendingPaymentCount": 2,
    "currentMonthPaidAmount": 3500,
    "currency": "BDT"
  }
}
```

- `pendingPaymentCount`: counts unique active unpaid `Pending` reservations eligible for payment (not duplicate historical failed checkout rows).
- `currentMonthPaidAmount`: sums `Paid` verified payments whose `paidAt` falls inside the current calendar month in `Asia/Dhaka` (`UTC+06:00`).

---

## 3. `GET /api/payments` (Filtered, Sorted & Server-Paginated)

### Query Parameters

- `search`: optional trimmed string matching `transactionId`, `appointmentReference`, doctor name, department, or `invoiceNumber`
- `paymentStatus`: `"Paid" | "Unpaid"`
- `gatewayStatus`: `"PENDING" | "PROCESSING" | "SUCCESS" | "FAILED" | "CANCELLED" | "EXPIRED" | "REQUIRES_RECONCILIATION"`
- `dateFrom`, `dateTo`: inclusive `YYYY-MM-DD` dates in `Asia/Dhaka` (backend converts `dateFrom` -> `00:00:00.000+06:00` and `dateTo` -> `23:59:59.999+06:00`, comparing `paidAt` for paid records or `createdAt` for unpaid records)
- `sort`: `"newest" | "oldest" | "amount_desc" | "amount_asc"` (MUST apply deterministic secondary tiebreaker `_id: -1` / `1` so records never shift across `.skip()`/`.limit()` pages)
- `page`: positive integer (`>= 1`)
- `limit`: positive integer (`10 | 20 | 50`, server-capped at `50`)

### Response Shape

```json
{
  "success": true,
  "message": "Transactions retrieved",
  "data": [
    {
      "id": "pay_6702ijkl",
      "paymentReference": "CS-REF-OPAQUE-98A7F2",
      "transactionId": "CS-SSL-20261227-88412",
      "appointmentId": "apt_6701efgh",
      "appointmentReference": "CS-APT-849201",
      "doctor": {
        "id": "doc_67001234",
        "name": "Dr. Ayesha Rahman",
        "department": "Cardiology",
        "profileImage": "https://...",
        "registrationNumber": "BMDC-A-41290",
        "clinicName": "CareSync Heart Center"
      },
      "consultationMode": "Online",
      "appointmentStatus": "Confirmed",
      "paymentStatus": "Paid",
      "gatewayStatus": "SUCCESS",
      "amount": 1200,
      "currency": "BDT",
      "paymentMethod": "SSLCommerz (bKash)",
      "invoiceNumber": "INV-2026-000841",
      "paidAt": "2026-12-27T04:04:18.000Z",
      "createdAt": "2026-12-27T04:02:10.000Z",
      "receiptAvailable": true,
      "canRetry": false,
      "latestAppointmentPaid": true
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 35,
    "totalPages": 4,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

---

## 4. `GET /api/payments/:id`

Retrieves a single `PaymentDetailsRecord` owned by `req.user.id` (`403 Forbidden` if owned by another user, `404 Not Found` if missing).
Supports looking up by MongoDB `_id` or `transactionId` / `paymentReference` scoped strictly to `patientId === req.user.id`.
Includes `patientName`, `clinicName`, `clinicAddress`, `issuedAt`, `invoiceAvailable`, `consultationFee`, optional `additionalCharges`, `totalPaid`, and `isSandbox`.

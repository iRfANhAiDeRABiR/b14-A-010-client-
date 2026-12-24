# CareSync SSLCommerz Sandbox Payment Integration API Contract

**Frontend Step:** Client Step 11 of 20  
**Selected Gateway:** SSLCommerz Sandbox (Assignment Recommended)  
**Frontend Service:** `src/features/payments/services/payment.service.ts`  
**Frontend Protected Patient Routes (`robots: noindex, nofollow`):**
- `/checkout/[appointmentId]`
- `/success?ref=<opaquePaymentReference>`
- `/fail?ref=<opaquePaymentReference>`
- `/cancel?ref=<opaquePaymentReference>`

---

## 1. End-to-End Security Architecture

```text
PATIENT -> NEXT.JS CLIENT -> EXPRESS BACKEND -> SSLCOMMERZ SANDBOX
                                    ^                   |
                                    |-- POST Callback / IPN
                                    |-- Server Validation API
                                    v
                              MONGODB UPDATE
                                    |
                                    v (302 Redirect)
                       NEXT.JS /success | /fail | /cancel?ref=...
                                    |
                                    v (Authenticated GET)
                      GET /api/payments/status/:reference
```

### Security Rules
- SSLCommerz merchant secrets (`SSLC_STORE_ID`, `SSLC_STORE_PASSWORD`, `SSLC_SANDBOX`) MUST reside exclusively in the Express.js backend environment.
- Frontend code MUST NEVER embed `NEXT_PUBLIC_SSLC_STORE_PASSWORD` or collect card numbers, CVVs, mobile banking PINs, or OTPs.
- All hosted gateway redirect URLs returned by `POST /api/payments/initiate` are strictly validated by the frontend (`src/features/payments/utils/gateway-url.utils.ts`) against official SSLCommerz HTTPS hostnames:
  - Sandbox (`NEXT_PUBLIC_PAYMENT_ENVIRONMENT=sandbox`): `sandbox.sslcommerz.com`
  - Live (`NEXT_PUBLIC_PAYMENT_ENVIRONMENT=live`): `securepay.sslcommerz.com`
- The frontend NEVER treats pathname (`/success`), query flags (`?paid=true`), or browser state as proof of payment.

---

## 2. Authoritative Status Transition

| Phase | `appointmentStatus` | `paymentStatus` | `consultationProgress` |
| :--- | :--- | :--- | :--- |
| Before Payment (Reserved) | `Pending` | `Unpaid` | `Pending` |
| After Verified Payment | `Confirmed` | `Paid` | `Pending` |
| Paid After Reservation Expiry (Reconciliation) | `Cancelled` (or `Expired`) | `Paid` (`REQUIRES_RECONCILIATION`) | `Pending` |
| Payment Failed / Checkout Cancelled (Hold Active) | `Pending` | `Unpaid` | `Pending` |

---

## 3. Frontend-Called Endpoints

### 3.1 `POST /api/payments/initiate`
Initializes a server-side SSLCommerz v4 checkout session (`https://sandbox.sslcommerz.com/gwprocess/v4/api.php`) for an eligible unpaid appointment reservation.

- **Auth:** Required (`role === "patient"`, verified owner of `appointmentId`)
- **Required Header:** `Idempotency-Key: pay-<uuid>`
- **Request Body (`application/json`):**
```json
{
  "appointmentId": "apt_6701efgh"
}
```
> Backend MUST derive authoritative consultation fee, BDT currency, customer name/email/phone, and doctor reference strictly from MongoDB.

- **Response (`200 OK` / `201 Created`):**
```json
{
  "success": true,
  "message": "Payment session created",
  "data": {
    "paymentId": "pay_6702ijkl",
    "paymentReference": "CS-REF-OPAQUE-98A7F2",
    "gatewayUrl": "https://sandbox.sslcommerz.com/EasyCheckOut/testcde123456",
    "expiresAt": "2026-12-27T04:10:00.000Z"
  }
}
```
- **Error Statuses:** `400/422` invalid request, `401` unauthenticated, `403` non-owner, `404` appointment not found, `409` (`ALREADY_PAID` | `PAYMENT_IN_PROGRESS` | `APPOINTMENT_CANCELLED`), `410` (`RESERVATION_EXPIRED`), `429` rate limited, `502/503` SSLCommerz gateway unavailable.

---

### 3.2 `GET /api/payments/status/:reference`
Retrieves the authoritative backend-verified payment and appointment status using the opaque `paymentReference` passed via `?ref=`.

- **Auth:** Required (`role === "patient"` AND `payment.patientId === req.user.id`)
- **Response (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "paymentId": "pay_6702ijkl",
    "paymentReference": "CS-REF-OPAQUE-98A7F2",
    "transactionId": "CS-SSL-20261227-88412",
    "appointmentId": "apt_6701efgh",
    "appointmentReference": "CS-APT-849201",
    "paymentStatus": "Paid",
    "gatewayStatus": "SUCCESS",
    "appointmentStatus": "Confirmed",
    "consultationProgress": "Pending",
    "amount": 1200,
    "currency": "BDT",
    "paidAt": "2026-12-27T04:04:18.000Z",
    "canRetry": false,
    "doctor": {
      "id": "doc_67001234",
      "name": "Dr. Ayesha Rahman",
      "departmentName": "Cardiology"
    },
    "consultationMode": "Online",
    "startAt": "2026-12-27T10:00:00+06:00",
    "endAt": "2026-12-27T10:30:00+06:00",
    "reservationExpiresAt": "2026-12-27T04:10:00.000Z",
    "serverTime": "2026-12-27T04:04:20.000Z"
  }
}
```
- **Supported `gatewayStatus` values:** `PENDING`, `PROCESSING`, `SUCCESS`, `FAILED`, `CANCELLED`, `EXPIRED`, `REQUIRES_RECONCILIATION`.
- **Errors:** `401` unauthenticated, `403` another patient's reference, `404` unknown reference.

---

### 3.3 Patient Payment History, Details & Receipt Endpoints (Step 13)
Implemented across `docs/payment-history-api-contract.md` and `docs/invoice-api-contract.md`:
- `GET /api/payments/summary` — Verified patient financial totals in `Asia/Dhaka` month boundaries.
- `GET /api/payments` — Filtered, sorted, server-paginated patient transaction history.
- `GET /api/payments/:id` — Single verified payment record detail.
- `GET /api/payments/:id/invoice` — Immutable consultation invoice metadata snapshot.
- `GET /api/payments/:id/receipt` — Authenticated downloadable PDF consultation invoice (`application/pdf`).

---

## 4. Future Express Backend SSLCommerz Callback Endpoints

These endpoints are called by SSLCommerz directly (server-to-server or browser form POST) and MUST NOT rely on the patient's browser cookie:

1. `POST /api/payments/success`
2. `POST /api/payments/fail`
3. `POST /api/payments/cancel`
4. `POST /api/payments/ipn` (Instant Payment Notification — primary asynchronous reliability channel)

### Mandatory Backend Verification Checklist
1. Match incoming `tran_id` against the server-created payment record in MongoDB.
2. Call SSLCommerz Validation API (`https://sandbox.sslcommerz.com/validator/api/validationserverAPI.php?val_id=...&store_id=...&store_passwd=...&format=json`).
3. Confirm `status === "VALID" || status === "VALIDATED"`, exact expected `amount`, exact `currency === "BDT"`, and matching `tran_id`.
4. Handle duplicate callbacks / IPN deliveries idempotently without double-confirming.
5. Atomically update `paymentStatus = "Paid"` and `appointmentStatus = "Confirmed"` ONLY if the slot hold is still active (if the hold already expired and was released, persist `paymentStatus = "Paid"` with `gatewayStatus = "REQUIRES_RECONCILIATION"` so the patient and support team can reconcile without double-booking the slot!).
6. Redirect browser callback returns strictly to:
   - `${CLIENT_ORIGIN}/success?ref=${paymentReference}`
   - `${CLIENT_ORIGIN}/fail?ref=${paymentReference}`
   - `${CLIENT_ORIGIN}/cancel?ref=${paymentReference}`

---

## 5. Expected MongoDB Payment Document Fields

- `transactionId` (unique indexed string)
- `paymentReference` (opaque URL-safe unique string)
- `appointmentId` (ObjectId ref `Appointment`)
- `appointmentReference` (string)
- `patientId` (ObjectId ref `User`)
- `doctorId` (ObjectId ref `Doctor`)
- `amount` (numeric authoritative BDT / minor units)
- `currency` (`"BDT"`)
- `paymentStatus` (`"Paid" | "Unpaid"`)
- `gatewayStatus` (`"PENDING" | "PROCESSING" | "SUCCESS" | "FAILED" | "CANCELLED" | "EXPIRED" | "REQUIRES_RECONCILIATION"`)
- `valId` (SSLCommerz validation ID, server-only)
- `idempotencyKey` (patient-scoped unique index)
- `paidAt` (Date | null)
- `createdAt`, `updatedAt`

---

## 6. Server-Only Environment Variables (Documentation Only)

Configure ONLY in the Express.js backend (never in `client/.env.local`):
- `SSLC_STORE_ID`
- `SSLC_STORE_PASSWORD`
- `SSLC_SANDBOX=true`
- `CLIENT_ORIGIN=http://localhost:3000`
- `PUBLIC_API_URL=http://localhost:5000`

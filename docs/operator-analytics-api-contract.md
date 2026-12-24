# CareSync Operator Analytics & MongoDB Aggregation API Contract

**Frontend Step:** Client Step 16 of 20  
**Mandatory Technical Challenge 01:** MongoDB Aggregation Pipeline (`$match`, `$group`, `$project`)  
**Protected Routes (`robots: noindex, nofollow`):** `/dashboard/operator/analytics`, `/dashboard/operator`  
**Service:** `src/features/analytics/services/analytics.service.ts`

---

## 1. Mandatory Endpoint & Security Rules

`GET /api/analytics/operator`

- Requires valid `HttpOnly` JWT cookie authentication with `role === "operator"` (`401` unauthenticated, `403` patient/admin/suspended/ineligible doctor).
- **Identity Isolation:** Doctor ownership (`doctorId`) MUST be extracted solely from `req.user.id` / authenticated specialist record — NEVER read a `doctorId` from query parameters, request body, headers, or URLs.
- **Query Params:**
  - `dateFrom` (`YYYY-MM-DD`, start of day `00:00:00` in `Asia/Dhaka`)
  - `dateTo` (`YYYY-MM-DD`, end of day `23:59:59.999` in `Asia/Dhaka`)
  - `groupBy`: `"day" | "week" | "month"` (default `"month"`)
- **Timezone Policy:** Calendar filtering and monthly/daily bucket extraction (`$dateToParts` / `$dateToString` with `timezone: "Asia/Dhaka"`) MUST align with `Asia/Dhaka` (`UTC+06:00`).

---

## 2. Five Required MongoDB Aggregation Pipelines

> [!CAUTION]
> Never perform `$lookup` joins across multiple one-to-many collections (`payments` + `reviews` + `appointments`) inside a single flat pipeline before summing revenue, or verified amounts will multiply once per review or retry row. Execute separate focused pipelines (or `$facet` streams from independent collections / pre-aggregated payments).

### Pipeline 01 — Verified Revenue (`payments` collection)
1. `$match`: `{ doctorId: verifiedDoctorId, status: "Paid", paidAt: { $gte: startUtc, $lte: endUtc } }`
   - Strictly excludes `Unpaid`, failed attempts, pending checkout holds, cancelled holds, and duplicate IPN webhooks (enforced by unique paid transaction index).
2. `$group`: by `{ year, month }` (or day) summing `amount` -> `revenue`, and `$sum: 1` -> `paidTransactions`.
3. `$sort`: `{ "_id.year": 1, "_id.month": 1 }` (strictly chronological).
4. `$project`: clean `{ year, month, revenue, paidTransactions }`.

### Pipeline 02 — Monthly Appointment Volume (`appointments` collection)
1. `$match`: `{ doctorId: verifiedDoctorId, startAt: { $gte: startUtc, $lte: endUtc } }`.
2. `$group`: by chronological bucket counting total (`$sum: 1`), `completedAppointments` (`$cond: [{ $eq: ["$appointmentStatus", "Completed"] }, 1, 0]`), `cancelledAppointments`.
3. `$sort`: chronological (`year`, `month`).
4. `$project`: clean volume object without internal DB fields.

### Pipeline 03 — Average Patient Rating & Distribution (`reviews` collection)
1. `$match`: `{ doctorId: verifiedDoctorId, createdAt: ... }` (eligible patient reviews only).
2. `$group`: compute `$avg: "$rating"`, `$sum: 1`, and per-star rating counts (`1..5`).
3. `$project`: return `averageRating` (`null` when `totalReviews === 0`), `totalReviews`, `ratingDistribution`, and up to 5 recent minimized feedback items (`patientName`, `patientImage`, `rating`, `comment`, `reviewedAt`, `consultationMode`).

### Pipeline 04 — Appointment Status Distribution (`appointments` collection)
- `$match` doctor + period -> `$group` by `$appointmentStatus` (`Completed`, `Confirmed`, `Pending`, `Cancelled`) -> `$project` status + count.

### Pipeline 05 — Consultation Mode Distribution (`appointments` collection)
- `$match` doctor + period -> `$group` by `$consultationMode` (`Online`, `In-Person`) -> `$project` mode + count + `includedStatusesLabel`.

---

## 3. Accounting Distinction & Period Comparison

- `summary.totalRevenue` reflects **gross verified consultation revenue** grouped by payment date; `monthlyAppointments` groups by scheduled consultation `startAt` date (so financial and appointment totals may differ across month boundaries).
- Frontend NEVER displays fake commissions, payout deductions, or withdrawal balances.
- When `comparison` (`previous` period over matching elapsed span) is included, frontend computes percentage change only when `previous > 0`, displays `"New activity"` when `previous === 0 && current > 0`, and computes delta points (`+0.2 rating pts`) for ratings.

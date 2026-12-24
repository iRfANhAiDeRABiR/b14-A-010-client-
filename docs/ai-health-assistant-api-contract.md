# CareSync AI Health Assistant API Contract (Step 19 — Proposed)

> Status: **Proposed Client Contract** — Backend Google Gemini integration will be implemented in the Express server. No live Gemini calls are made directly from the client browser, and no `GEMINI_API_KEY` exists in client bundles.

---

## 1. Security & Architectural Model

```
Patient Browser
  -> Next.js Client (in-memory conversation only)
    -> Protected Same-Origin Proxy (/api/ai/chat)
      -> Express Server (JWT HttpOnly cookie verification + role === "patient")
        -> Google Gemini API (using server-only process.env.GEMINI_API_KEY)
          -> Backend Safety Validation + Database Department/Doctor Matching
```

### Mandatory Backend Safety & Privacy Guarantees
- **Authentication**: Require valid patient authentication via secure HttpOnly JWT cookie (`role === "patient"`). Return `401 Unauthorized` when unauthenticated and `403 Forbidden` for non-patient roles unless explicitly broadened later.
- **Credentials**: Store `GEMINI_API_KEY` strictly in Express server `.env`. Never return raw API keys, provider stack traces, or hidden server system prompts to the client.
- **Medical Safety Guardrails**:
  - Provide general educational orientation only — never present as a licensed physician or deliver definitive diagnoses.
  - Never prescribe medications, recommend specific dosages, or advise discontinuing prescribed treatment.
  - Prioritize `"emergency"` or `"urgent"` safety classification when emergency red flags appear, omitting routine department/doctor booking calls when `urgency === "emergency"`.
  - Match `recommendedDepartment` and `recommendedDoctors` strictly against verified, approved, active database records (`Doctor`, `MedicalDepartment`). Never fabricate doctor IDs, registration numbers, consultation fees, or open slot counts.
- **Conversation Privacy**: Never log patient symptom messages into shared audit trails, telemetry, or unauthorized third-party analytics.

---

## 2. Chat Endpoint

### `POST /api/ai/chat`

- **Authentication**: Authenticated Patient (`role === "patient"`).
- **Timeout**: Client waits up to `30,000 ms` with `AbortSignal` cancellation support.

#### Request Body
```json
{
  "message": "I have been experiencing frequent headaches. Which medical department should I explore?",
  "conversationId": "optional-server-conversation-id",
  "history": [
    { "role": "user", "content": "..." },
    { "role": "assistant", "content": "..." }
  ],
  "language": "en"
}
```
- **Validation**:
  - `message`: Required trimmed string, `1`–`2000` characters (`400`/`422` if invalid).
  - `conversationId`: Optional bounded string (`<= 120` chars).
  - `history`: Optional bounded context array of at most `10` completed `"user"` / `"assistant"` turns (`role`, `content`). Client never attaches patient email, phone, payment history, prescriptions, or full clinical records.
  - `language`: Optional `"en" | "bn"` preference.

#### Structured Response (`200 OK`)
```json
{
  "success": true,
  "message": "Guidance generated successfully.",
  "data": {
    "conversationId": "conv_abc123",
    "messageId": "msg_xyz789",
    "reply": "General educational text (plain text or safe basic Markdown headings/bullets/bold).",
    "urgency": "routine",
    "safetyGuidance": null,
    "recommendedDepartment": {
      "id": "dept_neurology",
      "name": "Neurology",
      "slug": "neurology",
      "icon": "brain",
      "reason": "Neurologists evaluate recurring headaches and migraines."
    },
    "recommendedDoctors": [
      {
        "id": "doc_123",
        "fullName": "Dr. Tariqul Islam",
        "professionalTitle": "Consultant Neurologist",
        "profileImage": "https://...",
        "department": { "id": "dept_neurology", "name": "Neurology", "slug": "neurology" },
        "experience": 11,
        "clinic": { "id": "cl_1", "name": "Dhaka Neuro Center", "city": "Dhaka" },
        "consultationFee": 1400,
        "consultationModes": ["In-Person", "Online"],
        "averageRating": 4.8,
        "totalReviews": 94,
        "isVerified": true,
        "hasAvailableSlots": true
      }
    ],
    "followUpQuestions": [
      "What should I prepare before my consultation?",
      "Can I book an online neurology visit?"
    ],
    "disclaimer": "CareSync AI provides general health information and does not replace professional medical advice.",
    "createdAt": "2026-12-25T02:00:00.000Z"
  }
}
```
- **Supported `urgency` values**: `"routine" | "prompt" | "urgent" | "emergency" | "unknown"` (also honors optional boolean `isEmergency: true`).

---

## 3. Error Responses Handled by Client

| Status | Meaning | Client Behavior |
| --- | --- | --- |
| `400` / `422` | Invalid or empty prompt / length exceeded | Displays validation guidance without retry |
| `401` | Session expired / unauthenticated | Triggers auth recheck (`refetchUser`), offers `/login?returnTo=%2Fai-assistant` |
| `403` | Non-patient account | Explains patient-only chat restriction, no automatic retries |
| `408` | Gateway or model timeout | Displays friendly timeout message with `Retry` |
| `429` | Rate limit reached | Displays wait guidance without auto-looping retries |
| `500` / `502` / `503` | Provider/server temporary failure | Honest unavailable state + `Retry` + `Browse Specialists` shortcut |
| `AbortError` | User clicked `Stop` or `New Chat` | Silently aborts without showing false error toast |

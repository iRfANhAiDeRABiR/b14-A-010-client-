# CareSync My Profile & ImgBB Avatar Upload API Contract

**Frontend Step:** Client Step 09 of 20  
**Frontend Service:** `src/features/profile/services/profile.service.ts`  
**Route:** `/dashboard/profile` (accessible to `patient`, `operator`, and `admin`)

---

## 1. Security Architecture — Server-Side ImgBB Proxy

CareSync **NEVER** embeds or exposes an ImgBB API key in browser code (`NEXT_PUBLIC_IMGBB_API_KEY` is strictly prohibited).

1. The frontend uploads the validated avatar image via `multipart/form-data` to CareSync's own backend (`POST /api/profile/avatar`).
2. The Express.js backend authenticates the HttpOnly JWT cookie, validates MIME type, magic bytes, and size (`<= 5 MB`), uploads the image to ImgBB using the server-side `IMGBB_API_KEY`, persists the returned HTTPS image URL on the user document in MongoDB, and returns the updated URL/profile to the client.
3. Medical certificates and verification credentials are **NEVER** sent to this endpoint or to ImgBB (see `docs/operator-application-api-contract.md`).

---

## 2. Endpoints

### `GET /api/profile`
Retrieves the currently authenticated user's full profile record.

- **Auth:** Required (HttpOnly cookie)
- **Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Profile fetched successfully.",
  "data": {
    "id": "66f1a2b3c4d5e6f7a8b9c0d1",
    "name": "Nusrat Jahan",
    "email": "nusrat@example.com",
    "phone": "+880 1711-223344",
    "bio": "Dhaka resident managing regular family checkups through CareSync.",
    "profileImage": "https://i.ibb.co/example/avatar.jpg",
    "role": "patient",
    "accountStatus": "active",
    "verificationStatus": "not_applicable",
    "createdAt": "2026-01-10T08:00:00.000Z",
    "updatedAt": "2026-03-15T10:30:00.000Z"
  }
}
```

---

### `PATCH /api/profile`
Updates editable personal profile fields only.

- **Auth:** Required (HttpOnly cookie)
- **Request Body (`application/json`):**
```json
{
  "name": "Nusrat Jahan",
  "phone": "+880 1711-223344",
  "bio": "Updated personal biography text."
}
```
- **Backend Whitelist Rules:**
  - Allowed fields: `name` (2–100 chars), `phone` (optional, max 24 chars), `bio` (optional, max 800 chars).
  - Read-only / ignored / rejected if tampered: `email`, `role`, `accountStatus`, `isVerified`, `verificationStatus`.
- **Response (`200 OK`):** Same shape as `GET /api/profile`.

---

### `POST /api/profile/avatar`
Uploads a profile avatar image to be proxied to ImgBB by the backend.

- **Auth:** Required (HttpOnly cookie)
- **Content-Type:** `multipart/form-data`
- **Form Field Name:** `avatar`
- **Accepted Types:** `image/jpeg`, `image/png`, `image/webp`
- **Maximum File Size:** `5 MB` (`5,242,880` bytes)
- **Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Profile photo updated successfully.",
  "data": {
    "profileImage": "https://i.ibb.co/abc123/caresync-avatar.webp",
    "user": {
      "id": "66f1a2b3c4d5e6f7a8b9c0d1",
      "name": "Nusrat Jahan",
      "email": "nusrat@example.com",
      "phone": "+880 1711-223344",
      "bio": "Updated personal biography text.",
      "profileImage": "https://i.ibb.co/abc123/caresync-avatar.webp",
      "role": "patient",
      "accountStatus": "active",
      "updatedAt": "2026-03-16T09:00:00.000Z"
    }
  }
}
```

### Error Responses
| Status | Scenario |
| :--- | :--- |
| `400` | Invalid MIME type, corrupted image, or validation error |
| `401` | Missing or expired session cookie |
| `413` | File exceeds 5 MB limit |
| `502` / `503` | Upstream ImgBB service unavailable |

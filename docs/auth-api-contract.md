# CareSync Authentication API Contract

This document defines the HTTP contract between the CareSync Next.js frontend and the Express.js backend. All client requests are sent same-origin through `/api/*` (rewritten to `API_ORIGIN/api/*`) with `withCredentials: true`.

## Session & Cookie Policy

- Authentication uses signed JWTs stored exclusively in **HttpOnly**, `SameSite=Lax` (or `SameSite=None; Secure` for cross-site deployments) cookies set by the backend.
- The frontend never stores JWTs, passwords, or Google ID tokens in `localStorage`, `sessionStorage`, or JS-accessible cookies.
- **Registration Session Policy:** `POST /api/auth/register` creates the account **and immediately sets the authenticated HttpOnly session cookie**, returning the safe user object so the user is signed in without a second login step.
- **Role Security:** Public registration accepts only `patient` or `operator`. Any attempt to register as `admin` must be rejected by the backend with HTTP `400` or `403`. Existing users signing in via Google keep their backend-stored role.

## Supported Enums

- **Roles:** `"patient"` | `"operator"` | `"admin"`
- **Public Registration Roles:** `"patient"` | `"operator"`
- **Account Status:** `"active"` | `"suspended"` | `"pending"`
- **Operator Verification Status (optional):** `"Pending"` | `"Approved"` | `"Rejected"` | `"Verified"` | `"Suspended"`

## User Object Shape

```json
{
  "id": "USER_ID",
  "name": "Full Name",
  "email": "user@example.com",
  "profileImage": "https://example.com/avatar.jpg",
  "role": "patient",
  "accountStatus": "active",
  "verificationStatus": "Pending"
}
```

## Endpoints

### 1. Register

- **Method & Path:** `POST /api/auth/register`
- **Request Body:**
  ```json
  {
    "name": "Demo Patient",
    "email": "patient@example.com",
    "password": "UserProvidedPassword",
    "role": "patient",
    "profileImage": "https://example.com/avatar.jpg"
  }
  ```
- **Validation Rules:**
  - `name`: non-empty trimmed string (international characters supported).
  - `email`: valid email address, unique across accounts.
  - `password`: minimum 6 characters, at least 1 uppercase (`A-Z`), at least 1 lowercase (`a-z`).
  - `role`: strictly `"patient"` or `"operator"`.
  - `profileImage`: valid HTTP/HTTPS URL.
- **Success (`201 Created`):** Sets HttpOnly JWT cookie and returns:
  ```json
  {
    "success": true,
    "message": "Authentication successful",
    "data": {
      "user": { "...": "AuthUser" }
    }
  }
  ```

### 2. Email/Password Login

- **Method & Path:** `POST /api/auth/login`
- **Request Body:**
  ```json
  {
    "email": "patient@example.com",
    "password": "UserProvidedPassword"
  }
  ```
- **Success (`200 OK`):** Sets HttpOnly JWT cookie and returns `{ success: true, message, data: { user } }`.

### 3. Google Sign-In

- **Method & Path:** `POST /api/auth/google`
- **Request Body:**
  ```json
  {
    "credential": "GOOGLE_ID_TOKEN",
    "role": "patient"
  }
  ```
  - `credential`: Google Identity Services ID token verified server-side against Google's public keys and `GOOGLE_CLIENT_ID`.
  - `role` (optional): Only applied when creating a new user account from `/register` (`"patient"` or `"operator"`). Ignored for existing accounts.
- **Success (`200 OK`):** Sets HttpOnly JWT cookie and returns `{ success: true, message, data: { user } }`.

### 4. Restore Current Session

- **Method & Path:** `GET /api/auth/me`
- **Success (`200 OK`):** Returns `{ success: true, message, data: { user } }` when the HttpOnly JWT cookie is valid.
- **Unauthenticated (`401 Unauthorized`):** Returned when no cookie is present or the token has expired. Treated by the frontend as guest state without triggering error toasts on normal visits.

### 5. Logout

- **Method & Path:** `POST /api/auth/logout`
- **Success (`200 OK`):** Clears the HttpOnly JWT cookie and returns:
  ```json
  {
    "success": true,
    "message": "Signed out successfully",
    "data": null
  }
  ```

## Standard Error Response

```json
{
  "success": false,
  "message": "Invalid email or password",
  "error": {
    "code": "INVALID_CREDENTIALS"
  }
}
```

### Expected Error Codes

| HTTP Status | Code | Meaning |
| --- | --- | --- |
| `400` | `VALIDATION_ERROR` | Request body failed schema validation or invalid role |
| `401` | `INVALID_CREDENTIALS` | Incorrect email or password |
| `401` | `SESSION_EXPIRED` | Missing, invalid, or expired session cookie |
| `401` | `GOOGLE_AUTH_FAILED` | Google ID token verification failed |
| `403` | `ACCOUNT_SUSPENDED` | Account is suspended by an administrator |
| `403` | `FORBIDDEN` | Authenticated user lacks required role |
| `409` | `EMAIL_ALREADY_EXISTS` | Account with the provided email already exists |

# CareSync — Client Application

**CareSync** is a full-stack telehealth and specialist care booking platform connecting patients, verified medical specialists, clinics, and diagnostic centers.

## Tech Stack

- **Framework:** Next.js (App Router) + TypeScript (Strict Mode)
- **Styling:** Tailwind CSS v4 + shadcn/ui (Radix primitives)
- **Icons & Motion:** Lucide React, Motion
- **Theming:** `next-themes` (Light, Dark, and System modes)
- **Data Fetching:** TanStack Query + Axios (`/api` rewrite to backend origin)
- **Forms & Validation:** React Hook Form + Zod + `@hookform/resolvers`
- **Notifications & Utilities:** Sonner, `date-fns`, Recharts

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables by copying `.env.example` to `.env.local`:
   ```bash
   API_ORIGIN=http://localhost:5000
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   NEXT_PUBLIC_GOOGLE_CLIENT_ID=
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev` — Start the Next.js development server
- `npm run build` — Run the production build
- `npm run start` — Start the production server
- `npm run lint` — Run ESLint checks
- `npm run typecheck` — Run TypeScript validation (`tsc --noEmit`)

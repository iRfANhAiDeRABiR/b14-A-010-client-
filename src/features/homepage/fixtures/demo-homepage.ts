import type {
  HomepageMetrics,
  HomepageOverviewData,
  PublicTestimonial,
} from "@/features/homepage/types/homepage.types";

/**
 * Isolated development-only preview fixtures for Step 05 visual verification.
 * Strictly guarded by NODE_ENV === "development" && NEXT_PUBLIC_ENABLE_DEMO_DATA === "true".
 * Never shown in production builds or as a silent fallback for failed API requests.
 */
export const DEMO_HOMEPAGE_METRICS: HomepageMetrics = {
  completedConsultations: 1248,
  verifiedDoctors: 86,
  activeDepartments: 12,
  satisfactionPercentage: 97.5,
  averageRating: 4.8,
  ratingCount: 426,
};

export const DEMO_TESTIMONIALS: readonly PublicTestimonial[] = [
  {
    id: "preview-review-1",
    displayName: "Nusrat A.",
    avatar: null,
    rating: 5,
    comment:
      "Finding a dermatologist and selecting a convenient appointment time was straightforward. I could manage everything from my dashboard.",
    department: "Dermatology",
    verifiedConsultation: true,
    createdAt: "2026-11-18T10:30:00.000Z",
  },
  {
    id: "preview-review-2",
    displayName: "Tanvir H.",
    avatar: null,
    rating: 5,
    comment:
      "The specialist profiles helped me compare available consultation times and fees before making my appointment.",
    department: "Cardiology",
    verifiedConsultation: true,
    createdAt: "2026-11-24T14:15:00.000Z",
  },
  {
    id: "preview-review-3",
    displayName: "Farhana R.",
    avatar: null,
    rating: 5,
    comment:
      "I appreciated being able to check appointment availability before visiting the clinic. The booking process was simple to follow.",
    department: "Pediatrics",
    verifiedConsultation: true,
    createdAt: "2026-12-02T09:00:00.000Z",
  },
  {
    id: "preview-review-4",
    displayName: "Mahmud S.",
    avatar: null,
    rating: 4,
    comment:
      "The appointment details and payment receipt were easy to find whenever I needed them, and switching between clinic and online visits was clear.",
    department: "Orthopedics",
    verifiedConsultation: true,
    createdAt: "2026-12-10T16:45:00.000Z",
  },
  {
    id: "preview-review-5",
    displayName: "Sadia K.",
    avatar: null,
    rating: 5,
    comment:
      "Reviewing doctor qualifications and consultation modes ahead of time made booking a follow-up for my parents much easier.",
    department: "General Medicine",
    verifiedConsultation: true,
    createdAt: "2026-12-15T11:20:00.000Z",
  },
] as const;

export const DEMO_HOMEPAGE_OVERVIEW: HomepageOverviewData = {
  metrics: DEMO_HOMEPAGE_METRICS,
  testimonials: [...DEMO_TESTIMONIALS],
};

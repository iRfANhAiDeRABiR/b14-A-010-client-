import type { PublicDoctor } from "@/features/doctors/types/doctor.types";

/**
 * Isolated development-only preview fixtures.
 * Only rendered when NODE_ENV === "development" AND NEXT_PUBLIC_ENABLE_DEMO_DATA === "true".
 * Never used in production builds or as an automatic fallback for failed live API requests.
 */
export const DEMO_FEATURED_DOCTORS: readonly PublicDoctor[] = [
  {
    id: "preview-doc-cardiology-1",
    fullName: "Dr. Farhana Rahman",
    professionalTitle: "Senior Consultant Cardiologist",
    profileImage: "/images/doctors/doctor-1.jpg",
    department: {
      id: "preview-dept-cardiology",
      name: "Cardiology",
      slug: "cardiology",
    },
    qualifications: ["MBBS", "MD (Cardiology)", "FCPS"],
    experience: 14,
    clinic: {
      id: "preview-clinic-1",
      name: "United Heart & Vascular Care",
      city: "Dhaka",
    },
    consultationFee: 1500,
    consultationModes: ["In-Person", "Online"],
    averageRating: 4.9,
    totalReviews: 128,
    isVerified: true,
  },
  {
    id: "preview-doc-neurology-2",
    fullName: "Dr. Tanvir Ahmed Chowdhury",
    professionalTitle: "Consultant Neurologist",
    profileImage: "/images/doctors/doctor-2.jpg",
    department: {
      id: "preview-dept-neurology",
      name: "Neurology",
      slug: "neurology",
    },
    qualifications: ["MBBS", "FCPS (Medicine)", "MD (Neurology)"],
    experience: 11,
    clinic: {
      id: "preview-clinic-2",
      name: "Evercare Neuro Sciences Center",
      city: "Dhaka",
    },
    consultationFee: 1400,
    consultationModes: ["In-Person", "Online"],
    averageRating: 4.8,
    totalReviews: 94,
    isVerified: true,
  },
  {
    id: "preview-doc-pediatrics-3",
    fullName: "Dr. Nusrat Jahan",
    professionalTitle: "Pediatric & Child Health Specialist",
    profileImage: "/images/doctors/doctor-3.jpg",
    department: {
      id: "preview-dept-pediatrics",
      name: "Pediatrics",
      slug: "pediatrics",
    },
    qualifications: ["MBBS", "DCH", "FCPS (Pediatrics)"],
    experience: 9,
    clinic: {
      id: "preview-clinic-3",
      name: "Chattogram Children's Care Clinic",
      city: "Chattogram",
    },
    consultationFee: 1000,
    consultationModes: ["In-Person", "Online"],
    averageRating: 4.9,
    totalReviews: 76,
    isVerified: true,
  },
  {
    id: "preview-doc-orthopedics-4",
    fullName: "Dr. Rafiqul Islam",
    professionalTitle: "Orthopedic & Joint Specialist",
    profileImage: "/images/doctors/doctor-4.jpg",
    department: {
      id: "preview-dept-orthopedics",
      name: "Orthopedics",
      slug: "orthopedics",
    },
    qualifications: ["MBBS", "MS (Orthopedics)"],
    experience: 12,
    clinic: {
      id: "preview-clinic-4",
      name: "Sylhet Metro Medical Center",
      city: "Sylhet",
    },
    consultationFee: 1200,
    feeVariesBySlot: true,
    consultationModes: ["In-Person"],
    averageRating: 4.7,
    totalReviews: 62,
    isVerified: true,
  },
] as const;

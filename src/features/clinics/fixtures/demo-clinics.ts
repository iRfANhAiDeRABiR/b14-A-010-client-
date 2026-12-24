import type {
  ClinicFilters,
  ClinicsListResponse,
  PublicClinic,
} from "@/features/clinics/types/clinic.types";
import { DEMO_CATALOG_DOCTORS } from "@/features/doctors/fixtures/demo-doctors";

/**
 * Isolated development-only healthcare facility fixtures.
 * Only used when NODE_ENV === "development" AND NEXT_PUBLIC_ENABLE_DEMO_DATA === "true"
 * or inside isolated unit tests. Never used in production builds.
 */
export const DEMO_CLINICS: readonly PublicClinic[] = [
  {
    id: "preview-clinic-1",
    name: "United Heart & Vascular Care",
    category: "Specialist Clinic",
    description:
      "A dedicated cardiovascular and internal care center equipped with non-invasive cardiac diagnostics, echocardiography, ECG monitoring, and outpatient specialist clinics.",
    image: "/images/about/clinic-1.jpg",
    city: "Dhaka",
    address: "Plot 15, Road 71, Gulshan-2, Dhaka 1212",
    departments: [
      { id: "preview-dept-cardiology", name: "Cardiology", slug: "cardiology" },
      {
        id: "preview-dept-general-medicine",
        name: "General Medicine",
        slug: "general-medicine",
      },
    ],
    availableServices: [
      "Echocardiography & Color Doppler",
      "12-Lead ECG & Holter Monitoring",
      "Hypertension & Lipid Clinic",
      "Tele-Cardiology Follow-Ups",
      "Preventive Cardiac Screening",
    ],
    consultationModes: ["In-Person", "Online"],
    phone: "+880 2-5504-1201",
    openingHours: "Sat – Thu: 8:30 AM – 9:00 PM",
    coordinates: { lat: 23.7925, lng: 90.4078 },
  },
  {
    id: "preview-clinic-2",
    name: "Evercare Neuro Sciences Center",
    category: "Hospital",
    description:
      "Multidisciplinary neurology and neuro-rehabilitation center delivering comprehensive outpatient diagnostics for headache disorders, epilepsy, stroke recovery, and neuromuscular care.",
    image: "/images/about/about-consultation.jpg",
    city: "Dhaka",
    address: "Plot 81, Block E, Bashundhara R/A, Dhaka 1229",
    departments: [
      { id: "preview-dept-neurology", name: "Neurology", slug: "neurology" },
      { id: "preview-dept-orthopedics", name: "Orthopedics", slug: "orthopedics" },
    ],
    availableServices: [
      "EEG & Nerve Conduction Study",
      "Migraine & Headache Clinic",
      "Stroke Rehabilitation Planning",
      "Spine & Neuro-Orthopedic Consultation",
      "Remote Video Second Opinions",
    ],
    consultationModes: ["In-Person", "Online"],
    phone: "+880 2-5503-7242",
    openingHours: "Open Daily: 8:00 AM – 10:00 PM",
    coordinates: { lat: 23.8103, lng: 90.4314 },
  },
  {
    id: "preview-clinic-3",
    name: "Chattogram Children's Care Clinic",
    category: "Specialist Clinic",
    description:
      "Family-centered pediatric outpatient clinic supporting infant growth monitoring, immunization scheduling, respiratory care, and convenient telehealth check-ins for parents.",
    image: "/images/about/about-team.jpg",
    city: "Chattogram",
    address: "House 28, O.R. Nizam Road, Panchlaish, Chattogram 4203",
    departments: [
      { id: "preview-dept-pediatrics", name: "Pediatrics", slug: "pediatrics" },
      {
        id: "preview-dept-general-medicine",
        name: "General Medicine",
        slug: "general-medicine",
      },
    ],
    availableServices: [
      "Pediatric Wellness & Immunization",
      "Child Nutrition & Growth Counseling",
      "Pediatric Asthma & Allergy Care",
      "Same-Day Fever Assessment",
      "Parent Video Consultations",
    ],
    consultationModes: ["In-Person", "Online"],
    phone: "+880 31-255-4810",
    openingHours: "Sat – Thu: 9:00 AM – 8:30 PM",
    coordinates: { lat: 22.3569, lng: 91.8256 },
  },
  {
    id: "preview-clinic-4",
    name: "Sylhet Metro Medical Center",
    category: "Hospital",
    description:
      "Regional multi-specialty medical facility offering orthopedic consultation, digital X-ray imaging, physical rehabilitation, and general outpatient services.",
    image: "/images/auth/login-clinic.jpg",
    city: "Sylhet",
    address: "42 Mirboxtula Main Road, Sylhet 3100",
    departments: [
      { id: "preview-dept-orthopedics", name: "Orthopedics", slug: "orthopedics" },
      {
        id: "preview-dept-dermatology",
        name: "Dermatology",
        slug: "dermatology",
      },
      {
        id: "preview-dept-general-medicine",
        name: "General Medicine",
        slug: "general-medicine",
      },
    ],
    availableServices: [
      "Joint & Sports Injury Assessment",
      "Digital Radiography & Bone Screening",
      "Outpatient Physiotherapy",
      "General Internal Medicine Clinic",
    ],
    consultationModes: ["In-Person"],
    phone: "+880 821-724-319",
    openingHours: "Sat – Thu: 8:00 AM – 9:30 PM",
    coordinates: { lat: 24.8949, lng: 91.8687 },
  },
  {
    id: "preview-clinic-5",
    name: "Gulshan Cardiac & Diagnostic Institute",
    category: "Diagnostic Center",
    description:
      "Accredited outpatient diagnostic and preventive screening facility integrating rapid laboratory testing, cardiac stress testing, and specialist review appointments.",
    image: "/images/auth/register-clinic.jpg",
    city: "Dhaka",
    address: "House 19, Road 113/A, Gulshan-2, Dhaka 1212",
    departments: [
      { id: "preview-dept-cardiology", name: "Cardiology", slug: "cardiology" },
      {
        id: "preview-dept-general-medicine",
        name: "General Medicine",
        slug: "general-medicine",
      },
    ],
    availableServices: [
      "Automated Pathology & Blood Panels",
      "Exercise Tolerance Test (ETT)",
      "Executive Preventive Health Checkups",
      "Digital Report Delivery & Doctor Review",
    ],
    consultationModes: ["In-Person", "Online"],
    phone: "+880 2-5505-8820",
    openingHours: "Open Daily: 7:30 AM – 9:00 PM",
    coordinates: { lat: 23.7949, lng: 90.4143 },
  },
  {
    id: "preview-clinic-10",
    name: "Uttara Skin & Laser Clinic",
    category: "Specialist Clinic",
    description:
      "Modern clinical dermatology and trichology practice focusing on evidence-based care for acne, eczema, chronic skin allergies, pigmentation, and scalp disorders.",
    image: "/images/about/clinic-1.jpg",
    city: "Dhaka",
    address: "House 12, Gareeb-e-Newaz Avenue, Sector 11, Uttara, Dhaka 1230",
    departments: [
      {
        id: "preview-dept-dermatology",
        name: "Dermatology",
        slug: "dermatology",
      },
    ],
    availableServices: [
      "Clinical Dermatology & Dermoscopy",
      "Allergy & Patch Testing",
      "Hair & Scalp Trichology",
      "Photo-Guided Tele-Dermatology",
    ],
    consultationModes: ["Online", "In-Person"],
    phone: "+880 2-4895-3310",
    openingHours: "Sat – Thu: 10:00 AM – 8:30 PM",
    coordinates: { lat: 23.8759, lng: 90.3895 },
  },
  {
    id: "preview-clinic-15",
    name: "Khulna Digital Care Clinic",
    category: "Telehealth Provider",
    description:
      "Telehealth-first outpatient clinic connecting patients across southern Bangladesh with verified dermatology, pediatrics, and primary care doctors over encrypted video visits.",
    image: "/images/healthcare/telehealth-consult.jpg",
    city: "Khulna",
    address: "Level 4, KDA Avenue, Shib Bari More, Khulna 9100",
    departments: [
      {
        id: "preview-dept-dermatology",
        name: "Dermatology",
        slug: "dermatology",
      },
      { id: "preview-dept-pediatrics", name: "Pediatrics", slug: "pediatrics" },
      {
        id: "preview-dept-general-medicine",
        name: "General Medicine",
        slug: "general-medicine",
      },
    ],
    availableServices: [
      "HD Video Specialist Consultations",
      "Digital Prescriptions & Follow-Up Reminders",
      "Lab Report Review Sessions",
      "Chronic Care Check-Ins",
    ],
    consultationModes: ["Online"],
    phone: "+880 41-723-910",
    openingHours: "Open Daily: 9:00 AM – 10:00 PM",
    coordinates: { lat: 22.82, lng: 89.5535 },
  },
  {
    id: "preview-clinic-31",
    name: "Green Road Internal Medicine Center",
    category: "Diagnostic Center",
    description:
      "Comprehensive internal medicine and metabolic health hub supporting diabetes management, thyroid diagnostics, preventive blood work, and chronic care coordination.",
    image: "/images/about/about-consultation.jpg",
    city: "Dhaka",
    address: "64 Green Road, Panthapath Crossing, Dhaka 1205",
    departments: [
      {
        id: "preview-dept-general-medicine",
        name: "General Medicine",
        slug: "general-medicine",
      },
      { id: "preview-dept-neurology", name: "Neurology", slug: "neurology" },
    ],
    availableServices: [
      "Diabetes & HbA1c Monitoring Clinic",
      "Thyroid & Endocrine Panel Screening",
      "Preventive Adult Health Assessments",
      "Same-Day Digital Lab Reports",
    ],
    consultationModes: ["In-Person", "Online"],
    phone: "+880 2-9614-702",
    openingHours: "Sat – Thu: 8:00 AM – 9:00 PM",
    coordinates: { lat: 23.7512, lng: 90.3863 },
  },
] as const;

function countAffiliatedDemoDoctors(clinicId: string): number {
  return DEMO_CATALOG_DOCTORS.filter((doc) => doc.clinic.id === clinicId).length;
}

export function getDemoClinicById(clinicId: string): PublicClinic | null {
  const clinic = DEMO_CLINICS.find((item) => item.id === clinicId);
  if (!clinic) {
    return null;
  }

  return {
    ...clinic,
    doctorCount: countAffiliatedDemoDoctors(clinic.id),
  };
}

export function queryDemoClinics(
  filters: ClinicFilters
): ClinicsListResponse {
  const searchNeedle = filters.search?.trim().toLowerCase() ?? "";
  const locationNeedle = filters.location?.trim().toLowerCase() ?? "";
  const departmentNeedle = filters.department?.trim().toLowerCase() ?? "";

  const matched = DEMO_CLINICS.filter((clinic) => {
    if (searchNeedle) {
      const haystacks = [
        clinic.name,
        clinic.category,
        clinic.city,
        clinic.address,
        clinic.description,
        ...clinic.departments.map((d) => d.name),
        ...clinic.availableServices,
      ];
      if (!haystacks.some((field) => field.toLowerCase().includes(searchNeedle))) {
        return false;
      }
    }

    if (locationNeedle) {
      const matchesLoc =
        clinic.city.toLowerCase().includes(locationNeedle) ||
        clinic.address.toLowerCase().includes(locationNeedle);
      if (!matchesLoc) {
        return false;
      }
    }

    if (departmentNeedle) {
      const slugNeedle = departmentNeedle.replace(/\s+/g, "-");
      const hasDept = clinic.departments.some(
        (d) =>
          d.name.toLowerCase() === departmentNeedle ||
          d.slug.toLowerCase() === slugNeedle
      );
      if (!hasDept) {
        return false;
      }
    }

    if (filters.category && clinic.category !== filters.category) {
      return false;
    }

    return true;
  }).map((clinic) => ({
    ...clinic,
    doctorCount: countAffiliatedDemoDoctors(clinic.id),
  }));

  const total = matched.length;
  const totalPages = total > 0 ? Math.ceil(total / filters.limit) : 0;
  const skip = (filters.page - 1) * filters.limit;
  const pageData = matched.slice(skip, skip + filters.limit);

  return {
    success: true,
    message: "Clinics retrieved successfully",
    data: pageData,
    meta: {
      page: filters.page,
      limit: filters.limit,
      total,
      totalPages,
      hasNextPage: totalPages > 0 && filters.page < totalPages,
      hasPrevPage: filters.page > 1 && totalPages > 0,
    },
  };
}

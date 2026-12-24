import type {
  AdminDepartment,
  AdminDepartmentFilters,
  AdminDepartmentSummary,
  AdminDepartmentsResponse,
  AdminDoctorFilters,
  AdminDoctorItem,
  AdminDoctorSummary,
  AdminDoctorsResponse,
  AdminUser,
  AdminUserDetails,
  AdminUserFilters,
  AdminUserSummary,
  AdminUsersResponse,
  ApproveDoctorPayload,
  ChangeUserRolePayload,
  CreateDepartmentPayload,
  DoctorReviewDetails,
  RejectDoctorPayload,
  UpdateAccountStatusPayload,
  UpdateDepartmentPayload,
  VerifyDoctorPayload,
} from "@/features/admin/types/admin.types";
import type { CredentialBlobResult } from "@/features/admin/services/adminDoctors.service";
import { ApiClientError } from "@/lib/api";

interface InternalDemoUser extends AdminUserDetails {
  passwordHashOmitted?: true;
}

const INITIAL_DEMO_USERS: InternalDemoUser[] = [
  {
    id: "admin-demo-1",
    name: "Dr. Mahfuzur Rahman",
    email: "mahfuz.admin@caresync.demo",
    profileImage: null,
    role: "admin",
    accountStatus: "active",
    phone: "+880 1711-000101",
    createdAt: "2026-01-12T08:30:00.000Z",
    updatedAt: "2026-03-01T10:15:00.000Z",
    isDemoPreview: true,
  },
  {
    id: "user-doc-1",
    name: "Dr. Farhana Rahman",
    email: "farhana.rahman@caresync.demo",
    profileImage: null,
    role: "operator",
    accountStatus: "active",
    phone: "+880 1711-220401",
    createdAt: "2026-02-02T09:00:00.000Z",
    updatedAt: "2026-03-10T11:20:00.000Z",
    isDemoPreview: true,
    professionalProfile: {
      doctorApplicationId: "doc-app-1",
      professionalTitle: "Senior Consultant Cardiologist",
      departmentName: "Cardiology",
      clinicName: "CareSync Heart & Vascular Institute",
      applicationStatus: "approved",
      isVerified: true,
    },
  },
  {
    id: "user-doc-2",
    name: "Dr. Tariqul Islam",
    email: "tariqul.islam@caresync.demo",
    profileImage: null,
    role: "operator",
    accountStatus: "active",
    phone: "+880 1711-220402",
    createdAt: "2026-02-09T10:15:00.000Z",
    updatedAt: "2026-03-11T14:00:00.000Z",
    isDemoPreview: true,
    professionalProfile: {
      doctorApplicationId: "doc-app-2",
      professionalTitle: "Consultant Neurologist",
      departmentName: "Neurology",
      clinicName: "Dhaka Neuro & Spine Center",
      applicationStatus: "approved",
      isVerified: true,
    },
  },
  {
    id: "user-doc-3",
    name: "Dr. Nusrat Jahan",
    email: "nusrat.jahan@caresync.demo",
    profileImage: null,
    role: "operator",
    accountStatus: "active",
    phone: "+880 1711-220403",
    createdAt: "2026-03-04T07:45:00.000Z",
    updatedAt: "2026-03-18T12:30:00.000Z",
    isDemoPreview: true,
    professionalProfile: {
      doctorApplicationId: "doc-app-3",
      professionalTitle: "Specialist Pediatrician",
      departmentName: "Pediatrics",
      clinicName: "Greenline Maternal & Child Hospital",
      applicationStatus: "pending",
      isVerified: false,
    },
  },
  {
    id: "user-doc-4",
    name: "Dr. Kamrul Hasan",
    email: "kamrul.hasan@caresync.demo",
    profileImage: null,
    role: "operator",
    accountStatus: "active",
    phone: "+880 1711-220404",
    createdAt: "2026-03-08T13:20:00.000Z",
    updatedAt: "2026-03-21T09:10:00.000Z",
    isDemoPreview: true,
    professionalProfile: {
      doctorApplicationId: "doc-app-4",
      professionalTitle: "Associate Orthopedic Surgeon",
      departmentName: "Orthopedics",
      clinicName: "Metro Bone & Joint Care",
      applicationStatus: "pending",
      isVerified: false,
    },
  },
  {
    id: "user-doc-5",
    name: "Dr. Sadia Afrin",
    email: "sadia.afrin@caresync.demo",
    profileImage: null,
    role: "operator",
    accountStatus: "active",
    phone: "+880 1711-220405",
    createdAt: "2026-02-20T11:00:00.000Z",
    updatedAt: "2026-03-15T16:40:00.000Z",
    isDemoPreview: true,
    professionalProfile: {
      doctorApplicationId: "doc-app-5",
      professionalTitle: "Consultant Dermatologist",
      departmentName: "Dermatology",
      clinicName: "Crescent Skin & Laser Clinic",
      applicationStatus: "approved",
      isVerified: false,
    },
  },
  {
    id: "user-doc-6",
    name: "Dr. Ashfaq Chowdhury",
    email: "ashfaq.chowdhury@caresync.demo",
    profileImage: null,
    role: "operator",
    accountStatus: "suspended",
    phone: "+880 1711-220406",
    suspensionReason: "Pending verification audit for updated medical council license.",
    createdAt: "2026-01-25T14:10:00.000Z",
    updatedAt: "2026-03-19T18:00:00.000Z",
    isDemoPreview: true,
    professionalProfile: {
      doctorApplicationId: "doc-app-6",
      professionalTitle: "General Medicine Physician",
      departmentName: "General Medicine",
      clinicName: "CareSync Polyclinic Banani",
      applicationStatus: "rejected",
      isVerified: false,
    },
  },
  {
    id: "user-patient-1",
    name: "Ayesha Siddiqua",
    email: "ayesha.patient@caresync.demo",
    profileImage: null,
    role: "patient",
    accountStatus: "active",
    phone: "+880 1811-550101",
    createdAt: "2026-02-14T15:30:00.000Z",
    updatedAt: "2026-03-14T08:45:00.000Z",
    isDemoPreview: true,
  },
  {
    id: "user-patient-2",
    name: "Tanvir Ahmed",
    email: "tanvir.ahmed@caresync.demo",
    profileImage: null,
    role: "patient",
    accountStatus: "active",
    phone: "+880 1811-550102",
    createdAt: "2026-03-01T12:15:00.000Z",
    updatedAt: "2026-03-16T10:05:00.000Z",
    isDemoPreview: true,
  },
  {
    id: "user-patient-3",
    name: "Rafiqul Islam",
    email: "rafiqul.islam@caresync.demo",
    profileImage: null,
    role: "patient",
    accountStatus: "suspended",
    phone: "+880 1811-550103",
    suspensionReason: "Repeated unverified chargeback attempts on reserved slots.",
    createdAt: "2026-02-18T17:00:00.000Z",
    updatedAt: "2026-03-12T15:25:00.000Z",
    isDemoPreview: true,
  },
];

const INITIAL_DEMO_DOCTORS: DoctorReviewDetails[] = [
  {
    id: "doc-app-3",
    userId: "user-doc-3",
    name: "Dr. Nusrat Jahan",
    email: "nusrat.jahan@caresync.demo",
    profileImage: null,
    phone: "+880 1711-220403",
    professionalTitle: "Specialist Pediatrician",
    departmentId: "dept-pediatrics",
    departmentName: "Pediatrics",
    registrationNumber: "BMDC-A-64920",
    experience: 8,
    specialization: "Pediatric Immunology & Neonatal Care",
    biography:
      "Board-certified pediatrician focusing on preventive childhood immunization, developmental screening, and acute pediatric care across Dhaka.",
    medicalConditions: [
      "Childhood Asthma",
      "Neonatal Jaundice",
      "Pediatric Allergies",
      "Growth & Nutrition",
    ],
    qualifications: [
      {
        degree: "MBBS",
        institution: "Dhaka Medical College",
        year: 2016,
      },
      {
        degree: "FCPS (Pediatrics)",
        institution: "Bangladesh College of Physicians and Surgeons",
        year: 2021,
      },
    ],
    clinicId: "clinic-3",
    clinicName: "Greenline Maternal & Child Hospital",
    clinicAddress: "House 24, Road 7, Dhanmondi, Dhaka",
    city: "Dhaka",
    consultationFee: 1100,
    consultationModes: ["In-Person", "Online"],
    applicationStatus: "pending",
    isVerified: false,
    accountStatus: "active",
    submittedAt: "2026-03-18T12:30:00.000Z",
    reviewedAt: null,
    documents: [
      {
        id: "cred-doc-3-1",
        category: "medical_license",
        fileName: "bmdc-registration-64920.pdf",
        mimeType: "application/pdf",
        fileSize: 245120,
        uploadedAt: "2026-03-18T12:25:00.000Z",
      },
      {
        id: "cred-doc-3-2",
        category: "professional_certificate",
        fileName: "fcps-pediatrics-certificate.png",
        mimeType: "image/png",
        fileSize: 184320,
        uploadedAt: "2026-03-18T12:28:00.000Z",
      },
    ],
    isDemoPreview: true,
  },
  {
    id: "doc-app-4",
    userId: "user-doc-4",
    name: "Dr. Kamrul Hasan",
    email: "kamrul.hasan@caresync.demo",
    profileImage: null,
    phone: "+880 1711-220404",
    professionalTitle: "Associate Orthopedic Surgeon",
    departmentId: "dept-orthopedics",
    departmentName: "Orthopedics",
    registrationNumber: "BMDC-A-58310",
    experience: 11,
    specialization: "Sports Medicine & Arthroscopic Reconstruction",
    biography:
      "Experienced orthopedic surgeon specializing in minimally invasive knee and shoulder arthroscopy, sports injury recovery, and joint preservation.",
    medicalConditions: [
      "ACL & Meniscus Tears",
      "Osteoarthritis",
      "Rotator Cuff Injury",
      "Spinal Disc Herniation",
    ],
    qualifications: [
      {
        degree: "MBBS",
        institution: "Chittagong Medical College",
        year: 2013,
      },
      {
        degree: "MS (Orthopedics)",
        institution: "NITOR (Pongu Hospital)",
        year: 2019,
      },
    ],
    clinicId: "clinic-4",
    clinicName: "Metro Bone & Joint Care",
    clinicAddress: "Plot 12, Gulshan Circle 2, Dhaka",
    city: "Dhaka",
    consultationFee: 1400,
    consultationModes: ["In-Person", "Online"],
    applicationStatus: "pending",
    isVerified: false,
    accountStatus: "active",
    submittedAt: "2026-03-21T09:10:00.000Z",
    resubmittedAt: "2026-03-21T09:10:00.000Z",
    previousDecision:
      "Initial scan of MS Orthopedics degree certificate had cropped registration seal; applicant uploaded full-page certified copy.",
    reviewedAt: null,
    documents: [
      {
        id: "cred-doc-4-1",
        category: "medical_license",
        fileName: "bmdc-license-58310.pdf",
        mimeType: "application/pdf",
        fileSize: 312400,
        uploadedAt: "2026-03-21T09:05:00.000Z",
      },
      {
        id: "cred-doc-4-2",
        category: "degree_certificate",
        fileName: "ms-orthopedics-transcript.pdf",
        mimeType: "application/pdf",
        fileSize: 421900,
        uploadedAt: "2026-03-21T09:08:00.000Z",
      },
    ],
    isDemoPreview: true,
  },
  {
    id: "doc-app-1",
    userId: "user-doc-1",
    name: "Dr. Farhana Rahman",
    email: "farhana.rahman@caresync.demo",
    profileImage: null,
    phone: "+880 1711-220401",
    professionalTitle: "Senior Consultant Cardiologist",
    departmentId: "dept-cardiology",
    departmentName: "Cardiology",
    registrationNumber: "BMDC-A-41290",
    experience: 14,
    specialization: "Interventional Cardiology & Preventive Heart Care",
    biography:
      "Senior clinical cardiologist focused on hypertension management, non-invasive echocardiography diagnostics, and post-coronary care.",
    medicalConditions: [
      "Hypertension",
      "Arrhythmia",
      "Coronary Artery Disease",
      "Heart Failure Management",
    ],
    qualifications: [
      {
        degree: "MBBS",
        institution: "Dhaka Medical College",
        year: 2010,
      },
      {
        degree: "MD (Cardiology)",
        institution: "NICVD",
        year: 2016,
      },
    ],
    clinicId: "clinic-1",
    clinicName: "CareSync Heart & Vascular Institute",
    clinicAddress: "Road 11, Banani, Dhaka",
    city: "Dhaka",
    consultationFee: 1500,
    consultationModes: ["In-Person", "Online"],
    applicationStatus: "approved",
    isVerified: true,
    accountStatus: "active",
    submittedAt: "2026-02-02T09:00:00.000Z",
    reviewedAt: "2026-02-03T11:30:00.000Z",
    documents: [
      {
        id: "cred-doc-1-1",
        category: "medical_license",
        fileName: "bmdc-cardiology-41290.pdf",
        mimeType: "application/pdf",
        fileSize: 280000,
        uploadedAt: "2026-02-02T08:50:00.000Z",
      },
    ],
    isDemoPreview: true,
  },
  {
    id: "doc-app-2",
    userId: "user-doc-2",
    name: "Dr. Tariqul Islam",
    email: "tariqul.islam@caresync.demo",
    profileImage: null,
    phone: "+880 1711-220402",
    professionalTitle: "Consultant Neurologist",
    departmentId: "dept-neurology",
    departmentName: "Neurology",
    registrationNumber: "BMDC-A-47815",
    experience: 12,
    specialization: "Stroke Rehabilitation & Headache Medicine",
    biography:
      "Clinical neurologist managing chronic migraine, neuropathic disorders, epilepsy follow-up, and cerebrovascular recovery.",
    medicalConditions: [
      "Chronic Migraine",
      "Epilepsy",
      "Stroke Recovery",
      "Peripheral Neuropathy",
    ],
    qualifications: [
      {
        degree: "MBBS",
        institution: "Sir Salimullah Medical College",
        year: 2012,
      },
      {
        degree: "MD (Neurology)",
        institution: "BSMMU",
        year: 2018,
      },
    ],
    clinicId: "clinic-2",
    clinicName: "Dhaka Neuro & Spine Center",
    clinicAddress: "Panthapath, Dhaka",
    city: "Dhaka",
    consultationFee: 1600,
    consultationModes: ["In-Person", "Online"],
    applicationStatus: "approved",
    isVerified: true,
    accountStatus: "active",
    submittedAt: "2026-02-09T10:15:00.000Z",
    reviewedAt: "2026-02-10T14:20:00.000Z",
    documents: [
      {
        id: "cred-doc-2-1",
        category: "medical_license",
        fileName: "bmdc-neurology-47815.pdf",
        mimeType: "application/pdf",
        fileSize: 265000,
        uploadedAt: "2026-02-09T10:00:00.000Z",
      },
    ],
    isDemoPreview: true,
  },
  {
    id: "doc-app-5",
    userId: "user-doc-5",
    name: "Dr. Sadia Afrin",
    email: "sadia.afrin@caresync.demo",
    profileImage: null,
    phone: "+880 1711-220405",
    professionalTitle: "Consultant Dermatologist",
    departmentId: "dept-dermatology",
    departmentName: "Dermatology",
    registrationNumber: "BMDC-A-61042",
    experience: 7,
    specialization: "Clinical Dermatology & Eczema Care",
    biography:
      "Dermatologist treating atopic dermatitis, chronic acne, scalp conditions, and autoimmune skin inflammation.",
    medicalConditions: ["Atopic Eczema", "Cystic Acne", "Psoriasis", "Alopecia"],
    qualifications: [
      {
        degree: "MBBS",
        institution: "Rajshahi Medical College",
        year: 2017,
      },
      {
        degree: "DDV",
        institution: "BSMMU",
        year: 2021,
      },
    ],
    clinicId: "clinic-5",
    clinicName: "Crescent Skin & Laser Clinic",
    clinicAddress: "Sector 7, Uttara, Dhaka",
    city: "Dhaka",
    consultationFee: 1000,
    consultationModes: ["In-Person", "Online"],
    applicationStatus: "approved",
    isVerified: false,
    accountStatus: "active",
    submittedAt: "2026-02-20T11:00:00.000Z",
    reviewedAt: "2026-02-22T09:40:00.000Z",
    documents: [
      {
        id: "cred-doc-5-1",
        category: "medical_license",
        fileName: "bmdc-derma-61042.pdf",
        mimeType: "application/pdf",
        fileSize: 210400,
        uploadedAt: "2026-02-20T10:55:00.000Z",
      },
    ],
    isDemoPreview: true,
  },
  {
    id: "doc-app-6",
    userId: "user-doc-6",
    name: "Dr. Ashfaq Chowdhury",
    email: "ashfaq.chowdhury@caresync.demo",
    profileImage: null,
    phone: "+880 1711-220406",
    professionalTitle: "General Medicine Physician",
    departmentId: "dept-general-medicine",
    departmentName: "General Medicine",
    registrationNumber: "BMDC-A-53199",
    experience: 9,
    specialization: "Internal Medicine & Metabolic Health",
    biography:
      "Internal medicine physician focused on diabetes prevention, thyroid management, and adult primary care.",
    medicalConditions: [
      "Type 2 Diabetes",
      "Hypothyroidism",
      "Seasonal Viral Fever",
    ],
    qualifications: [
      {
        degree: "MBBS",
        institution: "Sylhet MAG Osmani Medical College",
        year: 2015,
      },
    ],
    clinicId: "clinic-6",
    clinicName: "CareSync Polyclinic Banani",
    clinicAddress: "Road 4, Banani, Dhaka",
    city: "Dhaka",
    consultationFee: 900,
    consultationModes: ["In-Person", "Online"],
    applicationStatus: "rejected",
    isVerified: false,
    accountStatus: "suspended",
    suspensionReason:
      "Pending verification audit for updated medical council license.",
    rejectionReason:
      "Uploaded BMDC renewal receipt expired in December 2025. Please upload your renewed annual certificate to reapply.",
    submittedAt: "2026-01-25T14:10:00.000Z",
    reviewedAt: "2026-01-28T16:00:00.000Z",
    documents: [
      {
        id: "cred-doc-6-1",
        category: "medical_license",
        fileName: "bmdc-renewal-receipt.pdf",
        mimeType: "application/pdf",
        fileSize: 175800,
        uploadedAt: "2026-01-25T14:05:00.000Z",
      },
    ],
    isDemoPreview: true,
  },
];

const INITIAL_DEMO_DEPARTMENTS: AdminDepartment[] = [
  {
    id: "dept-cardiology",
    name: "Cardiology",
    slug: "cardiology",
    description:
      "Comprehensive heart, blood pressure, arrhythmia, and preventive cardiovascular care.",
    icon: "heart-pulse",
    doctorCount: 18,
    isActive: true,
    createdAt: "2026-01-05T08:00:00.000Z",
    updatedAt: "2026-02-14T10:00:00.000Z",
    isDemoPreview: true,
  },
  {
    id: "dept-neurology",
    name: "Neurology",
    slug: "neurology",
    description:
      "Specialist diagnostics and ongoing treatment for stroke recovery, migraine, and nerve health.",
    icon: "brain",
    doctorCount: 14,
    isActive: true,
    createdAt: "2026-01-06T08:00:00.000Z",
    updatedAt: "2026-02-14T10:00:00.000Z",
    isDemoPreview: true,
  },
  {
    id: "dept-pediatrics",
    name: "Pediatrics",
    slug: "pediatrics",
    description:
      "Gentle infant, child, and adolescent healthcare covering immunizations and nutrition.",
    icon: "baby",
    doctorCount: 22,
    isActive: true,
    createdAt: "2026-01-07T08:00:00.000Z",
    updatedAt: "2026-02-14T10:00:00.000Z",
    isDemoPreview: true,
  },
  {
    id: "dept-dermatology",
    name: "Dermatology",
    slug: "dermatology",
    description:
      "Evidence-based skin, hair, allergy, and chronic inflammatory dermatology consultations.",
    icon: "sparkles",
    doctorCount: 16,
    isActive: true,
    createdAt: "2026-01-08T08:00:00.000Z",
    updatedAt: "2026-02-14T10:00:00.000Z",
    isDemoPreview: true,
  },
  {
    id: "dept-orthopedics",
    name: "Orthopedics",
    slug: "orthopedics",
    description:
      "Joint preservation, sports injury rehabilitation, spine evaluation, and bone care.",
    icon: "bone",
    doctorCount: 15,
    isActive: true,
    createdAt: "2026-01-09T08:00:00.000Z",
    updatedAt: "2026-02-14T10:00:00.000Z",
    isDemoPreview: true,
  },
  {
    id: "dept-general-medicine",
    name: "General Medicine",
    slug: "general-medicine",
    description:
      "Primary care physicians for fever workups, preventive screening, and chronic disease follow-up.",
    icon: "stethoscope",
    doctorCount: 28,
    isActive: true,
    createdAt: "2026-01-10T08:00:00.000Z",
    updatedAt: "2026-02-14T10:00:00.000Z",
    isDemoPreview: true,
  },
  {
    id: "dept-ophthalmology",
    name: "Ophthalmology",
    slug: "ophthalmology",
    description:
      "Comprehensive eye exams, retinal screening, and vision care specialists.",
    icon: "eye",
    doctorCount: 0,
    isActive: false,
    createdAt: "2026-02-01T08:00:00.000Z",
    updatedAt: "2026-02-20T10:00:00.000Z",
    isDemoPreview: true,
  },
];

let demoUsersState: InternalDemoUser[] = structuredClone(INITIAL_DEMO_USERS);
let demoDoctorsState: DoctorReviewDetails[] = structuredClone(
  INITIAL_DEMO_DOCTORS
);
let demoDepartmentsState: AdminDepartment[] = structuredClone(
  INITIAL_DEMO_DEPARTMENTS
);

export function resetDemoAdminFixtures(): void {
  demoUsersState = structuredClone(INITIAL_DEMO_USERS);
  demoDoctorsState = structuredClone(INITIAL_DEMO_DOCTORS);
  demoDepartmentsState = structuredClone(INITIAL_DEMO_DEPARTMENTS);
}

function buildUserSummary(users: InternalDemoUser[]): AdminUserSummary {
  return {
    totalUsers: users.length,
    patientCount: users.filter((u) => u.role === "patient").length,
    operatorCount: users.filter((u) => u.role === "operator").length,
    adminCount: users.filter((u) => u.role === "admin").length,
    suspendedCount: users.filter((u) => u.accountStatus === "suspended").length,
  };
}

function buildDoctorSummary(doctors: DoctorReviewDetails[]): AdminDoctorSummary {
  return {
    totalDoctors: doctors.length,
    pendingApplications: doctors.filter(
      (d) => d.applicationStatus === "pending"
    ).length,
    approvedDoctors: doctors.filter((d) => d.applicationStatus === "approved")
      .length,
    rejectedApplications: doctors.filter(
      (d) => d.applicationStatus === "rejected"
    ).length,
    verifiedDoctors: doctors.filter((d) => d.isVerified).length,
    suspendedDoctors: doctors.filter((d) => d.accountStatus === "suspended")
      .length,
  };
}

function buildDepartmentSummary(
  departments: AdminDepartment[]
): AdminDepartmentSummary {
  return {
    totalDepartments: departments.length,
    activeDepartments: departments.filter((d) => d.isActive !== false).length,
    inactiveDepartments: departments.filter((d) => d.isActive === false).length,
    assignedDoctorsCount: departments.reduce(
      (acc, d) => acc + (d.doctorCount ?? 0),
      0
    ),
  };
}

export function queryDemoAdminUsers(
  filters: AdminUserFilters
): AdminUsersResponse {
  const search = filters.search?.trim().toLowerCase() ?? "";

  let filtered = demoUsersState.filter((user) => {
    if (search) {
      const hay = `${user.name} ${user.email}`.toLowerCase();
      if (!hay.includes(search)) {
        return false;
      }
    }
    if (filters.role && user.role !== filters.role) {
      return false;
    }
    if (filters.status && user.accountStatus !== filters.status) {
      return false;
    }
    return true;
  });

  filtered = [...filtered].sort((a, b) => {
    switch (filters.sort) {
      case "oldest":
        return a.createdAt.localeCompare(b.createdAt);
      case "name_asc":
        return a.name.localeCompare(b.name);
      case "name_desc":
        return b.name.localeCompare(a.name);
      case "newest":
      default:
        return b.createdAt.localeCompare(a.createdAt);
    }
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / filters.limit));
  const safePage = Math.min(Math.max(1, filters.page), totalPages);
  const start = (safePage - 1) * filters.limit;

  const pageItems: AdminUser[] = filtered
    .slice(start, start + filters.limit)
    .map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      profileImage: u.profileImage,
      role: u.role,
      accountStatus: u.accountStatus,
      createdAt: u.createdAt,
      updatedAt: u.updatedAt,
      isDemoPreview: true,
    }));

  return {
    success: true,
    message: "Development preview users loaded.",
    data: pageItems,
    meta: {
      page: safePage,
      limit: filters.limit,
      total,
      totalPages,
    },
    summary: buildUserSummary(demoUsersState),
  };
}

export function getDemoAdminUserDetails(userId: string): AdminUserDetails {
  const found = demoUsersState.find((u) => u.id === userId);
  if (!found) {
    throw new ApiClientError({
      status: 404,
      code: "USER_NOT_FOUND",
      message: "User account could not be found.",
    });
  }
  return structuredClone(found);
}

export function changeDemoAdminUserRole(
  userId: string,
  payload: ChangeUserRolePayload,
  currentAdminId?: string | null
): AdminUserDetails {
  if (currentAdminId && userId === currentAdminId && payload.role !== "admin") {
    throw new ApiClientError({
      status: 400,
      code: "SELF_DEMOTION_FORBIDDEN",
      message: "You cannot remove your own administrator privileges.",
    });
  }

  const idx = demoUsersState.findIndex((u) => u.id === userId);
  if (idx === -1) {
    throw new ApiClientError({
      status: 404,
      code: "USER_NOT_FOUND",
      message: "User account could not be found.",
    });
  }

  const updated: InternalDemoUser = {
    ...demoUsersState[idx],
    role: payload.role,
    updatedAt: new Date().toISOString(),
  };
  demoUsersState[idx] = updated;
  return structuredClone(updated);
}

export function updateDemoAdminUserStatus(
  userId: string,
  payload: UpdateAccountStatusPayload,
  currentAdminId?: string | null
): AdminUserDetails {
  if (
    currentAdminId &&
    userId === currentAdminId &&
    payload.status === "suspended"
  ) {
    throw new ApiClientError({
      status: 400,
      code: "SELF_SUSPENSION_FORBIDDEN",
      message: "You cannot suspend your own administrator account.",
    });
  }

  const idx = demoUsersState.findIndex((u) => u.id === userId);
  if (idx === -1) {
    throw new ApiClientError({
      status: 404,
      code: "USER_NOT_FOUND",
      message: "User account could not be found.",
    });
  }

  const updated: InternalDemoUser = {
    ...demoUsersState[idx],
    accountStatus: payload.status,
    suspensionReason:
      payload.status === "suspended" ? payload.reason?.trim() || null : null,
    updatedAt: new Date().toISOString(),
  };
  demoUsersState[idx] = updated;

  const docIdx = demoDoctorsState.findIndex((d) => d.userId === userId);
  if (docIdx !== -1) {
    demoDoctorsState[docIdx] = {
      ...demoDoctorsState[docIdx],
      accountStatus: payload.status,
      suspensionReason:
        payload.status === "suspended" ? payload.reason?.trim() || null : null,
    };
  }

  return structuredClone(updated);
}

export function queryDemoAdminDoctors(
  filters: AdminDoctorFilters
): AdminDoctorsResponse {
  const search = filters.search?.trim().toLowerCase() ?? "";

  let filtered = demoDoctorsState.filter((doc) => {
    if (filters.tab !== "all" && doc.applicationStatus !== filters.tab) {
      return false;
    }
    if (search) {
      const hay =
        `${doc.name} ${doc.email} ${doc.registrationNumber} ${doc.professionalTitle} ${doc.departmentName}`.toLowerCase();
      if (!hay.includes(search)) {
        return false;
      }
    }
    if (filters.departmentId && doc.departmentId !== filters.departmentId) {
      return false;
    }
    if (filters.verification === "verified" && !doc.isVerified) {
      return false;
    }
    if (filters.verification === "unverified" && doc.isVerified) {
      return false;
    }
    if (
      filters.accountStatus !== "all" &&
      doc.accountStatus !== filters.accountStatus
    ) {
      return false;
    }
    return true;
  });

  filtered = [...filtered].sort((a, b) => {
    switch (filters.sort) {
      case "oldest":
        return a.submittedAt.localeCompare(b.submittedAt);
      case "name_asc":
        return a.name.localeCompare(b.name);
      case "experience_desc":
        return b.experience - a.experience;
      case "newest":
      default:
        return b.submittedAt.localeCompare(a.submittedAt);
    }
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / filters.limit));
  const safePage = Math.min(Math.max(1, filters.page), totalPages);
  const start = (safePage - 1) * filters.limit;

  const items: AdminDoctorItem[] = filtered
    .slice(start, start + filters.limit)
    .map((d) => ({
      id: d.id,
      userId: d.userId,
      name: d.name,
      email: d.email,
      profileImage: d.profileImage,
      professionalTitle: d.professionalTitle,
      departmentId: d.departmentId,
      departmentName: d.departmentName,
      registrationNumber: d.registrationNumber,
      experience: d.experience,
      applicationStatus: d.applicationStatus,
      isVerified: d.isVerified,
      accountStatus: d.accountStatus,
      submittedAt: d.submittedAt,
      reviewedAt: d.reviewedAt,
      isDemoPreview: true,
    }));

  return {
    success: true,
    message: "Development preview doctor records loaded.",
    data: items,
    meta: {
      page: safePage,
      limit: filters.limit,
      total,
      totalPages,
    },
    summary: buildDoctorSummary(demoDoctorsState),
  };
}

export function getDemoAdminDoctorDetails(
  doctorId: string
): DoctorReviewDetails {
  const found = demoDoctorsState.find((d) => d.id === doctorId);
  if (!found) {
    throw new ApiClientError({
      status: 404,
      code: "DOCTOR_NOT_FOUND",
      message: "Doctor application or profile could not be found.",
    });
  }
  return structuredClone(found);
}

export function approveDemoAdminDoctor(
  doctorId: string,
  payload: ApproveDoctorPayload
): DoctorReviewDetails {
  if (!payload.reviewedChecklist) {
    throw new ApiClientError({
      status: 422,
      code: "CHECKLIST_REQUIRED",
      message: "Complete all credential review confirmations before approving.",
    });
  }

  const idx = demoDoctorsState.findIndex((d) => d.id === doctorId);
  if (idx === -1) {
    throw new ApiClientError({
      status: 404,
      code: "DOCTOR_NOT_FOUND",
      message: "Doctor application could not be found.",
    });
  }

  if (demoDoctorsState[idx].applicationStatus === "approved") {
    throw new ApiClientError({
      status: 409,
      code: "ALREADY_APPROVED",
      message: "This doctor application has already been approved.",
    });
  }

  const updated: DoctorReviewDetails = {
    ...demoDoctorsState[idx],
    applicationStatus: "approved",
    rejectionReason: null,
    reviewedAt: new Date().toISOString(),
  };
  demoDoctorsState[idx] = updated;

  const userIdx = demoUsersState.findIndex((u) => u.id === updated.userId);
  if (userIdx !== -1 && demoUsersState[userIdx].professionalProfile) {
    demoUsersState[userIdx] = {
      ...demoUsersState[userIdx],
      professionalProfile: {
        ...demoUsersState[userIdx].professionalProfile!,
        applicationStatus: "approved",
      },
    };
  }

  return structuredClone(updated);
}

export function rejectDemoAdminDoctor(
  doctorId: string,
  payload: RejectDoctorPayload
): DoctorReviewDetails {
  const idx = demoDoctorsState.findIndex((d) => d.id === doctorId);
  if (idx === -1) {
    throw new ApiClientError({
      status: 404,
      code: "DOCTOR_NOT_FOUND",
      message: "Doctor application could not be found.",
    });
  }

  const updated: DoctorReviewDetails = {
    ...demoDoctorsState[idx],
    applicationStatus: "rejected",
    isVerified: false,
    rejectionReason: payload.reason.trim(),
    reviewedAt: new Date().toISOString(),
  };
  demoDoctorsState[idx] = updated;

  const userIdx = demoUsersState.findIndex((u) => u.id === updated.userId);
  if (userIdx !== -1 && demoUsersState[userIdx].professionalProfile) {
    demoUsersState[userIdx] = {
      ...demoUsersState[userIdx],
      professionalProfile: {
        ...demoUsersState[userIdx].professionalProfile!,
        applicationStatus: "rejected",
        isVerified: false,
      },
    };
  }

  return structuredClone(updated);
}

export function verifyDemoAdminDoctor(
  doctorId: string,
  payload: VerifyDoctorPayload
): DoctorReviewDetails {
  const idx = demoDoctorsState.findIndex((d) => d.id === doctorId);
  if (idx === -1) {
    throw new ApiClientError({
      status: 404,
      code: "DOCTOR_NOT_FOUND",
      message: "Doctor record could not be found.",
    });
  }

  if (demoDoctorsState[idx].applicationStatus !== "approved") {
    throw new ApiClientError({
      status: 409,
      code: "APPROVAL_REQUIRED_FOR_VERIFICATION",
      message:
        "Approve this doctor's application before updating their verification badge.",
    });
  }

  const updated: DoctorReviewDetails = {
    ...demoDoctorsState[idx],
    isVerified: payload.isVerified,
    reviewedAt: new Date().toISOString(),
  };
  demoDoctorsState[idx] = updated;

  const userIdx = demoUsersState.findIndex((u) => u.id === updated.userId);
  if (userIdx !== -1 && demoUsersState[userIdx].professionalProfile) {
    demoUsersState[userIdx] = {
      ...demoUsersState[userIdx],
      professionalProfile: {
        ...demoUsersState[userIdx].professionalProfile!,
        isVerified: payload.isVerified,
      },
    };
  }

  return structuredClone(updated);
}

function createSyntheticPdfBlob(title: string): Blob {
  const sanitizedTitle = title.replace(/[()\\]/g, "");
  const streamContent = `BT /F1 14 Tf 50 720 Td (CareSync Preview Credential Document) Tj 0 -24 Td (${sanitizedTitle}) Tj ET`;
  const pdfText = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj
4 0 obj << /Length ${streamContent.length} >> stream
${streamContent}
endstream endobj
5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000240 00000 n 
0000000390 00000 n 
trailer << /Size 6 /Root 1 0 R >>
startxref
458
%%EOF`;
  return new Blob([pdfText], { type: "application/pdf" });
}

const VALID_1X1_PNG_BYTES = new Uint8Array([
  137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82, 0, 0, 0, 1, 0,
  0, 0, 1, 8, 6, 0, 0, 0, 31, 21, 196, 137, 0, 0, 0, 10, 73, 68, 65, 84, 120,
  156, 99, 0, 1, 0, 0, 5, 0, 1, 13, 10, 45, 180, 0, 0, 0, 0, 73, 69, 78, 68, 174,
  66, 96, 130,
]);

export function fetchDemoCredentialDocument(
  doctorId: string,
  documentId: string,
  fallbackFilename: string
): CredentialBlobResult {
  const doctor = demoDoctorsState.find((d) => d.id === doctorId);
  const doc = doctor?.documents.find((d) => d.id === documentId);
  const mimeType =
    doc?.mimeType === "image/png" || doc?.mimeType === "image/jpeg"
      ? doc.mimeType
      : "application/pdf";

  const blob =
    mimeType === "image/png" || mimeType === "image/jpeg"
      ? new Blob([VALID_1X1_PNG_BYTES], { type: mimeType })
      : createSyntheticPdfBlob(fallbackFilename);

  return {
    blob,
    mimeType,
    filename: doc?.fileName || fallbackFilename,
  };
}

export function queryDemoAdminDepartments(
  filters: AdminDepartmentFilters
): AdminDepartmentsResponse {
  const search = filters.search?.trim().toLowerCase() ?? "";

  let filtered = demoDepartmentsState.filter((dept) => {
    if (search) {
      const hay = `${dept.name} ${dept.slug} ${dept.description}`.toLowerCase();
      if (!hay.includes(search)) {
        return false;
      }
    }
    if (filters.status === "active" && dept.isActive === false) {
      return false;
    }
    if (filters.status === "inactive" && dept.isActive !== false) {
      return false;
    }
    return true;
  });

  filtered = [...filtered].sort((a, b) => {
    if (filters.sort === "newest") {
      return (b.createdAt ?? "").localeCompare(a.createdAt ?? "");
    }
    return a.name.localeCompare(b.name);
  });

  return {
    success: true,
    message: "Development preview departments loaded.",
    data: structuredClone(filtered),
    summary: buildDepartmentSummary(demoDepartmentsState),
  };
}

export function createDemoAdminDepartment(
  payload: CreateDepartmentPayload
): AdminDepartment {
  const cleanName = payload.name.trim();
  const cleanSlug = payload.slug.trim().toLowerCase();

  const duplicate = demoDepartmentsState.find(
    (d) =>
      d.slug.toLowerCase() === cleanSlug ||
      d.name.toLowerCase() === cleanName.toLowerCase()
  );
  if (duplicate) {
    throw new ApiClientError({
      status: 409,
      code: "DEPARTMENT_CONFLICT",
      message: `A department with slug "${cleanSlug}" or name "${cleanName}" already exists.`,
    });
  }

  const now = new Date().toISOString();
  const created: AdminDepartment = {
    id: `dept-${Date.now()}`,
    name: cleanName,
    slug: cleanSlug,
    description: payload.description.trim(),
    icon: payload.icon.trim(),
    doctorCount: 0,
    isActive: payload.isActive,
    createdAt: now,
    updatedAt: now,
    isDemoPreview: true,
  };
  demoDepartmentsState = [created, ...demoDepartmentsState];
  return structuredClone(created);
}

export function updateDemoAdminDepartment(
  departmentId: string,
  payload: UpdateDepartmentPayload
): AdminDepartment {
  const idx = demoDepartmentsState.findIndex((d) => d.id === departmentId);
  if (idx === -1) {
    throw new ApiClientError({
      status: 404,
      code: "DEPARTMENT_NOT_FOUND",
      message: "Medical department could not be found.",
    });
  }

  const nextName =
    payload.name !== undefined
      ? payload.name.trim()
      : demoDepartmentsState[idx].name;
  const nextSlug =
    payload.slug !== undefined
      ? payload.slug.trim().toLowerCase()
      : demoDepartmentsState[idx].slug;

  const duplicate = demoDepartmentsState.find(
    (d) =>
      d.id !== departmentId &&
      (d.slug.toLowerCase() === nextSlug ||
        d.name.toLowerCase() === nextName.toLowerCase())
  );
  if (duplicate) {
    throw new ApiClientError({
      status: 409,
      code: "DEPARTMENT_CONFLICT",
      message: `Another department already uses "${nextSlug}" or "${nextName}".`,
    });
  }

  const updated: AdminDepartment = {
    ...demoDepartmentsState[idx],
    name: nextName,
    slug: nextSlug,
    description:
      payload.description !== undefined
        ? payload.description.trim()
        : demoDepartmentsState[idx].description,
    icon:
      payload.icon !== undefined
        ? payload.icon.trim()
        : demoDepartmentsState[idx].icon,
    isActive:
      payload.isActive !== undefined
        ? payload.isActive
        : demoDepartmentsState[idx].isActive,
    updatedAt: new Date().toISOString(),
  };

  demoDepartmentsState[idx] = updated;
  return structuredClone(updated);
}

export function deleteDemoAdminDepartment(departmentId: string): void {
  const idx = demoDepartmentsState.findIndex((d) => d.id === departmentId);
  if (idx === -1) {
    throw new ApiClientError({
      status: 404,
      code: "DEPARTMENT_NOT_FOUND",
      message: "Medical department could not be found.",
    });
  }

  const target = demoDepartmentsState[idx];
  if ((target.doctorCount ?? 0) > 0) {
    throw new ApiClientError({
      status: 409,
      code: "DEPARTMENT_HAS_DOCTORS",
      message: `Cannot delete ${target.name} because ${target.doctorCount} doctors are assigned to it. Deactivate the department or reassign those doctors first.`,
    });
  }

  demoDepartmentsState = demoDepartmentsState.filter(
    (d) => d.id !== departmentId
  );
}

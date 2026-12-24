import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { DoctorProfileView } from "@/features/doctors/components/doctor-profile-view";
import { getDemoDoctorDetail } from "@/features/doctors/fixtures/demo-doctor-details";
import type { DoctorDetailResponse } from "@/features/doctors/types/doctor.types";
import { getServerApiOrigin, isDevelopmentDemoModeEnabled } from "@/lib/env";

interface DoctorDetailPageProps {
  params: Promise<{ id: string }>;
}

function formatDoctorMetadataTitle(
  fullName: string,
  departmentName?: string
): string {
  const cleanName = fullName.trim();
  const displayName = /^dr\.?\s/i.test(cleanName)
    ? cleanName
    : `Dr. ${cleanName}`;
  return departmentName
    ? `${displayName} — ${departmentName} Specialist`
    : displayName;
}

async function fetchPublicDoctorForMetadata(
  doctorId: string
): Promise<{ fullName: string; departmentName?: string; city?: string } | null> {
  if (isDevelopmentDemoModeEnabled()) {
    const demo = getDemoDoctorDetail(doctorId);
    if (!demo) {
      return null;
    }
    return {
      fullName: demo.fullName,
      departmentName: demo.department.name,
      city: demo.clinic.city,
    };
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1800);

    const response = await fetch(
      `${getServerApiOrigin()}/api/doctors/${encodeURIComponent(doctorId)}`,
      {
        signal: controller.signal,
        next: { revalidate: 120 },
      }
    );

    clearTimeout(timeoutId);

    if (!response.ok) {
      return null;
    }

    const payload = (await response.json()) as DoctorDetailResponse;
    if (!payload?.data?.fullName) {
      return null;
    }

    return {
      fullName: payload.data.fullName,
      departmentName: payload.data.department?.name,
      city: payload.data.clinic?.city,
    };
  } catch {
    // Missing backend must never break metadata generation or page rendering
    return null;
  }
}

export async function generateMetadata({
  params,
}: DoctorDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const cleanId = decodeURIComponent(id ?? "").trim();

  if (!cleanId) {
    return {
      title: "Specialist Unavailable",
    };
  }

  const doctor = await fetchPublicDoctorForMetadata(cleanId);
  if (!doctor) {
    return {
      title: "Specialist Profile",
      description:
        "View specialist qualifications, consultation fees, patient reviews, and open appointment slots on CareSync.",
    };
  }

  const title = formatDoctorMetadataTitle(
    doctor.fullName,
    doctor.departmentName
  );
  const locationSuffix = doctor.city ? ` in ${doctor.city}` : "";
  const description = `Book an online or in-person consultation with ${doctor.fullName}${doctor.departmentName ? `, ${doctor.departmentName} specialist` : ""}${locationSuffix} on CareSync.`;

  return {
    title,
    description,
    openGraph: {
      title: `${title} | CareSync`,
      description,
      type: "profile",
    },
  };
}

export default async function DoctorDetailsPage({
  params,
}: DoctorDetailPageProps) {
  const { id } = await params;
  const cleanId = decodeURIComponent(id ?? "").trim();

  if (!cleanId || cleanId.length > 120) {
    notFound();
  }

  if (isDevelopmentDemoModeEnabled() && !getDemoDoctorDetail(cleanId)) {
    notFound();
  }

  return <DoctorProfileView doctorId={cleanId} />;
}

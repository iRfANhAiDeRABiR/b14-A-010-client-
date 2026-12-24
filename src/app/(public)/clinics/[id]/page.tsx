import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ClinicDetails } from "@/features/clinics/components/clinic-details";
import { getDemoClinicById } from "@/features/clinics/fixtures/demo-clinics";
import type { ClinicDetailResponse } from "@/features/clinics/types/clinic.types";
import { getServerApiOrigin, isDevelopmentDemoModeEnabled } from "@/lib/env";

interface ClinicDetailPageProps {
  params: Promise<{ id: string }>;
}

async function fetchPublicClinicForMetadata(
  clinicId: string
): Promise<{ name: string; city?: string; category?: string } | null> {
  if (isDevelopmentDemoModeEnabled()) {
    const demo = getDemoClinicById(clinicId);
    if (!demo) {
      return null;
    }
    return {
      name: demo.name,
      city: demo.city,
      category: demo.category,
    };
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1800);

    const response = await fetch(
      `${getServerApiOrigin()}/api/clinics/${encodeURIComponent(clinicId)}`,
      {
        signal: controller.signal,
        next: { revalidate: 120 },
      }
    );

    clearTimeout(timeoutId);

    if (!response.ok) {
      return null;
    }

    const payload = (await response.json()) as ClinicDetailResponse;
    if (!payload?.data?.name) {
      return null;
    }

    return {
      name: payload.data.name,
      city: payload.data.city,
      category: payload.data.category,
    };
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: ClinicDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const cleanId = decodeURIComponent(id ?? "").trim();

  if (!cleanId) {
    return { title: "Clinic Unavailable" };
  }

  const clinic = await fetchPublicClinicForMetadata(cleanId);
  if (!clinic) {
    return {
      title: "Medical Center Profile",
      description:
        "View medical center services, departments, location directions, and affiliated specialists on CareSync.",
    };
  }

  const title = `${clinic.name} — Medical Center`;
  const description = `Explore medical departments, services, and verified specialists at ${clinic.name}${clinic.city ? ` in ${clinic.city}` : ""} on CareSync.`;

  return {
    title,
    description,
    openGraph: {
      title: `${title} | CareSync`,
      description,
      type: "website",
    },
  };
}

export default async function ClinicDetailsPage({
  params,
}: ClinicDetailPageProps) {
  const { id } = await params;
  const cleanId = decodeURIComponent(id ?? "").trim();

  if (!cleanId || cleanId.length > 120) {
    notFound();
  }

  if (isDevelopmentDemoModeEnabled() && !getDemoClinicById(cleanId)) {
    notFound();
  }

  return <ClinicDetails clinicId={cleanId} />;
}

import type { Metadata } from "next";

import { InvoicePreview } from "@/features/payments/components/invoice-preview";

export const metadata: Metadata = {
  title: "Consultation Invoice Preview",
  description:
    "View, print, and download your verified CareSync consultation payment receipt.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function PatientPaymentInvoicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const decodedId = decodeURIComponent(id);

  return <InvoicePreview paymentId={decodedId} />;
}

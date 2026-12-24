import type { Metadata } from "next";

import { PaymentDetails } from "@/features/payments/components/payment-details";

export const metadata: Metadata = {
  title: "Transaction Details",
  description:
    "View verified consultation payment details, transaction status, and invoice information.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function PatientPaymentDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const decodedId = decodeURIComponent(id);

  return <PaymentDetails paymentId={decodedId} />;
}

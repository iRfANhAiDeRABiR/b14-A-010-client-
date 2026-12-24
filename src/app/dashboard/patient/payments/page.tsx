import type { Metadata } from "next";

import { PaymentHistory } from "@/features/payments/components/payment-history";

export const metadata: Metadata = {
  title: "Payment History",
  description:
    "Review your CareSync consultation transactions, verify payment status, and download official PDF receipts.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function PatientPaymentsPage() {
  return <PaymentHistory />;
}

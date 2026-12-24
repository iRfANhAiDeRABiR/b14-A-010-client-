"use client";

import { PaymentTableRow } from "@/features/payments/components/payment-table-row";
import type { PaymentListItem } from "@/features/payments/types/payment.types";

export interface PaymentTableProps {
  payments: PaymentListItem[];
  activeDownloadingId: string | null;
  onDownloadReceipt: (payment: PaymentListItem) => void;
}

export function PaymentTable({
  payments,
  activeDownloadingId,
  onDownloadReceipt,
}: PaymentTableProps) {
  return (
    <div className="hidden overflow-hidden rounded-2xl border border-border bg-card shadow-2xs lg:block">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="border-b border-border bg-muted/45 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            <tr>
              <th scope="col" className="px-4 py-3.5">
                Transaction ID
              </th>
              <th scope="col" className="px-4 py-3.5">
                Appointment
              </th>
              <th scope="col" className="px-4 py-3.5">
                Doctor
              </th>
              <th scope="col" className="px-4 py-3.5">
                Payment Date
              </th>
              <th scope="col" className="px-4 py-3.5">
                Amount
              </th>
              <th scope="col" className="px-4 py-3.5">
                Status
              </th>
              <th scope="col" className="px-4 py-3.5 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {payments.map((payment) => (
              <PaymentTableRow
                key={payment.id}
                payment={payment}
                isDownloading={activeDownloadingId === payment.id}
                onDownloadReceipt={onDownloadReceipt}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

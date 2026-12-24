import type { ConsultationInvoice } from "@/features/payments/types/payment.types";
import { formatBdtAmount } from "@/features/payments/utils/payment-format.utils";

export interface InvoiceFeeBreakdownProps {
  invoice: ConsultationInvoice;
}

export function InvoiceFeeBreakdown({ invoice }: InvoiceFeeBreakdownProps) {
  const charges = invoice.additionalCharges ?? [];

  return (
    <section aria-label="Consultation fee breakdown" className="space-y-3">
      <h2 className="text-xs font-bold tracking-wider text-[#0F766E] uppercase">
        Consultation Fee Breakdown
      </h2>

      <div className="overflow-hidden rounded-lg border border-[#cbd5e1]">
        <table className="w-full border-collapse text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-[#cbd5e1] bg-[#f8fafc] text-[11px] font-bold tracking-wider text-[#475569] uppercase">
              <th scope="col" className="px-4 py-2.5">
                Description
              </th>
              <th scope="col" className="px-4 py-2.5 text-center">
                Quantity
              </th>
              <th scope="col" className="px-4 py-2.5 text-right">
                Amount
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#e2e8f0] text-[#0f172a]">
            <tr>
              <td className="px-4 py-3">
                <p className="font-semibold text-[#0F2942]">
                  Specialist Consultation
                </p>
                <p className="text-xs text-[#475569]">
                  {invoice.department} · {invoice.consultationMode}
                </p>
              </td>
              <td className="px-4 py-3 text-center tabular-nums">1</td>
              <td className="px-4 py-3 text-right font-medium tabular-nums">
                {formatBdtAmount(invoice.consultationFee, invoice.currency)}
              </td>
            </tr>

            {charges.map((item, idx) => (
              <tr key={`${item.label}-${idx}`}>
                <td className="px-4 py-3">
                  <p className="font-medium text-[#0F2942]">{item.label}</p>
                  {item.description ? (
                    <p className="text-xs text-[#475569]">{item.description}</p>
                  ) : null}
                </td>
                <td className="px-4 py-3 text-center tabular-nums">
                  {item.quantity ?? 1}
                </td>
                <td className="px-4 py-3 text-right font-medium tabular-nums">
                  {formatBdtAmount(item.amount, invoice.currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Subtotal & Verified Total Paid */}
      <div className="ml-auto max-w-xs space-y-2 pt-2 text-xs sm:text-sm">
        <div className="flex items-center justify-between gap-4 text-[#475569]">
          <span>Consultation Fee</span>
          <span className="font-medium text-[#0F2942] tabular-nums">
            {formatBdtAmount(invoice.consultationFee, invoice.currency)}
          </span>
        </div>

        <div className="flex items-baseline justify-between gap-4 border-t border-[#cbd5e1] pt-2.5">
          <span className="font-heading text-sm font-bold text-[#0F2942]">
            Total Paid ({invoice.currency})
          </span>
          <span className="font-heading text-lg font-bold text-[#0F766E] tabular-nums sm:text-xl">
            {formatBdtAmount(invoice.totalPaid, invoice.currency)}
          </span>
        </div>
      </div>
    </section>
  );
}

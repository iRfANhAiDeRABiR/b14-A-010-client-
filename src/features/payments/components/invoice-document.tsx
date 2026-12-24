import {
  formatDhakaDateHeading,
  formatSlotTimeRange,
} from "@/features/appointments/utils/availability.utils";
import { getSlotDateInDhaka } from "@/features/appointments/utils/booking.utils";
import { InvoiceFeeBreakdown } from "@/features/payments/components/invoice-fee-breakdown";
import { InvoiceHeader } from "@/features/payments/components/invoice-header";
import type { ConsultationInvoice } from "@/features/payments/types/payment.types";
import { sanitizePaymentMethodLabel } from "@/features/payments/utils/payment-format.utils";
import { formatDate } from "@/utils";

export interface InvoiceDocumentProps {
  invoice: ConsultationInvoice;
}

/**
 * Print-ready A4 consultation invoice sheet.
 * Intentionally maintains a clean white document surface (#ffffff) and dark
 * ink typography across both Light and Dark CareSync application themes.
 */
export function InvoiceDocument({ invoice }: InvoiceDocumentProps) {
  const slotDate = invoice.appointmentStartAt
    ? getSlotDateInDhaka(invoice.appointmentStartAt)
    : null;

  return (
    <article
      aria-label={`Consultation Invoice ${invoice.invoiceNumber}`}
      className="invoice-print-sheet mx-auto w-full max-w-[820px] space-y-6 rounded-2xl border border-[#cbd5e1] bg-white p-5 text-[#0f172a] shadow-sm sm:p-10"
    >
      <InvoiceHeader invoice={invoice} />

      {/* Billed To & Consultation Provider */}
      <div className="grid grid-cols-1 gap-6 border-b border-[#e2e8f0] pb-6 sm:grid-cols-2">
        <section className="space-y-1.5">
          <h2 className="text-xs font-bold tracking-wider text-[#0F766E] uppercase">
            Billed To
          </h2>
          <p className="text-sm font-semibold text-[#0F2942] wrap-break-word">
            {invoice.patientName}
          </p>
        </section>

        <section className="space-y-1 text-xs sm:text-sm">
          <h2 className="text-xs font-bold tracking-wider text-[#0F766E] uppercase">
            Consultation Provider
          </h2>
          <p className="font-semibold text-[#0F2942] wrap-break-word">
            {invoice.doctorName}
          </p>
          <p className="text-xs text-[#475569]">{invoice.department}</p>
          <p className="font-mono text-xs font-medium text-[#0F2942] break-all">
            Registration No: {invoice.doctorRegistrationNumber}
          </p>
          {invoice.clinicName ? (
            <p className="text-xs text-[#475569]">{invoice.clinicName}</p>
          ) : null}
          {invoice.clinicAddress ? (
            <p className="text-xs text-[#64748b]">{invoice.clinicAddress}</p>
          ) : null}
        </section>
      </div>

      {/* Appointment Details */}
      <section aria-label="Appointment details" className="space-y-3 border-b border-[#e2e8f0] pb-6">
        <h2 className="text-xs font-bold tracking-wider text-[#0F766E] uppercase">
          Appointment Details
        </h2>

        <dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 sm:text-sm">
          <div className="space-y-0.5">
            <dt className="text-xs text-[#64748b]">Appointment Reference</dt>
            <dd className="font-mono font-semibold text-[#0F2942] break-all">
              {invoice.appointmentReference}
            </dd>
          </div>

          <div className="space-y-0.5">
            <dt className="text-xs text-[#64748b]">Consultation Mode</dt>
            <dd className="font-medium text-[#0F2942]">
              {invoice.consultationMode}
              {invoice.durationMinutes
                ? ` (${invoice.durationMinutes} min)`
                : ""}
            </dd>
          </div>

          <div className="space-y-0.5">
            <dt className="text-xs text-[#64748b]">Consultation Date</dt>
            <dd className="font-medium text-[#0F2942]">
              {slotDate
                ? formatDhakaDateHeading(slotDate)
                : formatDate(invoice.appointmentStartAt)}
            </dd>
          </div>

          <div className="space-y-0.5">
            <dt className="text-xs text-[#64748b]">Consultation Time</dt>
            <dd className="font-medium text-[#0F2942]">
              {formatSlotTimeRange({
                startAt: invoice.appointmentStartAt,
                endAt: invoice.appointmentEndAt,
              })}
            </dd>
          </div>
        </dl>
      </section>

      <InvoiceFeeBreakdown invoice={invoice} />

      {/* Payment Confirmation */}
      <section
        aria-label="Payment confirmation"
        className="space-y-3 rounded-xl border border-[#0F766E]/25 bg-[#f0fdfa] p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-bold tracking-wider text-[#0F766E] uppercase">
            Payment Confirmation
          </h2>
          <span className="inline-flex items-center rounded-full border border-[#0F766E]/30 bg-white px-2.5 py-0.5 text-xs font-bold tracking-wide text-[#0F766E] uppercase">
            Status: {invoice.paymentStatus}
          </span>
        </div>

        <dl className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-3 sm:text-sm">
          <div>
            <dt className="text-xs text-[#475569]">Transaction ID</dt>
            <dd className="mt-0.5 font-mono text-xs font-semibold text-[#0F2942] break-all">
              {invoice.transactionId}
            </dd>
          </div>

          <div>
            <dt className="text-xs text-[#475569]">Payment Date</dt>
            <dd className="mt-0.5 font-medium text-[#0F2942]">
              {formatDate(invoice.paidAt)}
            </dd>
          </div>

          <div>
            <dt className="text-xs text-[#475569]">Payment Method</dt>
            <dd className="mt-0.5 font-medium text-[#0F2942]">
              {sanitizePaymentMethodLabel(invoice.paymentMethod)}
            </dd>
          </div>
        </dl>
      </section>

      <footer className="border-t border-[#e2e8f0] pt-4 text-center text-xs text-[#64748b]">
        <p className="font-medium text-[#475569]">
          Thank you for using CareSync.
        </p>
        <p className="mt-0.5">
          This is a computer-generated consultation payment receipt.
        </p>
      </footer>
    </article>
  );
}

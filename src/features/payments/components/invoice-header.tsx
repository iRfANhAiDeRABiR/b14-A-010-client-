import { BrandLogo } from "@/components/shared/brand-logo";
import type { ConsultationInvoice } from "@/features/payments/types/payment.types";
import { formatDate } from "@/utils";

export interface InvoiceHeaderProps {
  invoice: ConsultationInvoice;
}

export function InvoiceHeader({ invoice }: InvoiceHeaderProps) {
  return (
    <header className="space-y-4 border-b border-[#cbd5e1] pb-6">
      {invoice.isSandbox || invoice.isDemoPreview ? (
        <div className="rounded-lg border border-[#f59e0b]/40 bg-[#fffbeb] px-3 py-1.5 text-center text-xs font-semibold tracking-wide text-[#92400e]">
          {invoice.isDemoPreview
            ? "SAMPLE INVOICE — TEST DATA (SANDBOX DEMONSTRATION)"
            : "SSLCOMMERZ SANDBOX DEMONSTRATION RECEIPT"}
        </div>
      ) : null}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="space-y-1.5">
          {/* Force dark text on white paper surface across light and dark app themes */}
          <BrandLogo variant="dark" size="lg" href={undefined} />
          <p className="text-xs text-[#475569]">
            Telehealth &amp; Specialist Care Platform
          </p>
        </div>

        <div className="space-y-1 text-left sm:text-right">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-[#0F2942] sm:text-[28px]">
            PAYMENT RECEIPT
          </h1>
          <dl className="space-y-0.5 text-xs text-[#334155]">
            <div className="flex items-center gap-2 sm:justify-end">
              <dt className="text-[#64748b]">Invoice No:</dt>
              <dd className="font-mono font-semibold text-[#0F2942] break-all">
                {invoice.invoiceNumber}
              </dd>
            </div>
            <div className="flex items-center gap-2 sm:justify-end">
              <dt className="text-[#64748b]">Issue Date:</dt>
              <dd className="font-medium text-[#0F2942]">
                {formatDate(invoice.issuedAt)}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </header>
  );
}

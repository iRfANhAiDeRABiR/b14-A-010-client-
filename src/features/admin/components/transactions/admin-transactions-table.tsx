"use client";

import Link from "next/link";
import {
  CalendarDays,
  Download,
  Eye,
  MoreHorizontal,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ROUTE_HELPERS } from "@/constants/routes";
import type { AdminTransaction } from "@/features/admin/types/admin-operations.types";
import { getTransactionStatusBadgeConfig } from "@/features/admin/utils/admin-operations.utils";
import { CopyReferenceButton } from "@/features/payments/components/transaction-reference";
import { formatCurrency, formatDate, formatTime } from "@/utils/format";

export interface AdminTransactionsTableProps {
  transactions: AdminTransaction[];
  downloadingId: string | null;
  onDownloadReceipt: (txn: AdminTransaction) => void;
}

export function AdminTransactionsTable({
  transactions,
  downloadingId,
  onDownloadReceipt,
}: AdminTransactionsTableProps) {
  return (
    <>
      {/* Desktop Table */}
      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="border-b border-border/80 bg-muted/40 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            <tr>
              <th scope="col" className="px-4 py-3.5">
                Transaction ID
              </th>
              <th scope="col" className="px-4 py-3.5">
                Booking Ref
              </th>
              <th scope="col" className="px-4 py-3.5">
                Patient
              </th>
              <th scope="col" className="px-4 py-3.5">
                Doctor
              </th>
              <th scope="col" className="px-4 py-3.5">
                Amount
              </th>
              <th scope="col" className="px-4 py-3.5">
                Gateway
              </th>
              <th scope="col" className="px-4 py-3.5">
                Status
              </th>
              <th scope="col" className="px-4 py-3.5">
                Date (BST)
              </th>
              <th scope="col" className="px-4 py-3.5 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {transactions.map((txn) => {
              const statusCfg = getTransactionStatusBadgeConfig(
                txn.transactionStatus
              );
              const canDownloadReceipt =
                txn.paymentStatus === "Paid" &&
                txn.transactionStatus === "Successful" &&
                Boolean(txn.receiptAvailable);
              const timestamp = txn.paidAt ?? txn.createdAt;

              return (
                <tr
                  key={txn.id}
                  className="transition-colors hover:bg-muted/30"
                >
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1">
                      <Link
                        href={ROUTE_HELPERS.adminTransactionDetails(txn.id)}
                        className="max-w-[175px] truncate font-mono text-xs font-semibold text-primary hover:underline"
                        title={txn.transactionId}
                      >
                        {txn.transactionId}
                      </Link>
                      <CopyReferenceButton
                        label="Transaction ID"
                        value={txn.transactionId}
                      />
                    </div>
                  </td>

                  <td className="px-4 py-3.5">
                    <Link
                      href={ROUTE_HELPERS.adminBookingDetails(txn.appointmentId)}
                      className="font-mono text-xs text-foreground hover:text-primary hover:underline"
                    >
                      {txn.bookingReference}
                    </Link>
                  </td>

                  <td className="px-4 py-3.5">
                    <p className="truncate font-medium text-foreground">
                      {txn.patient.name}
                    </p>
                  </td>

                  <td className="px-4 py-3.5">
                    <p className="truncate font-medium text-foreground">
                      {txn.doctor.name}
                    </p>
                    {txn.doctor.department ? (
                      <p className="truncate text-xs text-muted-foreground">
                        {txn.doctor.department}
                      </p>
                    ) : null}
                  </td>

                  <td className="px-4 py-3.5 font-semibold whitespace-nowrap text-foreground tabular-nums">
                    {formatCurrency(txn.amount, { currency: txn.currency })}
                  </td>

                  <td className="px-4 py-3.5 text-xs text-muted-foreground">
                    {txn.gateway}
                  </td>

                  <td className="px-4 py-3.5">
                    <Badge
                      variant="outline"
                      className={`text-[11px] font-semibold ${statusCfg.className}`}
                    >
                      {statusCfg.label}
                    </Badge>
                  </td>

                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <p className="text-xs font-medium text-foreground">
                      {formatDate(timestamp)}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {formatTime(timestamp)}
                    </p>
                  </td>

                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <Button asChild variant="ghost" size="sm">
                        <Link
                          href={ROUTE_HELPERS.adminTransactionDetails(txn.id)}
                        >
                          <Eye className="mr-1 size-3.5" aria-hidden="true" />
                          View
                        </Link>
                      </Button>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon-sm"
                            aria-label={`More actions for ${txn.transactionId}`}
                          >
                            <MoreHorizontal className="size-4" aria-hidden="true" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-52">
                          <DropdownMenuItem asChild>
                            <Link
                              href={ROUTE_HELPERS.adminTransactionDetails(
                                txn.id
                              )}
                            >
                              <Eye className="mr-2 size-4" aria-hidden="true" />
                              View Transaction Details
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link
                              href={ROUTE_HELPERS.adminBookingDetails(
                                txn.appointmentId
                              )}
                            >
                              <CalendarDays
                                className="mr-2 size-4"
                                aria-hidden="true"
                              />
                              View Related Appointment
                            </Link>
                          </DropdownMenuItem>
                          {canDownloadReceipt ? (
                            <DropdownMenuItem
                              disabled={downloadingId === txn.id}
                              onClick={() => onDownloadReceipt(txn)}
                            >
                              <Download
                                className="mr-2 size-4"
                                aria-hidden="true"
                              />
                              Download Official Receipt
                            </DropdownMenuItem>
                          ) : null}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Responsive Mobile Cards */}
      <div className="divide-y divide-border/70 lg:hidden">
        {transactions.map((txn) => {
          const statusCfg = getTransactionStatusBadgeConfig(
            txn.transactionStatus
          );
          const canDownloadReceipt =
            txn.paymentStatus === "Paid" &&
            txn.transactionStatus === "Successful" &&
            Boolean(txn.receiptAvailable);

          return (
            <div key={txn.id} className="space-y-3 p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <Link
                      href={ROUTE_HELPERS.adminTransactionDetails(txn.id)}
                      className="truncate font-mono text-xs font-semibold text-primary hover:underline"
                    >
                      {txn.transactionId}
                    </Link>
                    <CopyReferenceButton
                      label="Transaction ID"
                      value={txn.transactionId}
                    />
                  </div>
                  <p className="mt-0.5 text-sm font-semibold text-foreground">
                    {txn.patient.name} · {txn.doctor.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Booking {txn.bookingReference} · {txn.gateway}
                  </p>
                </div>

                <Badge
                  variant="outline"
                  className={`text-[11px] font-semibold ${statusCfg.className}`}
                >
                  {statusCfg.label}
                </Badge>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>{formatDate(txn.paidAt ?? txn.createdAt)}</span>
                <span className="font-semibold text-foreground tabular-nums">
                  {formatCurrency(txn.amount, { currency: txn.currency })}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button asChild size="sm" variant="outline">
                  <Link href={ROUTE_HELPERS.adminTransactionDetails(txn.id)}>
                    View Transaction
                  </Link>
                </Button>
                {canDownloadReceipt ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    disabled={downloadingId === txn.id}
                    onClick={() => onDownloadReceipt(txn)}
                  >
                    Receipt
                  </Button>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

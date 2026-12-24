"use client";

import Link from "next/link";
import {
  Building2,
  Eye,
  MoreHorizontal,
  ReceiptText,
  UserCheck,
  Video,
} from "lucide-react";

import { StatusBadge } from "@/components/shared/status-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ROUTE_HELPERS } from "@/constants/routes";
import type { AdminAppointment } from "@/features/admin/types/admin-operations.types";
import { PaymentStatusBadge } from "@/features/payments/components/payment-status-badge";
import { formatCurrency, formatDate, formatTime, getInitials } from "@/utils/format";

export interface AdminAppointmentsTableProps {
  appointments: AdminAppointment[];
}

export function AdminAppointmentsTable({
  appointments,
}: AdminAppointmentsTableProps) {
  return (
    <>
      {/* Desktop Table */}
      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="border-b border-border/80 bg-muted/40 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            <tr>
              <th scope="col" className="px-4 py-3.5">
                Booking ID
              </th>
              <th scope="col" className="px-4 py-3.5">
                Patient
              </th>
              <th scope="col" className="px-4 py-3.5">
                Doctor & Department
              </th>
              <th scope="col" className="px-4 py-3.5">
                Date & Time (BST)
              </th>
              <th scope="col" className="px-4 py-3.5">
                Type
              </th>
              <th scope="col" className="px-4 py-3.5">
                Fee
              </th>
              <th scope="col" className="px-4 py-3.5">
                Payment
              </th>
              <th scope="col" className="px-4 py-3.5">
                Status
              </th>
              <th scope="col" className="px-4 py-3.5 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {appointments.map((apt) => (
              <tr
                key={apt.id}
                className="transition-colors hover:bg-muted/30"
              >
                <td className="px-4 py-3.5">
                  <Link
                    href={ROUTE_HELPERS.adminBookingDetails(apt.id)}
                    className="font-mono text-xs font-semibold text-primary hover:underline"
                  >
                    {apt.bookingReference}
                  </Link>
                </td>

                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <Avatar className="size-8 border border-border">
                      {apt.patient.profileImage ? (
                        <AvatarImage
                          src={apt.patient.profileImage}
                          alt={apt.patient.name}
                        />
                      ) : null}
                      <AvatarFallback className="bg-primary/10 text-[11px] font-semibold text-primary">
                        {getInitials(apt.patient.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-foreground">
                        {apt.patient.name}
                      </p>
                      {apt.patient.email ? (
                        <p className="truncate text-[11px] text-muted-foreground">
                          {apt.patient.email}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </td>

                <td className="px-4 py-3.5">
                  <p className="truncate font-medium text-foreground">
                    {apt.doctor.name}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {apt.department.name}
                  </p>
                </td>

                <td className="px-4 py-3.5 whitespace-nowrap">
                  <p className="font-medium text-foreground">
                    {formatDate(apt.startAt)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatTime(apt.startAt)} – {formatTime(apt.endAt)}
                  </p>
                </td>

                <td className="px-4 py-3.5 whitespace-nowrap">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
                    {apt.consultationMode === "Online" ? (
                      <Video
                        className="size-3.5 text-primary"
                        aria-hidden="true"
                      />
                    ) : (
                      <Building2
                        className="size-3.5 text-muted-foreground"
                        aria-hidden="true"
                      />
                    )}
                    {apt.consultationMode}
                  </span>
                </td>

                <td className="px-4 py-3.5 font-medium whitespace-nowrap text-foreground tabular-nums">
                  {formatCurrency(apt.fee, { currency: apt.currency })}
                </td>

                <td className="px-4 py-3.5">
                  <PaymentStatusBadge
                    paymentStatus={apt.paymentStatus}
                    showGateway={false}
                  />
                </td>

                <td className="px-4 py-3.5">
                  <StatusBadge status={apt.appointmentStatus} />
                </td>

                <td className="px-4 py-3.5 text-right">
                  <div className="inline-flex items-center gap-1">
                    <Button asChild variant="ghost" size="sm">
                      <Link href={ROUTE_HELPERS.adminBookingDetails(apt.id)}>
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
                          aria-label={`More actions for ${apt.bookingReference}`}
                        >
                          <MoreHorizontal className="size-4" aria-hidden="true" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-52">
                        <DropdownMenuItem asChild>
                          <Link
                            href={ROUTE_HELPERS.adminBookingDetails(apt.id)}
                          >
                            <Eye className="mr-2 size-4" aria-hidden="true" />
                            View Appointment Details
                          </Link>
                        </DropdownMenuItem>

                        {apt.transactionId ? (
                          <DropdownMenuItem asChild>
                            <Link
                              href={ROUTE_HELPERS.adminTransactionDetails(
                                apt.transactionId
                              )}
                            >
                              <ReceiptText
                                className="mr-2 size-4"
                                aria-hidden="true"
                              />
                              View Related Transaction
                            </Link>
                          </DropdownMenuItem>
                        ) : null}

                        <DropdownMenuItem asChild>
                          <Link
                            href={ROUTE_HELPERS.adminDoctorDetails(
                              apt.doctor.id
                            )}
                          >
                            <UserCheck
                              className="mr-2 size-4"
                              aria-hidden="true"
                            />
                            View Doctor Profile
                          </Link>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Responsive Tablet & Mobile Cards */}
      <div className="divide-y divide-border/70 lg:hidden">
        {appointments.map((apt) => (
          <div key={apt.id} className="space-y-3 p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <Link
                  href={ROUTE_HELPERS.adminBookingDetails(apt.id)}
                  className="font-mono text-xs font-semibold text-primary hover:underline"
                >
                  {apt.bookingReference}
                </Link>
                <p className="mt-0.5 text-sm font-semibold text-foreground">
                  {apt.patient.name} → {apt.doctor.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {apt.department.name} · {apt.consultationMode}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <PaymentStatusBadge
                  paymentStatus={apt.paymentStatus}
                  showGateway={false}
                />
                <StatusBadge status={apt.appointmentStatus} />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
              <span>
                {formatDate(apt.startAt)} · {formatTime(apt.startAt)}
              </span>
              <span className="font-semibold text-foreground tabular-nums">
                {formatCurrency(apt.fee, { currency: apt.currency })}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button asChild size="sm" variant="outline">
                <Link href={ROUTE_HELPERS.adminBookingDetails(apt.id)}>
                  View Appointment
                </Link>
              </Button>
              {apt.transactionId ? (
                <Button asChild size="sm" variant="ghost">
                  <Link
                    href={ROUTE_HELPERS.adminTransactionDetails(
                      apt.transactionId
                    )}
                  >
                    Transaction
                  </Link>
                </Button>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

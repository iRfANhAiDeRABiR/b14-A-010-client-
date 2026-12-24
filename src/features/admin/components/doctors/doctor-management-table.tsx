"use client";

import Link from "next/link";
import {
  BadgeCheck,
  Ban,
  CheckCircle2,
  Eye,
  MoreHorizontal,
  ShieldOff,
} from "lucide-react";

import { VerificationBadge } from "@/components/doctors/verification-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ROUTE_HELPERS } from "@/constants/routes";
import { AccountStatusBadge } from "@/features/admin/components/shared/account-status-badge";
import { DoctorApplicationStatusBadge } from "@/features/admin/components/shared/doctor-application-status-badge";
import type { AdminDoctorItem } from "@/features/admin/types/admin.types";
import { formatDate } from "@/utils/format";

export interface DoctorManagementTableProps {
  doctors: AdminDoctorItem[];
  onToggleVerification: (doctor: AdminDoctorItem) => void;
  onSuspendAccount: (doctor: AdminDoctorItem) => void;
  onReactivateAccount: (doctor: AdminDoctorItem) => void;
}

function getInitials(name: string): string {
  return name
    .replace(/^Dr\.\s*/i, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function DoctorManagementTable({
  doctors,
  onToggleVerification,
  onSuspendAccount,
  onReactivateAccount,
}: DoctorManagementTableProps) {
  return (
    <>
      {/* Desktop Table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="border-b border-border/80 bg-muted/40 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            <tr>
              <th scope="col" className="px-4 py-3.5">
                Specialist & Registration
              </th>
              <th scope="col" className="px-4 py-3.5">
                Department
              </th>
              <th scope="col" className="px-4 py-3.5">
                Application
              </th>
              <th scope="col" className="px-4 py-3.5">
                Verification
              </th>
              <th scope="col" className="px-4 py-3.5">
                Account
              </th>
              <th scope="col" className="px-4 py-3.5">
                Submitted
              </th>
              <th scope="col" className="px-4 py-3.5 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {doctors.map((doctor) => (
              <tr
                key={doctor.id}
                className="transition-colors hover:bg-muted/30"
              >
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    <Avatar className="size-9 border border-border">
                      {doctor.profileImage ? (
                        <AvatarImage
                          src={doctor.profileImage}
                          alt={doctor.name}
                        />
                      ) : null}
                      <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                        {getInitials(doctor.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-foreground">
                        {doctor.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {doctor.registrationNumber} · {doctor.experience} yrs exp
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-4 py-3.5">
                  <p className="font-medium text-foreground">
                    {doctor.departmentName}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {doctor.professionalTitle}
                  </p>
                </td>

                <td className="px-4 py-3.5">
                  <DoctorApplicationStatusBadge
                    status={doctor.applicationStatus}
                  />
                </td>

                <td className="px-4 py-3.5">
                  {doctor.isVerified ? (
                    <VerificationBadge isVerified variant="inline" />
                  ) : (
                    <span className="text-xs font-medium text-muted-foreground">
                      Unverified
                    </span>
                  )}
                </td>

                <td className="px-4 py-3.5">
                  <AccountStatusBadge status={doctor.accountStatus} />
                </td>

                <td className="px-4 py-3.5 text-xs text-muted-foreground">
                  {formatDate(doctor.submittedAt)}
                </td>

                <td className="px-4 py-3.5 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <Button asChild variant="outline" size="sm">
                      <Link href={ROUTE_HELPERS.adminDoctorDetails(doctor.id)}>
                        <Eye className="mr-1.5 size-3.5" aria-hidden="true" />
                        Review
                      </Link>
                    </Button>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={`More actions for ${doctor.name}`}
                        >
                          <MoreHorizontal className="size-4" aria-hidden="true" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-52">
                        <DropdownMenuItem asChild>
                          <Link
                            href={ROUTE_HELPERS.adminDoctorDetails(doctor.id)}
                          >
                            <Eye className="mr-2 size-4" aria-hidden="true" />
                            Inspect Full Application
                          </Link>
                        </DropdownMenuItem>

                        {doctor.applicationStatus === "approved" ? (
                          <DropdownMenuItem
                            onClick={() => onToggleVerification(doctor)}
                          >
                            {doctor.isVerified ? (
                              <>
                                <ShieldOff
                                  className="mr-2 size-4"
                                  aria-hidden="true"
                                />
                                Remove Verification Badge
                              </>
                            ) : (
                              <>
                                <BadgeCheck
                                  className="mr-2 size-4 text-primary"
                                  aria-hidden="true"
                                />
                                Grant Verification Badge
                              </>
                            )}
                          </DropdownMenuItem>
                        ) : null}

                        <DropdownMenuSeparator />

                        {doctor.accountStatus === "suspended" ? (
                          <DropdownMenuItem
                            onClick={() => onReactivateAccount(doctor)}
                          >
                            <CheckCircle2
                              className="mr-2 size-4 text-emerald-600"
                              aria-hidden="true"
                            />
                            Reactivate Doctor Account
                          </DropdownMenuItem>
                        ) : (
                          <DropdownMenuItem
                            onClick={() => onSuspendAccount(doctor)}
                            className="text-destructive focus:text-destructive"
                          >
                            <Ban className="mr-2 size-4" aria-hidden="true" />
                            Suspend Doctor Account
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="divide-y divide-border/70 md:hidden">
        {doctors.map((doctor) => (
          <div key={doctor.id} className="space-y-3 p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-foreground">{doctor.name}</p>
                <p className="text-xs text-muted-foreground">
                  {doctor.departmentName} · Reg #{doctor.registrationNumber}
                </p>
              </div>
              <DoctorApplicationStatusBadge status={doctor.applicationStatus} />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <VerificationBadge
                isVerified={doctor.isVerified}
                variant="inline"
              />
              <AccountStatusBadge status={doctor.accountStatus} />
              <span className="text-xs text-muted-foreground">
                Submitted {formatDate(doctor.submittedAt)}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button asChild size="sm" variant="outline">
                <Link href={ROUTE_HELPERS.adminDoctorDetails(doctor.id)}>
                  Review Credentials
                </Link>
              </Button>
              {doctor.applicationStatus === "approved" ? (
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={() => onToggleVerification(doctor)}
                >
                  {doctor.isVerified ? "Remove Badge" : "Verify Doctor"}
                </Button>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

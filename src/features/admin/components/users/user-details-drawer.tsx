"use client";

import Link from "next/link";
import {
  Ban,
  CheckCircle2,
  ExternalLink,
  Mail,
  Phone,
  ShieldAlert,
  Stethoscope,
  UserCog,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { VerificationBadge } from "@/components/doctors/verification-badge";
import { ROUTE_HELPERS } from "@/constants/routes";
import { AccountStatusBadge } from "@/features/admin/components/shared/account-status-badge";
import { DoctorApplicationStatusBadge } from "@/features/admin/components/shared/doctor-application-status-badge";
import { RoleBadge } from "@/features/admin/components/shared/role-badge";
import { useAdminUserDetails } from "@/features/admin/hooks/use-admin-users";
import type { AdminUser } from "@/features/admin/types/admin.types";
import { formatDate } from "@/utils/format";

export interface UserDetailsDrawerProps {
  userId: string | null;
  currentAdminId?: string | null;
  onClose: () => void;
  onOpenRoleDialog: (user: AdminUser) => void;
  onOpenSuspendDialog: (user: AdminUser) => void;
  onOpenReactivateDialog: (user: AdminUser) => void;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function UserDetailsDrawer({
  userId,
  currentAdminId,
  onClose,
  onOpenRoleDialog,
  onOpenSuspendDialog,
  onOpenReactivateDialog,
}: UserDetailsDrawerProps) {
  const detailsQuery = useAdminUserDetails(userId, Boolean(userId));
  const details = detailsQuery.userDetails;
  const isSelf = Boolean(currentAdminId && details?.id === currentAdminId);

  return (
    <Sheet open={Boolean(userId)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 overflow-y-auto p-0 sm:max-w-[480px]"
      >
        <SheetHeader className="border-b border-border px-6 py-5">
          <SheetTitle>Account Details</SheetTitle>
          <SheetDescription>
            Administrative inspection of account metadata, status, and linked
            specialist application state.
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 space-y-6 p-6">
          {detailsQuery.isPending ? (
            <div className="space-y-4" aria-busy="true">
              <div className="flex items-center gap-3">
                <Skeleton className="size-14 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-5 w-40" />
                  <Skeleton className="h-4 w-52" />
                </div>
              </div>
              <Skeleton className="h-24 w-full rounded-xl" />
              <Skeleton className="h-28 w-full rounded-xl" />
            </div>
          ) : detailsQuery.isError || !details ? (
            <div className="rounded-xl border border-destructive/30 bg-destructive-subtle p-4 text-sm text-destructive">
              Unable to load detailed account information. Please close and try
              again.
            </div>
          ) : (
            <>
              <div className="flex items-start gap-4">
                <Avatar className="size-14 border border-border">
                  {details.profileImage ? (
                    <AvatarImage src={details.profileImage} alt={details.name} />
                  ) : null}
                  <AvatarFallback className="bg-primary/10 font-semibold text-primary">
                    {getInitials(details.name)}
                  </AvatarFallback>
                </Avatar>

                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate font-heading text-lg font-semibold text-foreground">
                      {details.name}
                    </h3>
                    {isSelf ? (
                      <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
                        You
                      </span>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <RoleBadge role={details.role} />
                    <AccountStatusBadge status={details.accountStatus} />
                  </div>
                </div>
              </div>

              {details.accountStatus === "suspended" &&
              details.suspensionReason ? (
                <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 text-sm dark:border-rose-900/60 dark:bg-rose-950/30">
                  <div className="flex items-center gap-2 font-semibold text-rose-900 dark:text-rose-200">
                    <ShieldAlert className="size-4 shrink-0" aria-hidden="true" />
                    <span>Active Account Suspension</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-rose-800 dark:text-rose-200/90">
                    {details.suspensionReason}
                  </p>
                </div>
              ) : null}

              <Separator />

              <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
                <div className="space-y-1">
                  <dt className="text-xs font-medium text-muted-foreground">
                    Email Address
                  </dt>
                  <dd className="flex items-center gap-1.5 break-all font-medium text-foreground">
                    <Mail className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <span>{details.email}</span>
                  </dd>
                </div>

                <div className="space-y-1">
                  <dt className="text-xs font-medium text-muted-foreground">
                    Phone Number
                  </dt>
                  <dd className="flex items-center gap-1.5 font-medium text-foreground">
                    <Phone className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <span>{details.phone || "Not provided"}</span>
                  </dd>
                </div>

                <div className="space-y-1">
                  <dt className="text-xs font-medium text-muted-foreground">
                    Registered Date
                  </dt>
                  <dd className="font-medium text-foreground">
                    {formatDate(details.createdAt)}
                  </dd>
                </div>

                <div className="space-y-1">
                  <dt className="text-xs font-medium text-muted-foreground">
                    Account Identifier
                  </dt>
                  <dd className="truncate font-mono text-xs text-muted-foreground">
                    {details.id}
                  </dd>
                </div>
              </dl>

              {details.professionalProfile ? (
                <>
                  <Separator />
                  <div className="space-y-3 rounded-xl border border-border bg-muted/25 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                        <Stethoscope
                          className="size-4 text-primary"
                          aria-hidden="true"
                        />
                        <span>Linked Specialist Profile</span>
                      </div>
                      <VerificationBadge
                        isVerified={Boolean(
                          details.professionalProfile.isVerified
                        )}
                        variant="inline"
                      />
                    </div>

                    <div className="space-y-1 text-xs text-muted-foreground">
                      {details.professionalProfile.professionalTitle ? (
                        <p className="font-medium text-foreground">
                          {details.professionalProfile.professionalTitle}
                        </p>
                      ) : null}
                      <p>
                        {details.professionalProfile.departmentName ||
                          "Specialty pending"}{" "}
                        {details.professionalProfile.clinicName
                          ? `· ${details.professionalProfile.clinicName}`
                          : ""}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      {details.professionalProfile.applicationStatus ? (
                        <DoctorApplicationStatusBadge
                          status={details.professionalProfile.applicationStatus}
                        />
                      ) : null}

                      {details.professionalProfile.doctorApplicationId ? (
                        <Button asChild size="sm" variant="outline">
                          <Link
                            href={ROUTE_HELPERS.adminDoctorDetails(
                              details.professionalProfile.doctorApplicationId
                            )}
                            onClick={onClose}
                          >
                            <span>Inspect Credentials</span>
                            <ExternalLink
                              className="ml-1.5 size-3.5"
                              aria-hidden="true"
                            />
                          </Link>
                        </Button>
                      ) : null}
                    </div>
                  </div>
                </>
              ) : null}

              <Separator />

              <div className="flex flex-col gap-2.5 sm:flex-row">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => onOpenRoleDialog(details)}
                >
                  <UserCog className="mr-1.5 size-4" aria-hidden="true" />
                  Change Role
                </Button>

                {details.accountStatus === "suspended" ? (
                  <Button
                    type="button"
                    className="flex-1"
                    onClick={() => onOpenReactivateDialog(details)}
                  >
                    <CheckCircle2 className="mr-1.5 size-4" aria-hidden="true" />
                    Reactivate
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="destructive"
                    className="flex-1"
                    disabled={isSelf}
                    onClick={() => onOpenSuspendDialog(details)}
                  >
                    <Ban className="mr-1.5 size-4" aria-hidden="true" />
                    {isSelf ? "Cannot Suspend Self" : "Suspend Account"}
                  </Button>
                )}
              </div>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

"use client";

import {
  Ban,
  CheckCircle2,
  Eye,
  MoreHorizontal,
  UserCog,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AccountStatusBadge } from "@/features/admin/components/shared/account-status-badge";
import { RoleBadge } from "@/features/admin/components/shared/role-badge";
import type { AdminUser } from "@/features/admin/types/admin.types";
import { formatDate } from "@/utils/format";

export interface UserManagementTableProps {
  users: AdminUser[];
  currentAdminId?: string | null;
  onViewDetails: (user: AdminUser) => void;
  onChangeRole: (user: AdminUser) => void;
  onSuspend: (user: AdminUser) => void;
  onReactivate: (user: AdminUser) => void;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function UserManagementTable({
  users,
  currentAdminId,
  onViewDetails,
  onChangeRole,
  onSuspend,
  onReactivate,
}: UserManagementTableProps) {
  return (
    <>
      {/* Desktop Table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="border-b border-border/80 bg-muted/40 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            <tr>
              <th scope="col" className="px-4 py-3.5">
                User
              </th>
              <th scope="col" className="px-4 py-3.5">
                Role
              </th>
              <th scope="col" className="px-4 py-3.5">
                Account Status
              </th>
              <th scope="col" className="px-4 py-3.5">
                Registered
              </th>
              <th scope="col" className="px-4 py-3.5 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {users.map((user) => {
              const isSelf = Boolean(currentAdminId && user.id === currentAdminId);

              return (
                <tr
                  key={user.id}
                  className="transition-colors hover:bg-muted/30"
                >
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <Avatar className="size-9 border border-border">
                        {user.profileImage ? (
                          <AvatarImage src={user.profileImage} alt={user.name} />
                        ) : null}
                        <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                          {getInitials(user.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate font-semibold text-foreground">
                            {user.name}
                          </span>
                          {isSelf ? (
                            <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
                              You
                            </span>
                          ) : null}
                        </div>
                        <p className="truncate text-xs text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3.5">
                    <RoleBadge role={user.role} />
                  </td>

                  <td className="px-4 py-3.5">
                    <AccountStatusBadge status={user.accountStatus} />
                  </td>

                  <td className="px-4 py-3.5 text-xs text-muted-foreground">
                    {formatDate(user.createdAt)}
                  </td>

                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => onViewDetails(user)}
                      >
                        <Eye className="mr-1.5 size-3.5" aria-hidden="true" />
                        Details
                      </Button>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            type="button"
                            variant="outline"
                            size="icon-sm"
                            aria-label={`Manage actions for ${user.name}`}
                          >
                            <MoreHorizontal className="size-4" aria-hidden="true" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuItem onClick={() => onViewDetails(user)}>
                            <Eye className="mr-2 size-4" aria-hidden="true" />
                            View Account Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => onChangeRole(user)}>
                            <UserCog className="mr-2 size-4" aria-hidden="true" />
                            Change Role
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          {user.accountStatus === "suspended" ? (
                            <DropdownMenuItem onClick={() => onReactivate(user)}>
                              <CheckCircle2
                                className="mr-2 size-4 text-emerald-600"
                                aria-hidden="true"
                              />
                              Reactivate Account
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem
                              disabled={isSelf}
                              onClick={() => onSuspend(user)}
                              className="text-destructive focus:text-destructive"
                            >
                              <Ban className="mr-2 size-4" aria-hidden="true" />
                              {isSelf ? "Cannot Suspend Self" : "Suspend Account"}
                            </DropdownMenuItem>
                          )}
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

      {/* Mobile Cards */}
      <div className="divide-y divide-border/70 md:hidden">
        {users.map((user) => {
          const isSelf = Boolean(currentAdminId && user.id === currentAdminId);

          return (
            <div key={user.id} className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar className="size-10 shrink-0 border border-border">
                    {user.profileImage ? (
                      <AvatarImage src={user.profileImage} alt={user.name} />
                    ) : null}
                    <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                      {getInitials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {user.name}
                      </p>
                      {isSelf ? (
                        <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground">
                          You
                        </span>
                      ) : null}
                    </div>
                    <p className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </div>
                <AccountStatusBadge status={user.accountStatus} />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                <RoleBadge role={user.role} />
                <span>Joined {formatDate(user.createdAt)}</span>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => onViewDetails(user)}
                >
                  Details
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => onChangeRole(user)}
                >
                  Change Role
                </Button>
                {user.accountStatus === "suspended" ? (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => onReactivate(user)}
                  >
                    Reactivate
                  </Button>
                ) : (
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    disabled={isSelf}
                    onClick={() => onSuspend(user)}
                  >
                    Suspend
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

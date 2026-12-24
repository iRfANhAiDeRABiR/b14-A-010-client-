"use client";

import Link from "next/link";
import {
  CheckCircle2,
  Clock3,
  Eye,
  MoreHorizontal,
  RotateCcw,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ROUTE_HELPERS } from "@/constants/routes";
import { TicketStatusBadge } from "@/features/admin/components/tickets/ticket-status-badge";
import type {
  AdminSupportTicket,
  AdminTicketCanonicalStatus,
} from "@/features/admin/types/admin-operations.types";
import { normalizeTicketStatus } from "@/features/admin/utils/admin-operations.utils";
import { formatDate, getInitials } from "@/utils/format";

export interface AdminTicketsTableProps {
  tickets: AdminSupportTicket[];
  onSelectTransition: (
    ticket: AdminSupportTicket,
    nextStatus: AdminTicketCanonicalStatus
  ) => void;
}

export function AdminTicketsTable({
  tickets,
  onSelectTransition,
}: AdminTicketsTableProps) {
  return (
    <>
      {/* Desktop Table */}
      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="border-b border-border/80 bg-muted/40 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            <tr>
              <th scope="col" className="px-4 py-3.5">
                Ticket ID
              </th>
              <th scope="col" className="px-4 py-3.5">
                Requester
              </th>
              <th scope="col" className="px-4 py-3.5">
                Subject
              </th>
              <th scope="col" className="px-4 py-3.5">
                Submitted
              </th>
              <th scope="col" className="px-4 py-3.5">
                Last Updated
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
            {tickets.map((ticket) => {
              const normalized = normalizeTicketStatus(ticket.status);

              return (
                <tr
                  key={ticket.id}
                  className="transition-colors hover:bg-muted/30"
                >
                  <td className="px-4 py-3.5">
                    <Link
                      href={ROUTE_HELPERS.adminTicketDetails(ticket.id)}
                      className="font-mono text-xs font-semibold text-primary hover:underline"
                    >
                      {ticket.ticketId}
                    </Link>
                  </td>

                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <Avatar className="size-8 border border-border">
                        <AvatarFallback className="bg-primary/10 text-[11px] font-semibold text-primary">
                          {getInitials(ticket.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">
                          {ticket.name}
                        </p>
                        <p className="truncate text-[11px] text-muted-foreground">
                          {ticket.email}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="max-w-[280px] px-4 py-3.5">
                    <p
                      className="truncate font-medium text-foreground"
                      title={ticket.subject}
                    >
                      {ticket.subject}
                    </p>
                  </td>

                  <td className="px-4 py-3.5 text-xs whitespace-nowrap text-muted-foreground">
                    {formatDate(ticket.createdAt)}
                  </td>

                  <td className="px-4 py-3.5 text-xs whitespace-nowrap text-muted-foreground">
                    {formatDate(ticket.updatedAt)}
                  </td>

                  <td className="px-4 py-3.5">
                    <TicketStatusBadge status={normalized} />
                  </td>

                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <Button asChild variant="ghost" size="sm">
                        <Link href={ROUTE_HELPERS.adminTicketDetails(ticket.id)}>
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
                            aria-label={`Manage actions for ${ticket.ticketId}`}
                          >
                            <MoreHorizontal className="size-4" aria-hidden="true" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-52">
                          <DropdownMenuItem asChild>
                            <Link
                              href={ROUTE_HELPERS.adminTicketDetails(ticket.id)}
                            >
                              <Eye className="mr-2 size-4" aria-hidden="true" />
                              View Full Ticket
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />

                          {normalized === "Open" ? (
                            <DropdownMenuItem
                              onClick={() =>
                                onSelectTransition(ticket, "in-progress")
                              }
                            >
                              <Clock3
                                className="mr-2 size-4 text-amber-600"
                                aria-hidden="true"
                              />
                              Mark In Progress
                            </DropdownMenuItem>
                          ) : null}

                          {normalized !== "Resolved" ? (
                            <DropdownMenuItem
                              onClick={() =>
                                onSelectTransition(ticket, "resolved")
                              }
                            >
                              <CheckCircle2
                                className="mr-2 size-4 text-emerald-600"
                                aria-hidden="true"
                              />
                              Mark Resolved
                            </DropdownMenuItem>
                          ) : null}

                          {normalized !== "Open" ? (
                            <DropdownMenuItem
                              onClick={() => onSelectTransition(ticket, "open")}
                            >
                              <RotateCcw
                                className="mr-2 size-4"
                                aria-hidden="true"
                              />
                              Reopen Ticket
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
        {tickets.map((ticket) => {
          const normalized = normalizeTicketStatus(ticket.status);

          return (
            <div key={ticket.id} className="space-y-3 p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <Link
                    href={ROUTE_HELPERS.adminTicketDetails(ticket.id)}
                    className="font-mono text-xs font-semibold text-primary hover:underline"
                  >
                    {ticket.ticketId}
                  </Link>
                  <p className="mt-0.5 line-clamp-2 text-sm font-semibold text-foreground">
                    {ticket.subject}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {ticket.name} ({ticket.email})
                  </p>
                </div>
                <TicketStatusBadge status={normalized} />
              </div>

              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>Submitted {formatDate(ticket.createdAt)}</span>
                <span>Updated {formatDate(ticket.updatedAt)}</span>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button asChild size="sm" variant="outline">
                  <Link href={ROUTE_HELPERS.adminTicketDetails(ticket.id)}>
                    View Ticket
                  </Link>
                </Button>
                {normalized === "Open" ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => onSelectTransition(ticket, "in-progress")}
                  >
                    Mark In Progress
                  </Button>
                ) : null}
                {normalized !== "Resolved" ? (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => onSelectTransition(ticket, "resolved")}
                  >
                    Mark Resolved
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

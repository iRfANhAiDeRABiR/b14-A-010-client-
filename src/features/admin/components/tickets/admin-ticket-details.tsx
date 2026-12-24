"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  LifeBuoy,
  Mail,
  RotateCcw,
  UserRound,
} from "lucide-react";

import { DashboardPageHeader } from "@/components/dashboard/shared/dashboard-page-header";
import { DashboardError } from "@/components/dashboard/shared/dashboard-shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { ADMIN_ROUTES } from "@/constants/routes";
import { TicketStatusBadge } from "@/features/admin/components/tickets/ticket-status-badge";
import {
  UpdateTicketStatusDialog,
  type TicketStatusTransitionTarget,
} from "@/features/admin/components/tickets/update-ticket-status-dialog";
import { useAdminTicketDetails } from "@/features/admin/hooks/use-admin-tickets";
import { normalizeTicketStatus } from "@/features/admin/utils/admin-operations.utils";
import { formatDate, formatTime } from "@/utils/format";

export interface AdminTicketDetailsViewProps {
  ticketId: string;
}

export function AdminTicketDetailsView({
  ticketId,
}: AdminTicketDetailsViewProps) {
  const detailsQuery = useAdminTicketDetails(ticketId);
  const ticket = detailsQuery.ticket;

  const [transitionTarget, setTransitionTarget] =
    React.useState<TicketStatusTransitionTarget | null>(null);

  if (detailsQuery.isPending) {
    return (
      <div className="space-y-6" aria-busy="true">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-44 w-full rounded-2xl" />
        <Skeleton className="h-48 w-full rounded-2xl" />
      </div>
    );
  }

  if (detailsQuery.isError || !ticket) {
    return (
      <DashboardError
        title="Support ticket unavailable"
        message={
          detailsQuery.error?.message ||
          "The requested support ticket could not be found."
        }
        onRetry={() => void detailsQuery.refetch()}
        homeHref={ADMIN_ROUTES.TICKETS}
        homeLabel="Back to Support Tickets"
      />
    );
  }

  const normalizedStatus = normalizeTicketStatus(ticket.status);

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title={`Ticket ${ticket.ticketId}`}
        description={`Submitted on ${formatDate(ticket.createdAt)} · CareSync Support Review`}
        badge={
          <div className="flex flex-wrap items-center gap-2">
            <TicketStatusBadge status={normalizedStatus} />
            {ticket.isDemoPreview ? (
              <Badge
                variant="outline"
                className="rounded-full border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
              >
                Development Preview Data
              </Badge>
            ) : null}
          </div>
        }
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href={ADMIN_ROUTES.TICKETS}>
              <ArrowLeft className="mr-1.5 size-4" aria-hidden="true" />
              Back to Support Tickets
            </Link>
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Requester Details */}
          <section
            aria-labelledby="tkt-requester-heading"
            className="rounded-2xl border border-border bg-card p-5 shadow-2xs"
          >
            <h2
              id="tkt-requester-heading"
              className="flex items-center gap-2 font-heading text-base font-semibold text-foreground"
            >
              <UserRound className="size-4 text-primary" aria-hidden="true" />
              <span>Requester Information</span>
            </h2>

            <dl className="mt-4 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              <div className="space-y-1">
                <dt className="text-xs font-medium text-muted-foreground">
                  Full Name
                </dt>
                <dd className="font-semibold text-foreground">{ticket.name}</dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-medium text-muted-foreground">
                  Email Address
                </dt>
                <dd className="flex items-center gap-1.5 font-medium text-foreground">
                  <Mail className="size-3.5 text-muted-foreground" aria-hidden="true" />
                  <span>{ticket.email}</span>
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-medium text-muted-foreground">
                  Submitted Date
                </dt>
                <dd className="font-medium text-foreground">
                  {formatDate(ticket.createdAt)} · {formatTime(ticket.createdAt)}
                </dd>
              </div>
              <div className="space-y-1">
                <dt className="text-xs font-medium text-muted-foreground">
                  Requester Reference
                </dt>
                <dd className="font-mono text-xs text-muted-foreground">
                  {ticket.userId || "Public Guest Visitor"}
                </dd>
              </div>
            </dl>
          </section>

          {/* Ticket Subject & Message — strictly rendered as safe plain text */}
          <section
            aria-labelledby="tkt-message-heading"
            className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-2xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2
                id="tkt-message-heading"
                className="flex items-center gap-2 font-heading text-base font-semibold text-foreground"
              >
                <LifeBuoy className="size-4 text-primary" aria-hidden="true" />
                <span>Support Message</span>
              </h2>
              <span className="text-xs text-muted-foreground">
                Last updated {formatDate(ticket.updatedAt)}
              </span>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground">
                Subject
              </p>
              <p className="text-sm font-semibold text-foreground">
                {ticket.subject}
              </p>
            </div>

            <Separator />

            <div className="rounded-xl border border-border/70 bg-muted/20 p-4">
              <p className="text-sm leading-relaxed whitespace-pre-wrap break-words text-foreground">
                {ticket.message}
              </p>
            </div>

            {ticket.resolutionNote ? (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 text-sm dark:border-emerald-900/50 dark:bg-emerald-950/30">
                <p className="text-xs font-semibold text-emerald-900 dark:text-emerald-200">
                  Recorded Resolution Note
                </p>
                <p className="mt-1 text-xs leading-relaxed whitespace-pre-wrap text-emerald-800 dark:text-emerald-200/90">
                  {ticket.resolutionNote}
                </p>
              </div>
            ) : null}
          </section>

          {/* Ticket Activity History */}
          <section
            aria-labelledby="tkt-history-heading"
            className="rounded-2xl border border-border bg-card p-5 shadow-2xs"
          >
            <h2
              id="tkt-history-heading"
              className="font-heading text-base font-semibold text-foreground"
            >
              Ticket Activity History
            </h2>

            {ticket.history.length === 0 ? (
              <p className="mt-3 text-xs text-muted-foreground">
                No activity events recorded yet.
              </p>
            ) : (
              <ol className="mt-4 space-y-3 border-l-2 border-primary/25 pl-4">
                {ticket.history.map((event, idx) => (
                  <li key={`${event.type}-${idx}`} className="space-y-0.5">
                    <p className="text-sm font-medium text-foreground">
                      {event.label}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(event.timestamp)} ·{" "}
                      {formatTime(event.timestamp)}
                      {event.actorName ? ` · ${event.actorName}` : ""}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>

        {/* Status Management Panel */}
        <aside>
          <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs lg:sticky lg:top-24">
            <h2 className="font-heading text-base font-semibold text-foreground">
              Status Workflow
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Transition support ticket progress cleanly across Open, In
              Progress, and Resolved.
            </p>

            <div className="mt-4 space-y-2.5">
              {normalizedStatus === "Open" ? (
                <Button
                  type="button"
                  variant="secondary"
                  className="w-full justify-start"
                  onClick={() =>
                    setTransitionTarget({
                      ticket,
                      nextStatus: "in-progress",
                    })
                  }
                >
                  <Clock3 className="mr-2 size-4" aria-hidden="true" />
                  Mark In Progress
                </Button>
              ) : null}

              {normalizedStatus !== "Resolved" ? (
                <Button
                  type="button"
                  className="w-full justify-start"
                  onClick={() =>
                    setTransitionTarget({
                      ticket,
                      nextStatus: "resolved",
                    })
                  }
                >
                  <CheckCircle2 className="mr-2 size-4" aria-hidden="true" />
                  Mark Resolved
                </Button>
              ) : null}

              {normalizedStatus !== "Open" ? (
                <Button
                  type="button"
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() =>
                    setTransitionTarget({
                      ticket,
                      nextStatus: "open",
                    })
                  }
                >
                  <RotateCcw className="mr-2 size-4" aria-hidden="true" />
                  Reopen Ticket
                </Button>
              ) : null}
            </div>
          </div>
        </aside>
      </div>

      <UpdateTicketStatusDialog
        target={transitionTarget}
        onClose={() => setTransitionTarget(null)}
      />
    </div>
  );
}

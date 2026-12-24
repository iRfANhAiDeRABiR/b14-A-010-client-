"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, MessageSquarePlus } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { TicketReference } from "@/features/contact/components/ticket-reference";
import type { SupportTicketConfirmation } from "@/features/contact/types/contact.types";
import { formatDate, formatTime } from "@/utils";

export interface TicketSuccessProps {
  confirmation: SupportTicketConfirmation;
  onSendAnother: () => void;
}

export function TicketSuccess({
  confirmation,
  onSendAnother,
}: TicketSuccessProps) {
  const headingRef = React.useRef<HTMLHeadingElement>(null);
  const prefersReducedMotion = useReducedMotion();

  React.useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const submittedDate = formatDate(confirmation.createdAt);
  const submittedTime = formatTime(confirmation.createdAt);
  const timestampText =
    submittedDate !== "—" && submittedTime !== "—"
      ? `${submittedDate} at ${submittedTime} (BST)`
      : null;

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        prefersReducedMotion ? { duration: 0 } : { duration: 0.35, ease: "easeOut" }
      }
      role="status"
      aria-live="polite"
      className="space-y-6 rounded-2xl border border-success-border bg-card p-6 shadow-xs sm:p-8"
    >
      <div className="space-y-3 text-center sm:text-left">
        <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-between">
          <div className="inline-flex size-12 items-center justify-center rounded-xl border border-success-border bg-success-subtle text-success">
            <CheckCircle2 className="size-6" aria-hidden="true" />
          </div>

          {confirmation.isDemoPreview ? (
            <Badge
              variant="outline"
              className="border-warning-border bg-warning-subtle text-warning"
            >
              Development Preview Reference — Not Sent to Live Server
            </Badge>
          ) : null}
        </div>

        <h2
          ref={headingRef}
          tabIndex={-1}
          className="font-heading text-2xl font-bold tracking-tight text-foreground outline-none"
        >
          Message Received
        </h2>

        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
          {confirmation.isDemoPreview
            ? "This preview confirmation simulates the support ticket receipt UI while development preview mode is enabled. No message was transmitted to a backend server."
            : "Thank you for contacting CareSync. Your support request has been submitted successfully."}
        </p>
      </div>

      <div className="space-y-3 border-y border-border/70 py-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            Ticket Reference
          </p>
          <Badge
            variant="secondary"
            className="border border-primary/20 bg-accent text-xs font-semibold text-primary"
          >
            Status: {confirmation.status}
          </Badge>
        </div>

        <TicketReference ticketId={confirmation.ticketId} />

        <div className="flex flex-col gap-1 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>Please keep this reference for future communication.</p>
          {timestampText ? <p>{timestampText}</p> : null}
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button type="button" onClick={onSendAnother} className="sm:flex-1">
          <MessageSquarePlus className="size-4" aria-hidden="true" />
          <span>Send Another Message</span>
        </Button>

        <Button variant="outline" asChild className="sm:flex-1">
          <Link href={PUBLIC_ROUTES.HOME}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span>Return to Home</span>
          </Link>
        </Button>
      </div>
    </motion.div>
  );
}

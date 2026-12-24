"use client";

import { Phone, ShieldAlert, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AI_HEALTH_DISCLAIMER_COPY } from "@/constants/ai-assistant";

export interface AISafetyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AISafetyDialog({ open, onOpenChange }: AISafetyDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[540px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShieldCheck className="size-5 text-primary" aria-hidden="true" />
            <span>About CareSync AI Health Guidance</span>
          </DialogTitle>
          <DialogDescription>
            {AI_HEALTH_DISCLAIMER_COPY.concise}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 text-sm">
          <div className="rounded-xl border border-border/80 bg-muted/25 p-4">
            <h3 className="font-heading text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Important Medical Limitations
            </h3>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-foreground/90">
              {AI_HEALTH_DISCLAIMER_COPY.limitations.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-destructive-border bg-destructive-subtle/40 p-4">
            <div className="flex items-center gap-2 font-semibold text-destructive">
              <ShieldAlert className="size-4 shrink-0" aria-hidden="true" />
              <span className="text-xs uppercase">
                Verified Emergency Helplines
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-foreground/90">
              {AI_HEALTH_DISCLAIMER_COPY.emergencySummary}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {AI_HEALTH_DISCLAIMER_COPY.verifiedEmergencyServices.map(
                (svc) => (
                  <a
                    key={svc.id}
                    href={svc.telHref}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-destructive-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-muted"
                  >
                    <Phone className="size-3.5 text-destructive" aria-hidden="true" />
                    <span>
                      {svc.name}: {svc.number}
                    </span>
                  </a>
                )
              )}
            </div>
          </div>

          <p className="text-xs leading-relaxed text-muted-foreground">
            <strong className="font-semibold text-foreground">
              Privacy reminder:
            </strong>{" "}
            {AI_HEALTH_DISCLAIMER_COPY.privacyReminder}
          </p>
        </div>

        <DialogFooter>
          <Button type="button" onClick={() => onOpenChange(false)}>
            Got It
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

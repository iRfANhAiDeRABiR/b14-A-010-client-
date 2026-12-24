import type { AdvisoryRoleProfile } from "@/constants/clinical-standards";
import { cn } from "@/lib/utils";

export interface AdvisorCardProps {
  advisor: AdvisoryRoleProfile;
  className?: string;
}

export function AdvisorCard({ advisor, className }: AdvisorCardProps) {
  return (
    <article
      className={cn(
        "flex h-full flex-col gap-4 rounded-2xl border border-border bg-card p-6 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-sm",
        className
      )}
    >
      <div className="flex items-center gap-3.5">
        <span
          aria-hidden="true"
          className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-accent font-heading text-sm font-bold text-primary"
        >
          {advisor.monogram}
        </span>

        <div className="min-w-0">
          <h3 className="font-heading text-base font-semibold text-foreground">
            {advisor.roleTitle}
          </h3>
          <p className="text-xs font-medium text-primary">
            {advisor.focusArea}
          </p>
        </div>
      </div>

      <p className="text-sm leading-relaxed text-muted-foreground">
        {advisor.biography}
      </p>
    </article>
  );
}

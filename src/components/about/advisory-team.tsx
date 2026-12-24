import { AdvisorCard } from "@/components/about/advisor-card";
import { Container } from "@/components/shared/container";
import { ScrollReveal } from "@/components/shared/scroll-reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { Badge } from "@/components/ui/badge";
import { ADVISORY_TEAM_ROLES } from "@/constants/clinical-standards";

export function AdvisoryTeam() {
  return (
    <section
      aria-labelledby="advisory-team-heading"
      className="border-y border-border/60 bg-section-alt/65 py-14 sm:py-16 lg:py-24"
    >
      <Container className="space-y-10">
        <div className="space-y-3">
          <Badge
            variant="outline"
            className="border-primary/25 bg-accent text-accent-foreground"
          >
            Advisory Role Framework
          </Badge>

          <SectionHeading
            titleId="advisory-team-heading"
            eyebrow="Clinical Governance"
            title="Healthcare Advisory Team"
            description="CareSync is structured around four dedicated advisory disciplines that guide verification workflows, patient usability, and telehealth safety."
          />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ADVISORY_TEAM_ROLES.map((advisor, index) => (
            <ScrollReveal
              key={advisor.id}
              variant="fade-up"
              delay={Math.min(index * 0.06, 0.24)}
            >
              <AdvisorCard advisor={advisor} />
            </ScrollReveal>
          ))}
        </div>
      </Container>
    </section>
  );
}

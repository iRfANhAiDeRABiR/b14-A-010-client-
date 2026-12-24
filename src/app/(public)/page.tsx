import { Container } from "@/components/shared";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { SITE_CONFIG } from "@/constants/site";

export default function FoundationPage() {
  return (
    <Container
      as="section"
      className="flex flex-col items-center justify-center py-16 sm:py-24"
    >
      <Card className="w-full max-w-2xl">
        <CardHeader className="gap-2">
          <p className="text-xs font-semibold tracking-wider text-primary uppercase">
            Platform Foundation
          </p>
          <h1 className="font-heading text-[clamp(1.75rem,3.5vw,2.5rem)] leading-tight font-bold tracking-tight text-foreground">
            {SITE_CONFIG.name}
          </h1>
          <CardDescription className="text-base leading-relaxed text-muted-foreground">
            {SITE_CONFIG.tagline}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          <p className="text-base leading-relaxed text-foreground/90">
            {SITE_CONFIG.description}
          </p>

          <Separator />

          <p className="text-sm leading-relaxed text-muted-foreground">
            Global navigation, brand identity, role-based account menus, theme
            switching, and the healthcare footer are active. Authentication,
            specialist discovery, and full homepage sections will be implemented
            in upcoming steps.
          </p>
        </CardContent>
      </Card>
    </Container>
  );
}

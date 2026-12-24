import { BrandMark, Container, ThemeSwitcher } from "@/components/shared";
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
      as="main"
      className="flex min-h-screen flex-col items-center justify-center py-12 sm:py-16"
    >
      <Card className="w-full max-w-xl">
        <CardHeader className="gap-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <BrandMark size="lg" />
            <ThemeSwitcher variant="segmented" />
          </div>

          <div className="space-y-2 pt-2">
            <h1 className="font-heading text-[clamp(1.75rem,3vw,2.25rem)] leading-tight font-bold tracking-tight text-foreground">
              {SITE_CONFIG.name}
            </h1>
            <CardDescription className="text-base leading-relaxed text-muted-foreground">
              {SITE_CONFIG.tagline}
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="space-y-5">
          <p className="text-base leading-relaxed text-foreground/90">
            {SITE_CONFIG.description}
          </p>

          <Separator />

          <p className="text-sm leading-relaxed text-muted-foreground">
            Core frontend architecture, semantic design tokens, accessible UI
            primitives, theme persistence, and data-fetching providers are
            initialized and ready for upcoming feature modules.
          </p>
        </CardContent>
      </Card>
    </Container>
  );
}

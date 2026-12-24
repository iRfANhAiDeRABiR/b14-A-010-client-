import Link from "next/link";
import { ArrowLeft, Building2 } from "lucide-react";

import { Container } from "@/components/shared/container";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { PUBLIC_ROUTES } from "@/constants/routes";

export default function ClinicNotFound() {
  return (
    <Container className="py-16 sm:py-24">
      <EmptyState
        icon={Building2}
        title="Clinic unavailable"
        description="This medical center profile could not be found or is currently unavailable."
        action={
          <>
            <Button asChild>
              <Link href={PUBLIC_ROUTES.CLINICS}>
                Browse Clinics &amp; Departments
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href={PUBLIC_ROUTES.HOME}>
                <ArrowLeft className="size-4" aria-hidden="true" />
                <span>Return Home</span>
              </Link>
            </Button>
          </>
        }
      />
    </Container>
  );
}

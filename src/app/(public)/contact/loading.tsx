import { Container } from "@/components/shared/container";
import { Skeleton } from "@/components/ui/skeleton";

export default function ContactLoading() {
  return (
    <div
      aria-label="Loading Contact and Support page"
      aria-busy="true"
      className="pb-16"
    >
      <section className="border-b border-border/70 bg-hero-bg/80 py-10">
        <Container className="space-y-4">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-6 w-36 rounded-full" />
          <Skeleton className="h-11 w-80 max-w-full" />
          <Skeleton className="h-5 w-xl max-w-full" />
        </Container>
      </section>

      <Container className="mt-8 space-y-10">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-48 w-full rounded-2xl" />
          ))}
        </div>

        <Skeleton className="h-28 w-full rounded-2xl" />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.65fr)_minmax(300px,1fr)]">
          <Skeleton className="h-[520px] w-full rounded-2xl" />
          <Skeleton className="h-[460px] w-full rounded-2xl" />
        </div>
      </Container>
    </div>
  );
}

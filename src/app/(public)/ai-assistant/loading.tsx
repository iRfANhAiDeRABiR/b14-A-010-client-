import { Container } from "@/components/shared/container";
import { Skeleton } from "@/components/ui/skeleton";

export default function AIHealthAssistantLoading() {
  return (
    <Container className="py-6">
      <div
        aria-label="Loading AI Health Assistant"
        aria-busy="true"
        className="mx-auto flex min-h-[70vh] max-w-[1360px] overflow-hidden rounded-2xl border border-border bg-card"
      >
        <div className="hidden w-[270px] border-r border-border p-4 lg:block">
          <Skeleton className="h-10 w-full rounded-xl" />
          <div className="mt-6 space-y-2">
            <Skeleton className="h-8 w-full rounded-lg" />
            <Skeleton className="h-8 w-full rounded-lg" />
            <Skeleton className="h-8 w-full rounded-lg" />
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-between p-6">
          <div className="space-y-4">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="mx-auto h-36 max-w-2xl rounded-2xl" />
            <div className="mx-auto grid max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
              <Skeleton className="h-20 rounded-xl" />
              <Skeleton className="h-20 rounded-xl" />
            </div>
          </div>
          <Skeleton className="mx-auto h-24 w-full max-w-3xl rounded-2xl" />
        </div>
      </div>
    </Container>
  );
}

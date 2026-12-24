import { BrandMark, Container, LoadingSpinner } from "@/components/shared";

export default function GlobalLoading() {
  return (
    <Container
      as="main"
      className="flex min-h-screen flex-col items-center justify-center gap-6 py-16"
    >
      <BrandMark size="lg" />
      <LoadingSpinner
        size="md"
        label="Preparing CareSync..."
        srLabel="Loading CareSync application"
      />
    </Container>
  );
}

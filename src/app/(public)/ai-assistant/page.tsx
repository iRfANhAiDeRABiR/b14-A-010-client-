import { Suspense } from "react";
import type { Metadata } from "next";

import { Container } from "@/components/shared/container";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { AIHealthAssistant } from "@/features/ai-assistant/components/ai-health-assistant";

export const metadata: Metadata = {
  title: {
    absolute: "AI Health Assistant | CareSync",
  },
  description:
    "Describe your health concerns, explore relevant medical departments and discover healthcare professionals through CareSync's AI Health Assistant.",
  alternates: {
    canonical: "/ai-assistant",
  },
  openGraph: {
    title: "AI Health Assistant | CareSync",
    description:
      "Describe your health concerns, explore relevant medical departments and discover healthcare professionals through CareSync's AI Health Assistant.",
    url: "/ai-assistant",
    type: "website",
  },
};

export default function AIHealthAssistantPage() {
  return (
    <Suspense
      fallback={
        <Container className="flex min-h-[60vh] items-center justify-center py-16">
          <LoadingSpinner
            size="lg"
            label="Loading AI Health Assistant..."
            centered
          />
        </Container>
      }
    >
      <AIHealthAssistant />
    </Suspense>
  );
}

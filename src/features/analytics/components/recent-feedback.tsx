"use client";

import { MessageSquareQuote } from "lucide-react";

import { ChartCard, ChartEmptyState } from "@/components/dashboard/charts";
import { FeedbackCard } from "@/features/analytics/components/feedback-card";
import type { OperatorFeedbackItem } from "@/features/analytics/types/analytics.types";

export interface RecentFeedbackProps {
  feedback?: readonly OperatorFeedbackItem[];
}

export function RecentFeedback({ feedback }: RecentFeedbackProps) {
  const items = (feedback ?? []).slice(0, 5);

  return (
    <ChartCard
      title="Recent Patient Feedback"
      description="Authorized patient review summaries from completed consultations."
      badge={items.length > 0 ? `${items.length} Recent` : undefined}
    >
      {items.length === 0 ? (
        <ChartEmptyState
          icon={MessageSquareQuote}
          title="No written reviews yet"
          message="Recent patient feedback comments will appear here once submitted."
          heightClassName="min-h-[210px]"
        />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <FeedbackCard key={item.id} feedback={item} />
          ))}
        </div>
      )}
    </ChartCard>
  );
}

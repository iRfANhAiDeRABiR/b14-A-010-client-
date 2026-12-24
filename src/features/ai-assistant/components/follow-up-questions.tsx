import { MessageSquarePlus } from "lucide-react";

export interface FollowUpQuestionsProps {
  questions: readonly string[];
  onSelectQuestion: (question: string) => void;
  disabled?: boolean;
}

export function FollowUpQuestions({
  questions,
  onSelectQuestion,
  disabled = false,
}: FollowUpQuestionsProps) {
  if (!questions || questions.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2 pt-1">
      <p className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
        You may also want to ask
      </p>
      <div className="flex flex-wrap gap-2">
        {questions.slice(0, 4).map((question) => (
          <button
            key={question}
            type="button"
            disabled={disabled}
            onClick={() => onSelectQuestion(question)}
            className="inline-flex max-w-full cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-left text-xs font-medium text-foreground shadow-2xs transition-colors hover:border-primary/40 hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50"
          >
            <MessageSquarePlus
              className="size-3.5 shrink-0 text-primary"
              aria-hidden="true"
            />
            <span className="break-words">{question}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

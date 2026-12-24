import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { ChatMessage } from "@/features/ai-assistant/types/ai-chat.types";
import { formatTime, getInitials } from "@/utils/format";

export interface PatientMessageProps {
  message: ChatMessage;
  userName?: string | null;
  userImage?: string | null;
}

export function PatientMessage({
  message,
  userName,
  userImage,
}: PatientMessageProps) {
  const displayName = userName?.trim() || "You";

  return (
    <div className="flex items-start justify-end gap-3">
      <div className="flex max-w-[85%] flex-col items-end gap-1 sm:max-w-[75%]">
        <div className="rounded-2xl rounded-tr-sm bg-primary px-4 py-3 text-sm leading-relaxed text-primary-foreground shadow-2xs">
          <p className="whitespace-pre-wrap break-words">{message.content}</p>
        </div>
        <span className="px-1 text-[11px] text-muted-foreground">
          {formatTime(message.createdAt)}
        </span>
      </div>

      <Avatar className="mt-0.5 hidden size-8 shrink-0 border border-border sm:inline-flex">
        {userImage ? <AvatarImage src={userImage} alt={displayName} /> : null}
        <AvatarFallback className="bg-primary/15 text-[11px] font-semibold text-primary">
          {getInitials(displayName)}
        </AvatarFallback>
      </Avatar>
    </div>
  );
}

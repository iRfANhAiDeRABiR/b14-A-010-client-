import { ArrowDown } from "lucide-react";

import { Button } from "@/components/ui/button";

export interface ScrollToLatestButtonProps {
  visible: boolean;
  onClick: () => void;
}

export function ScrollToLatestButton({
  visible,
  onClick,
}: ScrollToLatestButtonProps) {
  if (!visible) {
    return null;
  }

  return (
    <div className="pointer-events-none sticky bottom-3 z-10 flex justify-center">
      <Button
        type="button"
        size="sm"
        variant="secondary"
        onClick={onClick}
        aria-label="Scroll to latest message"
        className="pointer-events-auto rounded-full border border-border bg-card/95 px-3.5 text-xs font-semibold shadow-md hover:bg-accent"
      >
        <ArrowDown className="mr-1.5 size-3.5 text-primary" aria-hidden="true" />
        Scroll to Latest
      </Button>
    </div>
  );
}

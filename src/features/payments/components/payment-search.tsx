"use client";

import * as React from "react";
import { Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export interface PaymentSearchProps {
  value: string;
  onSearchCommit: (search: string | undefined) => void;
}

export function PaymentSearch({ value, onSearchCommit }: PaymentSearchProps) {
  const [draft, setDraft] = React.useState<string | null>(null);
  const timerRef = React.useRef<number | null>(null);

  const displayed = draft ?? value;

  React.useEffect(() => {
    if (draft === null) {
      return;
    }

    timerRef.current = window.setTimeout(() => {
      const normalized = draft.trim() || undefined;
      onSearchCommit(normalized);
      setDraft(null);
    }, 350);

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, [draft, onSearchCommit]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    const normalized = displayed.trim() || undefined;
    setDraft(null);
    onSearchCommit(normalized);
  };

  const handleClear = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    setDraft(null);
    onSearchCommit(undefined);
  };

  return (
    <form onSubmit={handleSubmit} className="relative flex items-center">
      <Search
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <Input
        type="search"
        value={displayed}
        onChange={(event) => setDraft(event.target.value)}
        placeholder="Search by transaction, appointment or doctor"
        aria-label="Search transactions by ID, appointment reference, doctor, or invoice"
        className="pr-9 pl-9"
      />
      {displayed.length > 0 ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label="Clear search query"
          onClick={handleClear}
          className="absolute top-1/2 right-2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
        >
          <X className="size-3.5" aria-hidden="true" />
        </Button>
      ) : null}
    </form>
  );
}

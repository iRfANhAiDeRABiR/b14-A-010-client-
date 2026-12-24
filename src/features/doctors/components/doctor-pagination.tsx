"use client";

import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DEFAULT_DOCTOR_LIMIT,
  DOCTOR_PAGE_SIZE_OPTIONS,
} from "@/constants/doctor-filters";
import { cn } from "@/lib/utils";

type PaginationToken = number | "ellipsis-left" | "ellipsis-right";

export function buildPaginationTokens(
  currentPage: number,
  totalPages: number
): PaginationToken[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const safeCurrent = Math.min(Math.max(1, currentPage), totalPages);
  const tokens: PaginationToken[] = [1];

  const siblingStart = Math.max(2, safeCurrent - 1);
  const siblingEnd = Math.min(totalPages - 1, safeCurrent + 1);

  if (siblingStart > 2) {
    tokens.push("ellipsis-left");
  }

  for (let p = siblingStart; p <= siblingEnd; p += 1) {
    tokens.push(p);
  }

  if (siblingEnd < totalPages - 1) {
    tokens.push("ellipsis-right");
  }

  tokens.push(totalPages);
  return tokens;
}

export interface DoctorPaginationProps {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  isUpdating?: boolean;
  pageSizeOptions?: readonly number[];
  defaultPageSize?: number;
  entityLabel?: string;
  onPageChange: (page: number) => void;
  onLimitChange: (limit: number) => void;
}

export function DoctorPagination({
  page,
  limit,
  total,
  totalPages,
  isUpdating = false,
  pageSizeOptions = DOCTOR_PAGE_SIZE_OPTIONS,
  defaultPageSize = DEFAULT_DOCTOR_LIMIT,
  entityLabel = "Specialists",
  onPageChange,
  onLimitChange,
}: DoctorPaginationProps) {
  const showPageButtons = totalPages > 1;
  const showPageSizeSelector =
    total > defaultPageSize || limit !== defaultPageSize;

  if (!showPageButtons && !showPageSizeSelector) {
    return null;
  }

  const clampedPage = totalPages > 0 ? Math.min(Math.max(1, page), totalPages) : 1;
  const tokens = buildPaginationTokens(clampedPage, totalPages);
  const isFirstPage = page <= 1;
  const isLastPage = totalPages <= 0 || page >= totalPages;

  return (
    <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-border/70 pt-6 sm:flex-row">
      {showPageSizeSelector ? (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <label htmlFor="doctor-page-size-select" className="font-medium">
            Show per page
          </label>
          <Select
            value={String(limit)}
            onValueChange={(next) => onLimitChange(Number(next))}
          >
            <SelectTrigger
              id="doctor-page-size-select"
              size="sm"
              aria-label={`${entityLabel} per page`}
              className="h-8 w-[76px]"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent position="popper">
              {pageSizeOptions.map((size) => (
                <SelectItem key={size} value={String(size)}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : (
        <div className="hidden sm:block" aria-hidden="true" />
      )}

      {showPageButtons ? (
        <nav
          aria-label={`${entityLabel} pagination`}
          className="flex items-center gap-1.5"
        >
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isFirstPage || isUpdating}
            onClick={() => onPageChange(Math.max(1, page - 1))}
            aria-label="Go to previous page"
            className="h-9 gap-1 px-3"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            <span>Previous</span>
          </Button>

          {/* Desktop Page Numbers */}
          <ol className="hidden items-center gap-1 sm:flex">
            {tokens.map((token) => {
              if (typeof token !== "number") {
                return (
                  <li
                    key={token}
                    aria-hidden="true"
                    className="inline-flex size-9 items-center justify-center text-muted-foreground"
                  >
                    <MoreHorizontal className="size-4" />
                  </li>
                );
              }

              const isCurrent = token === page;

              return (
                <li key={token}>
                  <Button
                    type="button"
                    variant={isCurrent ? "default" : "outline"}
                    size="sm"
                    disabled={isUpdating && !isCurrent}
                    aria-current={isCurrent ? "page" : undefined}
                    aria-label={
                      isCurrent ? `Current page, page ${token}` : `Go to page ${token}`
                    }
                    onClick={() => {
                      if (!isCurrent) {
                        onPageChange(token);
                      }
                    }}
                    className={cn(
                      "size-9 p-0 text-sm font-medium",
                      isCurrent && "pointer-events-none"
                    )}
                  >
                    {token}
                  </Button>
                </li>
              );
            })}
          </ol>

          {/* Mobile Compact Page Indicator */}
          <span
            aria-live="polite"
            className="px-2 text-xs font-medium text-muted-foreground sm:hidden"
          >
            Page {clampedPage} of {totalPages}
          </span>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isLastPage || isUpdating}
            onClick={() => onPageChange(Math.min(totalPages, page + 1))}
            aria-label="Go to next page"
            className="h-9 gap-1 px-3"
          >
            <span>Next</span>
            <ChevronRight className="size-4" aria-hidden="true" />
          </Button>
        </nav>
      ) : null}
    </div>
  );
}

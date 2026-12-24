import Link from "next/link";
import { Heart, Stethoscope } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { PUBLIC_ROUTES } from "@/constants/routes";

export interface SavedDoctorsEmptyStateProps {
  isFiltered?: boolean;
  onClearSearch?: () => void;
}

export function SavedDoctorsEmptyState({
  isFiltered = false,
  onClearSearch,
}: SavedDoctorsEmptyStateProps) {
  if (isFiltered && onClearSearch) {
    return (
      <EmptyState
        icon={Heart}
        title="No matching saved specialists"
        description="None of your saved doctors matched that search term. Clear your search to see your full saved list."
        action={
          <Button type="button" variant="outline" onClick={onClearSearch}>
            Show All Saved Specialists
          </Button>
        }
      />
    );
  }

  return (
    <EmptyState
      icon={Heart}
      title="Your saved list is empty"
      description="Save specialists while browsing to quickly find their profiles and available appointments later."
      action={
        <Button asChild>
          <Link href={PUBLIC_ROUTES.DOCTORS}>
            <Stethoscope className="size-4" aria-hidden="true" />
            <span>Explore Specialists</span>
          </Link>
        </Button>
      }
    />
  );
}

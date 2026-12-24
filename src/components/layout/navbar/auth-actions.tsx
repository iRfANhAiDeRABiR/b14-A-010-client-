import Link from "next/link";

import { Button } from "@/components/ui/button";
import { AUTH_ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";

export interface AuthActionsProps {
  layout?: "inline" | "stacked";
  onNavigate?: () => void;
  className?: string;
}

export function AuthActions({
  layout = "inline",
  onNavigate,
  className,
}: AuthActionsProps) {
  const isStacked = layout === "stacked";

  return (
    <div
      className={cn(
        isStacked ? "flex flex-col gap-2.5" : "flex items-center gap-2",
        className
      )}
    >
      <Button
        variant={isStacked ? "outline" : "ghost"}
        className={cn(
          "font-medium",
          isStacked ? "h-11 w-full justify-center" : "h-11 px-4"
        )}
        asChild
      >
        <Link href={AUTH_ROUTES.LOGIN} onClick={onNavigate}>
          Login
        </Link>
      </Button>

      <Button
        variant="default"
        className={cn(
          "font-semibold",
          isStacked ? "h-11 w-full justify-center" : "h-11 px-5"
        )}
        asChild
      >
        <Link href={AUTH_ROUTES.REGISTER} onClick={onNavigate}>
          Register
        </Link>
      </Button>
    </div>
  );
}

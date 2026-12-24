"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Undo2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PUBLIC_ROUTES } from "@/constants/routes";

export interface GoBackButtonProps {
  label?: string;
  fallbackHref?: string;
}

export function GoBackButton({
  label = "Go Back",
  fallbackHref = PUBLIC_ROUTES.HOME,
}: GoBackButtonProps) {
  const router = useRouter();

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
      return;
    }
    router.push(fallbackHref);
  };

  return (
    <Button type="button" variant="ghost" size="lg" onClick={handleBack}>
      <Undo2 className="size-4" aria-hidden="true" />
      <span>{label}</span>
    </Button>
  );
}

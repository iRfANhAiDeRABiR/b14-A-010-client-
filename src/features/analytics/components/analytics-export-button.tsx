"use client";

import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";

export interface AnalyticsExportButtonProps {
  disabled: boolean;
  isExporting: boolean;
  onExport: () => void;
}

export function AnalyticsExportButton({
  disabled,
  isExporting,
  onExport,
}: AnalyticsExportButtonProps) {
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={disabled || isExporting}
      onClick={onExport}
      aria-label="Export aggregate CSV earnings report"
      className="gap-1.5"
    >
      <Download className="size-3.5" aria-hidden="true" />
      <span>{isExporting ? "Exporting..." : "Export Report"}</span>
    </Button>
  );
}

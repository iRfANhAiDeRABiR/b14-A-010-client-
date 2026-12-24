"use client";

import * as React from "react";
import { QueryClientProvider } from "@tanstack/react-query";

import { getQueryClient, type QueryClientSettings } from "@/lib/query-client";

interface QueryProviderProps {
  children: React.ReactNode;
  settings?: QueryClientSettings;
}

export function QueryProvider({ children, settings }: QueryProviderProps) {
  const queryClient = getQueryClient(settings);

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

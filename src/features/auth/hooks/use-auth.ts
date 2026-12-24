"use client";

import * as React from "react";

import type { AuthenticationState } from "@/features/auth/types/auth.types";

export const AuthContext = React.createContext<AuthenticationState | null>(
  null
);

export function useAuth(): AuthenticationState {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }

  return context;
}

"use client";

import * as React from "react";

import { DashboardHeader } from "@/components/dashboard/layout/dashboard-header";
import { DashboardSidebar } from "@/components/dashboard/layout/dashboard-sidebar";
import { useSidebarCollapsed } from "@/components/dashboard/layout/sidebar-collapse-button";
import { DashboardLoading } from "@/components/dashboard/shared/dashboard-shared";
import { useAuth } from "@/features/auth/hooks/use-auth";

export interface DashboardShellProps {
  children: React.ReactNode;
}

export function DashboardShell({ children }: DashboardShellProps) {
  const { user, logout, isPending } = useAuth();
  const [collapsed, toggleCollapse] = useSidebarCollapsed();
  const [logoutInFlight, setLogoutInFlight] = React.useState(false);

  const handleLogout = React.useCallback(() => {
    if (logoutInFlight) {
      return;
    }

    setLogoutInFlight(true);
    void Promise.resolve(logout()).finally(() => {
      setLogoutInFlight(false);
    });
  }, [logout, logoutInFlight]);

  if (!user) {
    return <DashboardLoading />;
  }

  const isLoggingOut = logoutInFlight || isPending;

  return (
    <div className="flex min-h-screen bg-background text-foreground print:block print:min-h-0 print:bg-white print:text-black">
      <a
        href="#dashboard-main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground print:hidden"
      >
        Skip to dashboard content
      </a>

      <DashboardSidebar
        user={user}
        collapsed={collapsed}
        onToggleCollapse={toggleCollapse}
        onLogout={handleLogout}
        isLoggingOut={isLoggingOut}
      />

      <div className="flex min-w-0 flex-1 flex-col print:block">
        <DashboardHeader
          user={user}
          onLogout={handleLogout}
          isLoggingOut={isLoggingOut}
        />

        <main
          id="dashboard-main-content"
          tabIndex={-1}
          className="min-w-0 flex-1 px-4 py-6 outline-none sm:px-6 sm:py-7 lg:px-8 lg:py-8 print:p-0"
        >
          <div className="mx-auto w-full max-w-[1280px] min-w-0 print:max-w-none">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

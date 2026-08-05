"use client";

import { SidebarNav } from "@/components/sidebar/sidebar-nav";

export function DesktopSidebarNav({ isAdmin }: { isAdmin?: boolean }) {
  return <SidebarNav isAdmin={isAdmin} />;
}

import { SidebarNav } from "@/components/sidebar/sidebar-nav";

/** Passes auth-aware nav into client mobile sidebar via children cloning pattern */
export function SidebarShell({
  children,
  isAdmin,
}: {
  children: React.ReactNode;
  isAdmin?: boolean;
}) {
  void isAdmin;
  return <>{children}</>;
}

export function AdminAwareNav({ isAdmin }: { isAdmin?: boolean }) {
  return <SidebarNav isAdmin={isAdmin} />;
}

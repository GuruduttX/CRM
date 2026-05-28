"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getDashboardPath, Role, useRole } from "@/lib/role-context";
import { AuthPage } from "./AuthPage";

interface Props {
  allowedRole: Role;
  children: React.ReactNode;
}

export function RoleDashboardGate({ allowedRole, children }: Props) {
  const router = useRouter();
  const { user, role } = useRole();

  useEffect(() => {
    if (!user) {
      router.replace("/");
      return;
    }

    if (role !== allowedRole) {
      router.replace(getDashboardPath(role));
    }
  }, [allowedRole, role, router, user]);

  if (!user) return <AuthPage />;
  if (role !== allowedRole) return null;

  return <>{children}</>;
}

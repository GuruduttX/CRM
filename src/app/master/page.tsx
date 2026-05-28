"use client";

import { RoleDashboardGate } from "@/components/crm/RoleDashboardGate";
import AdminDashboard from "@/views/AdminDashboard";

export default function MasterPage() {
  return (
    <RoleDashboardGate allowedRole="Admin / Owner">
      <AdminDashboard />
    </RoleDashboardGate>
  );
}

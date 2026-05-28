"use client";

import { RoleDashboardGate } from "@/components/crm/RoleDashboardGate";
import EmployeeDashboard from "@/views/EmployeeDashboard";

export default function ExecutivePage() {
  return (
    <RoleDashboardGate allowedRole="Sales Executive">
      <EmployeeDashboard />
    </RoleDashboardGate>
  );
}

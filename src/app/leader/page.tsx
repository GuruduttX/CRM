"use client";

import { RoleDashboardGate } from "@/components/crm/RoleDashboardGate";
import TeamLeaderDashboard from "@/views/TeamLeaderDashboard";

export default function LeaderPage() {
  return (
    <RoleDashboardGate allowedRole="Team Leader">
      <TeamLeaderDashboard />
    </RoleDashboardGate>
  );
}

import { useRole } from "@/lib/role-context";
import AdminDashboard from "./AdminDashboard";
import EmployeeDashboard from "./EmployeeDashboard";
import TeamLeaderDashboard from "./TeamLeaderDashboard";

const Index = () => {
  const { role } = useRole();
  if (role === "Sales Executive") return <EmployeeDashboard />;
  if (role === "Team Leader") return <TeamLeaderDashboard />;
  return <AdminDashboard />;
};

export default Index;

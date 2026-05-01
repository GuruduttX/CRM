import { createContext, useContext, useState, ReactNode } from "react";

export type Role = "Admin / Owner" | "Team Leader" | "Sales Executive";

interface Ctx {
  role: Role;
  setRole: (r: Role) => void;
  // For Sales Executive view — which employee is "me"
  meId: string;
  setMeId: (id: string) => void;
}

const RoleContext = createContext<Ctx | null>(null);

export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>("Admin / Owner");
  const [meId, setMeId] = useState<string>("E01"); // Rahul Sharma by default
  return (
    <RoleContext.Provider value={{ role, setRole, meId, setMeId }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const ctx = useContext(RoleContext);
  if (!ctx) throw new Error("useRole must be used within RoleProvider");
  return ctx;
}

import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from "react";

export type Role = "Admin / Owner" | "Team Leader" | "Sales Executive";

export function getDashboardPath(role: Role) {
  if (role === "Sales Executive") return "/executive";
  if (role === "Team Leader") return "/leader";
  return "/master";
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  meId: string;
}

interface Ctx {
  user: AuthUser | null;
  users: AuthUser[];
  role: Role;
  meId: string;
  login: (email: string, password: string) => boolean;
  signup: (input: Pick<AuthUser, "name" | "email" | "password" | "role" | "meId">) => boolean;
  addUser: (input: Pick<AuthUser, "name" | "email" | "password" | "role">) => boolean;
  updateProfile: (email: string, password: string) => boolean;
  logout: () => void;
}

const SESSION_KEY = "emi-crm-session";
const USERS_KEY = "emi-crm-users";

export const demoUsers: AuthUser[] = [
  { id: "U-ADMIN", name: "Master Admin", email: "admin@demo.com", password: "admin123", role: "Admin / Owner", meId: "E00" },
  { id: "U-LEADER", name: "Vikram Singh", email: "leader@demo.com", password: "leader123", role: "Team Leader", meId: "E04" },
  { id: "U-RAHUL", name: "Rahul Sharma", email: "rahul@demo.com", password: "employee123", role: "Sales Executive", meId: "E01" },
  { id: "U-AMAN", name: "Aman Gupta", email: "aman@demo.com", password: "employee123", role: "Sales Executive", meId: "E02" },
  { id: "U-PRIYA", name: "Priya Mehta", email: "priya@demo.com", password: "employee123", role: "Sales Executive", meId: "E03" },
  { id: "U-NEHA", name: "Neha Kapoor", email: "neha@demo.com", password: "employee123", role: "Sales Executive", meId: "E05" },
  { id: "U-ARJUN", name: "Arjun Rao", email: "arjun@demo.com", password: "employee123", role: "Sales Executive", meId: "E06" },
];

const RoleContext = createContext<Ctx | null>(null);

export function RoleProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<AuthUser[]>(demoUsers);
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    const savedUsers = window.localStorage.getItem(USERS_KEY);
    const savedSession = window.localStorage.getItem(SESSION_KEY);

    const mergedUsers = savedUsers ? [...demoUsers, ...JSON.parse(savedUsers) as AuthUser[]] : demoUsers;
    setUsers(mergedUsers);

    if (savedSession) {
      const activeUser = mergedUsers.find((u) => u.id === savedSession) ?? null;
      setUser(activeUser);
    }
  }, []);

  const customUsers = useMemo(
    () => users.filter((u) => !demoUsers.some((demo) => demo.id === u.id)),
    [users],
  );

  const login = (email: string, password: string) => {
    const account = users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password,
    );

    if (!account) return false;
    setUser(account);
    window.localStorage.setItem(SESSION_KEY, account.id);
    return true;
  };

  const signup = (input: Pick<AuthUser, "name" | "email" | "password" | "role" | "meId">) => {
    const email = input.email.trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === email)) return false;

    const account: AuthUser = {
      ...input,
      email,
      id: `U-${Date.now()}`,
      name: input.name.trim(),
    };

    const nextCustomUsers = [...customUsers, account];
    const nextUsers = [...demoUsers, ...nextCustomUsers];
    setUsers(nextUsers);
    setUser(account);
    window.localStorage.setItem(USERS_KEY, JSON.stringify(nextCustomUsers));
    window.localStorage.setItem(SESSION_KEY, account.id);
    return true;
  };

  const addUser = (input: Pick<AuthUser, "name" | "email" | "password" | "role">) => {
    const email = input.email.trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === email)) return false;

    const newUser: AuthUser = {
      ...input,
      email,
      id: `U-${Date.now()}`,
      name: input.name.trim(),
      meId: `E-${Math.floor(Math.random() * 1000)}`, // Simulate a unique employee ID
    };

    const nextCustomUsers = [...customUsers, newUser];
    const nextUsers = [...demoUsers, ...nextCustomUsers];
    setUsers(nextUsers);
    window.localStorage.setItem(USERS_KEY, JSON.stringify(nextCustomUsers));
    return true;
  };

  const updateProfile = (email: string, password: string) => {
    if (!user) return false;
    
    const updatedUser = { ...user, email: email.trim().toLowerCase(), password };
    setUser(updatedUser);

    const nextUsers = users.map(u => u.id === user.id ? updatedUser : u);
    setUsers(nextUsers);

    // Save to custom users if it's not a demo user
    const nextCustomUsers = nextUsers.filter(u => !demoUsers.some(d => d.id === u.id));
    window.localStorage.setItem(USERS_KEY, JSON.stringify(nextCustomUsers));
    
    return true;
  };

  const logout = () => {
    setUser(null);
    window.localStorage.removeItem(SESSION_KEY);
  };

  const role = user?.role ?? "Admin / Owner";
  const meId = user?.meId ?? "E01";

  return (
    <RoleContext.Provider value={{ user, users, role, meId, login, signup, addUser, updateProfile, logout }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const ctx = useContext(RoleContext);
  if (!ctx) throw new Error("useRole must be used within RoleProvider");
  return ctx;
}

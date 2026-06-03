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
  signup: (input: Pick<AuthUser, "name" | "email" | "password" | "role" | "meId">) => Promise<boolean>;
  addUser: (input: Pick<AuthUser, "name" | "email" | "password" | "role">) => Promise<boolean>;
  updateProfile: (email: string, password: string) => boolean;
  logout: () => void;
}

const SESSION_KEY = "emi-crm-session";
const USERS_KEY = "emi-crm-users";

export const demoUsers: AuthUser[] = [
  { id: "E00", name: "Master Admin", email: "ma@experiencemyindia.com", password: "admin123", role: "Admin / Owner", meId: "E00" },
  { id: "E04", name: "Vikram Singh (Leader)", email: "vs@experiencemyindia.com", password: "employee123", role: "Team Leader", meId: "E04" },
  { id: "E01", name: "Rahul Sharma (Employee)", email: "rs@experiencemyindia.com", password: "employee123", role: "Sales Executive", meId: "E01" },
];

const RoleContext = createContext<Ctx | null>(null);

export function RoleProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<AuthUser[]>(demoUsers);
  const [user, setUser] = useState<AuthUser | null>(null);

  const fetchUsers = () => {
    fetch('/api/users')
      .then(res => res.json())
      .then(json => {
        if (json.success) {
          const dbUsers = json.data.map((u: any) => ({
            id: u.user_id,
            name: u.name,
            email: u.email,
            password: u.role === "Admin / Owner" ? "admin123" : "employee123",
            role: u.role,
            meId: u.user_id
          }));
          setUsers(dbUsers);

          const savedSession = window.localStorage.getItem(SESSION_KEY);
          if (savedSession && !user) {
            const activeUser = dbUsers.find((u: any) => u.id === savedSession) ?? null;
            setUser(activeUser);
          }
        }
      })
      .catch(e => console.error("Failed to fetch users from DB", e));
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const customUsers = useMemo(
    () => [], // Handled by backend now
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

  const signup = async (input: Pick<AuthUser, "name" | "email" | "password" | "role" | "meId">) => {
    const email = input.email.trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === email)) return false;

    const account: AuthUser = {
      ...input,
      email,
      id: `U-${Date.now()}`,
      name: input.name.trim(),
    };

    try {
      await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(account)
      });
      fetchUsers(); // Refresh from DB
      setUser(account);
      window.localStorage.setItem(SESSION_KEY, account.id);
      return true;
    } catch {
      return false;
    }
  };

  const addUser = async (input: Pick<AuthUser, "name" | "email" | "password" | "role">) => {
    const email = input.email.trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === email)) return false;

    const newUser = {
      ...input,
      email,
      name: input.name.trim(),
      meId: `E-${Math.floor(Math.random() * 1000)}`,
    };

    try {
      await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser)
      });
      fetchUsers(); // Refresh from DB
      return true;
    } catch {
      return false;
    }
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

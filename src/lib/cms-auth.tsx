import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";

export type CmsRole = "CMS Admin" | "CMS Operator";

export interface CmsUser {
  id: string;
  name: string;
  email: string;
  password: string;
  role: CmsRole;
}

interface CmsAuthCtx {
  user: CmsUser | null;
  users: CmsUser[];
  login: (email: string, password: string) => boolean;
  logout: () => void;
  addUser: (user: Omit<CmsUser, "id">) => boolean;
  updateUser: (id: string, user: Omit<CmsUser, "id">) => boolean;
  deleteUser: (id: string) => boolean;
}

const CMS_SESSION_KEY = "cms-session";
const CMS_USERS_KEY = "cms-users";

export const initialCmsUsers: CmsUser[] = [
  { id: "C-ADMIN", name: "CMS Admin", email: "cmsadmin@demo.com", password: "admin123", role: "CMS Admin" },
  { id: "C-OPERATOR", name: "Content Operator", email: "operator@demo.com", password: "operator123", role: "CMS Operator" },
];

const CmsAuthContext = createContext<CmsAuthCtx | null>(null);

export function CmsAuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [users, setUsers] = useState<CmsUser[]>(initialCmsUsers);
  const [user, setUser] = useState<CmsUser | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const savedUsers = window.localStorage.getItem(CMS_USERS_KEY);
    const savedSession = window.localStorage.getItem(CMS_SESSION_KEY);

    const parsedUsers = savedUsers ? JSON.parse(savedUsers) : [];
    
    // Merge initial users with custom saved users, avoiding duplicates by ID
    const mergedUsers = [...initialCmsUsers];
    for (const u of parsedUsers) {
      if (!mergedUsers.some(mu => mu.id === u.id)) {
        mergedUsers.push(u);
      }
    }
    
    setUsers(mergedUsers);

    if (savedSession) {
      const activeUser = mergedUsers.find((u) => u.id === savedSession) ?? null;
      setUser(activeUser);
    }
    
    setIsLoaded(true);
  }, []);

  // Protect routes
  useEffect(() => {
    if (!isLoaded) return;
    
    const isLoginPage = pathname === "/cms/login";
    const isCmsRoute = pathname?.startsWith("/cms");

    if (isCmsRoute) {
      if (!user && !isLoginPage) {
        router.push("/cms/login");
      } else if (user && isLoginPage) {
        router.push("/cms");
      }
    }
  }, [user, pathname, router, isLoaded]);

  const login = (email: string, password: string) => {
    const account = users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password,
    );

    if (!account) return false;
    setUser(account);
    window.localStorage.setItem(CMS_SESSION_KEY, account.id);
    return true;
  };

  const logout = () => {
    setUser(null);
    window.localStorage.removeItem(CMS_SESSION_KEY);
    router.push("/cms/login");
  };

  const persistUsers = (newUsers: CmsUser[]) => {
    setUsers(newUsers);
    // Only save users that aren't the hardcoded initials
    const customUsers = newUsers.filter(u => !initialCmsUsers.some(iu => iu.id === u.id));
    window.localStorage.setItem(CMS_USERS_KEY, JSON.stringify(customUsers));
  };

  const addUser = (userData: Omit<CmsUser, "id">) => {
    if (users.some(u => u.email.toLowerCase() === userData.email.toLowerCase())) return false;
    const newUser = { ...userData, id: `C-${Date.now()}` };
    persistUsers([...users, newUser]);
    return true;
  };

  const updateUser = (id: string, userData: Omit<CmsUser, "id">) => {
    const nextUsers = users.map(u => u.id === id ? { ...userData, id } : u);
    persistUsers(nextUsers);
    return true;
  };

  const deleteUser = (id: string) => {
    if (id === "C-ADMIN") return false; // Protect root admin
    const nextUsers = users.filter(u => u.id !== id);
    persistUsers(nextUsers);
    return true;
  };

  if (!isLoaded) return null; // Or a spinner

  return (
    <CmsAuthContext.Provider value={{ user, users, login, logout, addUser, updateUser, deleteUser }}>
      {children}
    </CmsAuthContext.Provider>
  );
}

export function useCmsAuth() {
  const ctx = useContext(CmsAuthContext);
  if (!ctx) throw new Error("useCmsAuth must be used within CmsAuthProvider");
  return ctx;
}

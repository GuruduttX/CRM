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
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  addUser: (user: Omit<CmsUser, "id">) => Promise<boolean>;
  updateUser: (id: string, user: Omit<CmsUser, "id">) => Promise<boolean>;
  deleteUser: (id: string) => Promise<boolean>;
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

    const loadUsers = async () => {
      try {
        const res = await fetch("/api/cms/users");
        const data = await res.json();
        if (data.success) {
          setUsers(data.data);
          
          if (savedSession) {
            const activeUser = data.data.find((u: CmsUser) => u.id === savedSession) ?? null;
            setUser(activeUser);
          }
        }
      } catch (err) {
        console.error("Failed to load CMS users", err);
      } finally {
        setIsLoaded(true);
      }
    };
    
    loadUsers();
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

  const login = async (email: string, password: string) => {
    try {
      const res = await fetch("/api/cms/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      
      if (data.success) {
        setUser(data.data);
        window.localStorage.setItem(CMS_SESSION_KEY, data.data.id);
        return true;
      }
      return false;
    } catch (err) {
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    window.localStorage.removeItem(CMS_SESSION_KEY);
    router.push("/cms/login");
  };

  const refreshUsers = async () => {
    const res = await fetch("/api/cms/users");
    const data = await res.json();
    if (data.success) setUsers(data.data);
  };

  const addUser = async (userData: Omit<CmsUser, "id">) => {
    try {
      const res = await fetch("/api/cms/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData)
      });
      const data = await res.json();
      if (data.success) {
        await refreshUsers();
        return true;
      }
      return false;
    } catch (err) {
      return false;
    }
  };

  const updateUser = async (id: string, userData: Omit<CmsUser, "id">) => {
    try {
      const res = await fetch(`/api/cms/users/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData)
      });
      const data = await res.json();
      if (data.success) {
        await refreshUsers();
        if (user?.id === id) setUser(data.data);
        return true;
      }
      return false;
    } catch (err) {
      return false;
    }
  };

  const deleteUser = async (id: string) => {
    if (id === "C-ADMIN") return false; // Protect root admin
    try {
      const res = await fetch(`/api/cms/users/${id}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (data.success) {
        await refreshUsers();
        return true;
      }
      return false;
    } catch (err) {
      return false;
    }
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

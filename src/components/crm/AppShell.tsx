import { ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { AuthPage } from "./AuthPage";
import { useRole } from "@/lib/role-context";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

interface Props {
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export function AppShell({ title, subtitle, children }: Props) {
  const { user } = useRole();
  const router = useRouter();

  useEffect(() => {
    if (!user) router.replace("/");
  }, [router, user]);

  if (!user) return <AuthPage />;

  return (
    <div className="h-screen flex w-full bg-background overflow-hidden">
      <Sidebar />
      <div className="flex-1 min-w-0 flex flex-col h-full">
        <Topbar title={title} subtitle={subtitle} />
        <main className="flex-1 overflow-y-auto px-6 py-6 animate-fade-in">
          <div className="max-w-[1600px] mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

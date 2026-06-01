"use client";

import { CmsSidebar } from "@/components/cms/CmsSidebar";
import { CmsAuthProvider, useCmsAuth } from "@/lib/cms-auth";
import { CmsDataProvider } from "@/lib/cms-data";
import { LogOut } from "lucide-react";
import { usePathname } from "next/navigation";

function CmsHeader() {
  const { user, logout } = useCmsAuth();
  if (!user) return null;

  return (
    <header className="h-16 shrink-0 border-b border-slate-200 bg-white flex items-center justify-between px-6 z-10 shadow-sm">
      <div className="flex items-center gap-4">
        <h1 className="text-lg font-semibold text-slate-800 tracking-tight">Enterprise Master Data Management</h1>
      </div>
      <div className="flex items-center gap-4">
        <div className="text-right">
          <div className="text-[13px] font-bold text-slate-800 leading-tight">{user.name}</div>
          <div className="text-[11px] font-medium text-blue-600 bg-blue-50 px-2 py-0.5 rounded inline-block mt-0.5">
            {user.role}
          </div>
        </div>
        <div className="h-8 w-px bg-slate-200 mx-1" />
        <button
          onClick={logout}
          className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
          title="Logout"
        >
          <LogOut className="h-5 w-5" />
        </button>
      </div>
    </header>
  );
}

function CmsLayoutInner({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLogin = pathname === "/cms/login";

  if (isLogin) {
    return <>{children}</>;
  }

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 font-sans antialiased overflow-hidden">
      <CmsSidebar />
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <CmsHeader />
        <div className="flex-1 overflow-auto bg-slate-50/50 p-6 custom-scrollbar relative">
          {children}
        </div>
      </main>
    </div>
  );
}

export default function CmsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CmsAuthProvider>
      <CmsDataProvider>
        <CmsLayoutInner>{children}</CmsLayoutInner>
      </CmsDataProvider>
    </CmsAuthProvider>
  );
}

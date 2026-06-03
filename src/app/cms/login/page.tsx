"use client";

import { useState } from "react";
import { Lock, Mail, ShieldAlert, Eye, EyeOff } from "lucide-react";
import { useCmsAuth, initialCmsUsers } from "@/lib/cms-auth";

export default function CmsLogin() {
  const { login } = useCmsAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const ok = await login(email, password);
    setLoading(false);
    if (!ok) {
      setError("Invalid CMS credentials or unauthorized access.");
    }
  };

  const chooseDemo = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError("");
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-[420px] bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden relative">
        <div className="p-8 sm:p-10">
          
          
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Enterprise CMS</h1>
            <p className="text-sm text-slate-500 mt-2">Sign in to manage your master data</p>
          </div>

          <form onSubmit={submit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full border border-slate-300 text-slate-900 rounded-lg pl-10 pr-3 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                  placeholder="name@company.com"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border border-slate-300 text-slate-900 rounded-lg pl-10 pr-10 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-100 rounded-lg text-red-600 text-sm font-medium">
                <ShieldAlert className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-70 text-white font-medium py-2.5 rounded-lg transition-colors mt-2"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
        </div>
        
        <div className="bg-slate-50 p-6 border-t border-slate-200">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4 text-center">Quick Access Accounts</div>
          <div className="space-y-2">
            {initialCmsUsers.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => chooseDemo(u.email, u.password)}
                className="w-full flex items-center justify-between p-3 rounded-lg bg-white border border-slate-200 hover:border-blue-300 hover:shadow-sm transition-all text-left group"
              >
                <div>
                  <div className="text-sm font-semibold text-slate-700 group-hover:text-blue-700 transition-colors">{u.name}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{u.email}</div>
                </div>
                <div className="text-[10px] uppercase font-bold tracking-wider text-blue-600 bg-blue-50 px-2 py-1 rounded-md">
                  {u.role}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

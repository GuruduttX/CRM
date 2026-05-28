"use client";

import { useState } from "react";
import { AppShell } from "@/components/crm/AppShell";
import { useRole } from "@/lib/role-context";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/crm/Avatar";
import { toast } from "sonner";
import { User, Mail, Lock, ShieldCheck, Save } from "lucide-react";

const Profile = () => {
  const { user, updateProfile } = useRole();
  const [email, setEmail] = useState(user?.email || "");
  const [password, setPassword] = useState(user?.password || "");
  const [isSaving, setIsSaving] = useState(false);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    
    // Simulate API delay
    await new Promise(r => setTimeout(r, 800));
    
    const success = updateProfile(email, password);
    if (success) {
      toast.success("Profile updated successfully");
    } else {
      toast.error("Failed to update profile");
    }
    setIsSaving(false);
  };

  const initials = user?.name.split(" ").map(n => n[0]).join("").toUpperCase() || "??";

  return (
    <AppShell title="My Profile" subtitle="Manage your account settings and credentials.">
      <div className="max-w-2xl mx-auto">
        <div className="card-surface overflow-hidden">
          <div className="h-24 bg-gradient-to-r from-accent/10 to-primary/10 border-b border-border" />
          <div className="px-8 pb-8">
            <div className="relative -mt-10 mb-6">
              <Avatar initials={initials} tone="accent" className="h-20 w-20 text-[24px] border-4 border-white shadow-xl" />
              <div className="absolute bottom-0 right-0 h-6 w-6 rounded-full bg-success border-2 border-white shadow-sm" />
            </div>

            <div className="mb-8">
              <h2 className="text-2xl font-bold text-slate-900">{user?.name}</h2>
              <div className="flex items-center gap-2 text-muted-foreground mt-1">
                <ShieldCheck className="h-4 w-4 text-accent" />
                <span className="text-[13px] font-bold uppercase tracking-widest">{user?.role}</span>
              </div>
            </div>

            <form onSubmit={handleUpdate} className="space-y-6">
              <div className="grid gap-5">
                <div className="grid gap-2">
                  <Label htmlFor="prof-name" className="text-[12px] font-bold uppercase tracking-tight text-slate-500">Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                      id="prof-name" 
                      value={user?.name} 
                      disabled 
                      className="pl-10 bg-slate-50 text-muted-foreground cursor-not-allowed" 
                    />
                  </div>
                  <p className="text-[10px] text-muted-foreground italic">* Name changes require admin approval</p>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="prof-email" className="text-[12px] font-bold uppercase tracking-tight text-slate-500">Email Address</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                      id="prof-email" 
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10 focus:ring-2 focus:ring-accent/20 transition-all" 
                    />
                  </div>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="prof-pass" className="text-[12px] font-bold uppercase tracking-tight text-slate-500">Account Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                      id="prof-pass" 
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-10 focus:ring-2 focus:ring-accent/20 transition-all" 
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-border mt-8 flex justify-end">
                <Button 
                  type="submit" 
                  disabled={isSaving}
                  className="gap-2 px-8 font-bold shadow-lg shadow-primary/20"
                >
                  {isSaving ? "Saving..." : <><Save className="h-4 w-4" /> Save Profile</>}
                </Button>
              </div>
            </form>
          </div>
        </div>

        <div className="mt-6 card-surface p-4 bg-amber-50 border-amber-200">
          <div className="flex gap-3">
            <ShieldCheck className="h-5 w-5 text-amber-600 shrink-0" />
            <div>
              <h4 className="text-[13px] font-bold text-amber-900">Security Note</h4>
              <p className="text-[12px] text-amber-700 leading-relaxed mt-0.5">
                Ensure your password is at least 8 characters long and contains a mix of letters and numbers. 
                Your session will remain active across your devices.
              </p>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
};

export default Profile;

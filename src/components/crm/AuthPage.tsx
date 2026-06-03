import { FormEvent, useState } from "react";
import { Lock, Mail, User, UserPlus, LogIn, ChevronsUpDown, Eye, EyeOff } from "lucide-react";
import { demoUsers, getDashboardPath, Role, useRole } from "@/lib/role-context";
import { useRouter } from "next/navigation";

const roles: Role[] = ["Admin / Owner", "Team Leader", "Sales Executive"];

export function AuthPage() {
  const router = useRouter();
  const { login, signup, users } = useRole();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("admin@demo.com");
  const [password, setPassword] = useState("admin123");
  const [role, setRole] = useState<Role>("Admin / Owner");
  const [meId, setMeId] = useState("E01");
  const [showPassword, setShowPassword] = useState(false);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const account = users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password,
    );

    const ok = mode === "login"
      ? login(email, password)
      : signup({
          name: name || role,
          email,
          password,
          role,
          meId: role === "Team Leader" ? "E04" : meId,
        });

    if (!ok) {
      setError(mode === "login" ? "Invalid email or password." : "An account with this email already exists.");
      return;
    }

    router.push(getDashboardPath(mode === "login" ? account?.role ?? "Admin / Owner" : role));
  };

  const chooseDemo = (demoEmail: string, demoPassword: string) => {
    setMode("login");
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError("");

    const ok = login(demoEmail, demoPassword);
    if (!ok) {
      setError("Invalid demo credentials.");
      return;
    }

    const account = users.find(
      (u) => u.email.toLowerCase() === demoEmail.trim().toLowerCase() && u.password === demoPassword,
    );
    router.push(getDashboardPath(account?.role ?? "Admin / Owner"));
  };

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
        <section className="hidden lg:flex flex-col justify-between bg-sidebar px-10 py-9 text-sidebar-foreground">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-md bg-sidebar-primary flex items-center justify-center text-sidebar-primary-foreground font-bold">
                E
              </div>
              <div>
                <div className="text-[14px] font-semibold text-white">Experience My India</div>
                <div className="text-[10.5px] uppercase tracking-wider text-sidebar-foreground/60">Centralized CRM</div>
              </div>
            </div>
            <div className="mt-20 max-w-xl">
              <h1 className="text-[36px] leading-tight font-semibold tracking-tight text-white">
                Sign in to your sales workspace
              </h1>
              <p className="mt-4 text-[14px] leading-6 text-sidebar-foreground/75">
                Demo login routes each account to the right dashboard: master admin, team leader, or employee.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              ["Admin", "Master view"],
              ["Leader", "Team controls"],
              ["Employee", "My leads"],
            ].map(([title, text]) => (
              <div key={title} className="rounded-md border border-sidebar-border bg-sidebar-accent/45 p-3">
                <div className="text-[12px] font-medium text-white">{title}</div>
                <div className="mt-1 text-[11px] text-sidebar-foreground/65">{text}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="flex items-center justify-center px-5 py-10">
          <div className="w-full max-w-md">
            <div className="mb-6 lg:hidden">
              <div className="text-[18px] font-semibold">Experience My India</div>
              <div className="text-[12px] text-muted-foreground">Centralized CRM</div>
            </div>

            <div className="card-surface p-5">
              <div className="mb-5 flex rounded-md border border-border/80 bg-muted/40 p-1">
                <button
                  type="button"
                  onClick={() => setMode("login")}
                  className={`flex-1 rounded px-3 py-2 text-[13px] font-medium ${mode === "login" ? "bg-card shadow-xs" : "text-muted-foreground"}`}
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => setMode("signup")}
                  className={`flex-1 rounded px-3 py-2 text-[13px] font-medium ${mode === "signup" ? "bg-card shadow-xs" : "text-muted-foreground"}`}
                >
                  Sign up
                </button>
              </div>

              <form onSubmit={submit} className="space-y-3.5">
                {mode === "signup" && (
                  <Field icon={<User className="h-4 w-4" />}>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      placeholder="Full name"
                      className="h-10 w-full bg-transparent text-[13px] outline-none"
                    />
                  </Field>
                )}

                <Field icon={<Mail className="h-4 w-4" />}>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="Email"
                    className="h-10 w-full bg-transparent text-[13px] outline-none"
                  />
                </Field>

                <Field icon={<Lock className="h-4 w-4" />}>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    placeholder="Password"
                    className="flex-1 h-10 w-full bg-transparent text-[13px] outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-muted-foreground hover:text-foreground outline-none pr-1"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </Field>

                {mode === "signup" && (
                  <>
                    <SelectField value={role} onChange={(value) => setRole(value as Role)}>
                      {roles.map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </SelectField>

                    {role === "Sales Executive" && (
                      <SelectField value={meId} onChange={setMeId}>
                        {users
                          .filter((e) => e.role === "Sales Executive")
                          .map((e) => (
                            <option key={e.meId} value={e.meId}>{e.name}</option>
                          ))}
                      </SelectField>
                    )}
                  </>
                )}

                {error && <div className="rounded-md bg-destructive/10 px-3 py-2 text-[12px] text-destructive">{error}</div>}

                <button className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md bg-primary text-[13px] font-medium text-primary-foreground hover:opacity-90 transition">
                  {mode === "login" ? <LogIn className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
                  {mode === "login" ? "Login" : "Create account"}
                </button>
              </form>
            </div>

            <div className="mt-4 card-surface overflow-hidden">
              <div className="border-b border-border/70 px-4 py-3 text-[12px] font-semibold">Demo credentials</div>
              <div className="divide-y divide-border/60">
                {demoUsers.slice(0, 5).map((u) => (
                  <button
                    type="button"
                    key={u.id}
                    onClick={() => chooseDemo(u.email, u.password)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-muted/40"
                  >
                    <span>
                      <span className="block text-[12.5px] font-medium">{u.name}</span>
                      <span className="block text-[11px] text-muted-foreground">{u.email} / {u.password}</span>
                    </span>
                    <span className="shrink-0 text-[11px] text-muted-foreground">{u.role}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function Field({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <label className="flex h-10 items-center gap-2.5 rounded-md border border-input bg-card px-3 text-muted-foreground focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20">
      {icon}
      {children}
    </label>
  );
}

function SelectField({ value, onChange, children }: { value: string; onChange: (value: string) => void; children: React.ReactNode }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-full appearance-none rounded-md border border-input bg-card px-3 pr-8 text-[13px] outline-none focus:border-ring focus:ring-2 focus:ring-ring/20"
      >
        {children}
      </select>
      <ChevronsUpDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
    </div>
  );
}

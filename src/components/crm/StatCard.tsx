import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface Props {
  label: string;
  value: string | number;
  delta?: string;
  tone?: "default" | "danger" | "success" | "warning" | "info";
  hint?: string;
  icon?: ReactNode;
}

export function StatCard({ label, value, delta, tone = "default", hint, icon }: Props) {
  return (
    <div className="card-surface p-4">
      <div className="flex items-start justify-between">
        <div className="text-[11.5px] uppercase tracking-wider text-muted-foreground">{label}</div>
        {icon}
      </div>
      <div className="mt-2 flex items-baseline gap-2">
        <div className="text-[26px] font-semibold tracking-tight num">{value}</div>
        {delta && (
          <span
            className={cn(
              "text-[11.5px] num font-medium",
              tone === "danger" && "text-destructive",
              tone === "success" && "text-success",
              tone === "warning" && "text-warning",
              tone === "info" && "text-info",
              tone === "default" && "text-muted-foreground"
            )}
          >
            {delta}
          </span>
        )}
      </div>
      {hint && <div className="mt-1 text-[11.5px] text-muted-foreground">{hint}</div>}
    </div>
  );
}

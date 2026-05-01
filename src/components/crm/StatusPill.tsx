import { LeadStatus, STATUS_TOKEN } from "@/lib/crm-data";
import { cn } from "@/lib/utils";

interface Props {
  status: LeadStatus;
  className?: string;
}

export function StatusPill({ status, className }: Props) {
  const token = STATUS_TOKEN[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium tracking-tight",
        "border bg-background",
        className
      )}
      style={{
        color: `hsl(var(--${token}))`,
        borderColor: `hsl(var(--${token}) / 0.25)`,
        backgroundColor: `hsl(var(--${token}) / 0.08)`,
      }}
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: `hsl(var(--${token}))` }}
      />
      {status}
    </span>
  );
}

import { cn } from "@/lib/utils";

interface Props {
  minutesLeft: number; // negative = overdue
  className?: string;
}

/** SLA / countdown indicator for the 10-minute, 30-min, follow-up timers. */
export function SlaTimer({ minutesLeft, className }: Props) {
  const overdue = minutesLeft < 0;
  const warning = !overdue && minutesLeft <= 5;

  const formatTime = (mins: number) => {
    const absMins = Math.abs(mins);
    if (absMins < 60) return `${absMins}m`;
    const h = Math.floor(absMins / 60);
    const m = absMins % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  };

  const label = overdue
    ? `Overdue ${formatTime(minutesLeft)}`
    : minutesLeft >= 60
    ? `${Math.floor(minutesLeft / 60)}h ${minutesLeft % 60}m left`
    : `${minutesLeft}m left`;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 text-[11px] font-medium num",
        overdue && "bg-destructive/10 text-destructive",
        warning && "bg-warning-soft text-warning",
        !overdue && !warning && "bg-muted text-muted-foreground",
        className
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          overdue ? "bg-destructive animate-pulse-dot" : warning ? "bg-warning animate-pulse-dot" : "bg-muted-foreground/60"
        )}
      />
      {label}
    </span>
  );
}

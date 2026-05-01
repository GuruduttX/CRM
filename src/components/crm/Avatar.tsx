import { cn } from "@/lib/utils";

interface Props {
  initials: string;
  className?: string;
  tone?: "default" | "accent";
}

export function Avatar({ initials, className, tone = "default" }: Props) {
  return (
    <div
      className={cn(
        "inline-flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-semibold",
        tone === "accent"
          ? "bg-accent/15 text-accent"
          : "bg-secondary text-secondary-foreground",
        className
      )}
    >
      {initials}
    </div>
  );
}

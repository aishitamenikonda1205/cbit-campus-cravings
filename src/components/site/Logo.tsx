import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("size-9", className)} aria-hidden="true">
      <rect width="64" height="64" rx="16" className="fill-primary" />
      <circle
        cx="32"
        cy="32"
        r="15"
        fill="none"
        strokeWidth="5"
        strokeDasharray="20 11.4"
        strokeLinecap="round"
        transform="rotate(-80 32 32)"
        className="stroke-foreground"
      />
      <circle cx="32" cy="32" r="5.5" className="fill-background" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="font-display text-xl font-extrabold tracking-tight">
        Campus<span className="text-primary-deep">Circle</span>
      </span>
    </span>
  );
}

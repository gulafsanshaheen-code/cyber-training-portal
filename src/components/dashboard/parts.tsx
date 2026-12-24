import { Activity, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function DashboardHeader({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="mb-7 border-b border-border pb-5"><p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">{eyebrow}</p><h1 className="mt-2 font-display text-2xl font-semibold tracking-tight text-foreground md:text-[30px]">{title}</h1><p className="mt-1.5 max-w-3xl text-sm leading-6 text-muted-foreground">{subtitle}</p></div>
  );
}

export function StatGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">{children}</div>;
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  highlight = false,
}: {
  label: string;
  value: string;
  hint: string;
  icon?: LucideIcon;
  highlight?: boolean;
}) {
  const Icon = icon ?? Activity;
  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-card p-4 shadow-sm md:p-5",
        highlight && "border-primary/35",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="min-w-0 text-xs font-medium text-muted-foreground md:text-sm">{label}</p>
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-3 font-display text-2xl font-semibold tracking-tight md:text-3xl">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

export function Panel({
  title,
  description,
  className,
  children,
}: {
  title: string;
  description?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn("min-w-0 rounded-xl border border-border bg-card p-4 shadow-sm md:p-5", className)}>
      <h2 className="font-display text-base font-semibold">{title}</h2>
      {description ? <p className="mt-0.5 text-xs text-muted-foreground">{description}</p> : null}
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** A list row: text on the left that truncates, a fixed-size value on the right. */
export function Row({
  title,
  subtitle,
  leading,
  children,
}: {
  title: string;
  subtitle?: string;
  leading?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <li className="flex items-center gap-3 py-2.5">
      {leading}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{title}</p>
        {subtitle ? <p className="truncate text-xs text-muted-foreground">{subtitle}</p> : null}
      </div>
      {children ? <div className="shrink-0 text-right">{children}</div> : null}
    </li>
  );
}

export function RowList({ children }: { children: ReactNode }) {
  return <ul className="divide-y divide-border">{children}</ul>;
}

export function Pill({
  tone = "muted",
  children,
}: {
  tone?: "primary" | "muted" | "danger";
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium",
        tone === "primary" && "bg-primary/15 text-primary",
        tone === "muted" && "bg-muted text-muted-foreground",
        tone === "danger" && "bg-destructive/15 text-destructive",
      )}
    >
      {children}
    </span>
  );
}

export function Initials({ children }: { children: string }) {
  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-[11px] font-semibold text-secondary-foreground">
      {children}
    </span>
  );
}

export const chartClass = "aspect-auto h-60 w-full";

import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function PageHeader({
  title, description, actions, eyebrow, className,
}: { title: string; description?: string; actions?: ReactNode; eyebrow?: string; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-2 border-b border-border pb-6", className)}>
      <div className="flex items-start justify-between gap-4">
        <div>
          {eyebrow && <div className="text-xs uppercase tracking-wider text-muted-foreground font-medium mb-1">{eyebrow}</div>}
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
          {description && <p className="mt-1 text-sm text-muted-foreground max-w-2xl">{description}</p>}
        </div>
        {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
      </div>
    </div>
  );
}

export function MetricCard({
  label, value, hint, trend, icon,
}: { label: string; value: ReactNode; hint?: string; trend?: { value: string; positive?: boolean }; icon?: ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-5 shadow-card">
      <div className="flex items-center justify-between">
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{label}</div>
        {icon && <div className="text-muted-foreground">{icon}</div>}
      </div>
      <div className="mt-2 flex items-baseline gap-2">
        <div className="text-2xl font-semibold text-foreground tabular-nums">{value}</div>
        {trend && (
          <span className={cn("text-xs font-medium", trend.positive ? "text-emerald-600" : "text-rose-600")}>{trend.value}</span>
        )}
      </div>
      {hint && <div className="mt-1 text-xs text-muted-foreground">{hint}</div>}
    </div>
  );
}

export function EmptyState({ title, description, action, icon }: { title: string; description?: string; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-4 border border-dashed border-border rounded-xl bg-surface-muted/50">
      {icon && <div className="text-muted-foreground mb-3">{icon}</div>}
      <h3 className="font-medium text-foreground">{title}</h3>
      {description && <p className="mt-1 text-sm text-muted-foreground max-w-md">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function SectionCard({ title, description, actions, children, className }: { title?: string; description?: string; actions?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-xl border border-border bg-surface shadow-card", className)}>
      {(title || actions) && (
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-border">
          <div>
            {title && <h3 className="font-medium text-foreground">{title}</h3>}
            {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className="p-5">{children}</div>
    </div>
  );
}

export function Avatar({ name, size = 32 }: { name: string; size?: number }) {
  const initials = name.split(" ").map(s => s[0]).slice(0, 2).join("").toUpperCase();
  const hue = [...name].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
  return (
    <div
      className="inline-flex items-center justify-center rounded-full font-medium text-[11px] shrink-0"
      style={{ width: size, height: size, background: `oklch(0.93 0.04 ${hue})`, color: `oklch(0.35 0.1 ${hue})` }}
    >
      {initials}
    </div>
  );
}

export function Timeline({ items }: { items: { id: string; timestamp: string; title: string; description?: string; actor?: string }[] }) {
  return (
    <ol className="relative ml-3 border-l border-border space-y-5">
      {items.map(item => (
        <li key={item.id} className="ml-5">
          <div className="absolute -left-[5px] mt-1.5 h-2.5 w-2.5 rounded-full bg-primary ring-4 ring-surface" />
          <div className="text-xs text-muted-foreground">
            {new Date(item.timestamp).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
            {item.actor && <span className="ml-2">· {item.actor}</span>}
          </div>
          <div className="text-sm font-medium text-foreground mt-0.5">{item.title}</div>
          {item.description && <div className="text-sm text-muted-foreground mt-0.5">{item.description}</div>}
        </li>
      ))}
    </ol>
  );
}

export function PermissionWarning({ message }: { message: string }) {
  return (
    <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 flex gap-2">
      <span aria-hidden>🔒</span>
      <span>{message}</span>
    </div>
  );
}

export function AlertBanner({ tone = "info", children }: { tone?: "info" | "warning" | "danger" | "success"; children: ReactNode }) {
  const map = {
    info: "border-sky-200 bg-sky-50 text-sky-900",
    warning: "border-amber-200 bg-amber-50 text-amber-900",
    danger: "border-rose-200 bg-rose-50 text-rose-900",
    success: "border-emerald-200 bg-emerald-50 text-emerald-900",
  } as const;
  return <div className={cn("rounded-lg border px-4 py-3 text-sm", map[tone])}>{children}</div>;
}

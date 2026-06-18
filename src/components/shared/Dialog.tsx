import { useEffect, useState, type ReactNode } from "react";
import { X } from "lucide-react";

export function Dialog({ open, onClose, title, description, children, footer, size = "md" }: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg";
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  const widths = { sm: "max-w-md", md: "max-w-xl", lg: "max-w-3xl" };
  return (
    <div className="fixed inset-0 z-50 bg-foreground/30 backdrop-blur-sm flex items-start justify-center p-4 overflow-y-auto" onClick={onClose}>
      <div className={`mt-12 w-full ${widths[size]} bg-surface border border-border rounded-xl shadow-elevated`} onClick={e => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-border">
          <div>
            <h2 className="text-base font-semibold text-foreground">{title}</h2>
            {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
          </div>
          <button onClick={onClose} className="h-8 w-8 inline-flex items-center justify-center rounded-md hover:bg-accent" aria-label="Close">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
        {footer && <div className="px-6 py-3 border-t border-border bg-surface-muted/30 rounded-b-xl flex items-center justify-end gap-2">{footer}</div>}
      </div>
    </div>
  );
}

const inputBase = "w-full px-3 py-1.5 text-sm rounded-md border border-border bg-surface focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary";

export function Field({ label, hint, children, required }: { label: string; hint?: string; children: ReactNode; required?: boolean }) {
  return (
    <label className="block">
      <span className="block text-xs font-medium text-foreground mb-1">
        {label}{required && <span className="text-destructive ml-0.5">*</span>}
      </span>
      {children}
      {hint && <span className="block text-[11px] text-muted-foreground mt-1">{hint}</span>}
    </label>
  );
}

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${inputBase} ${props.className ?? ""}`} />;
}

export function NumberInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input type="number" {...props} className={`${inputBase} tabular-nums ${props.className ?? ""}`} />;
}

export function Select({ children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`${inputBase} ${props.className ?? ""}`}>{children}</select>;
}

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`${inputBase} min-h-[80px] ${props.className ?? ""}`} />;
}

export function PrimaryButton({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button {...props} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50 ${props.className ?? ""}`}>
      {children}
    </button>
  );
}

export function GhostButton({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button {...props} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border border-border bg-surface hover:bg-accent ${props.className ?? ""}`}>
      {children}
    </button>
  );
}

// Toast notifications
type Toast = { id: string; message: string; tone?: "default" | "success" | "warning" | "danger" };
const toastListeners = new Set<(t: Toast) => void>();
export function toast(message: string, tone: Toast["tone"] = "success") {
  const t: Toast = { id: Math.random().toString(36).slice(2), message, tone };
  toastListeners.forEach(l => l(t));
}

export function Toaster() {
  const [items, setItems] = useState<Toast[]>([]);
  useEffect(() => {
    const cb = (t: Toast) => {
      setItems(prev => [...prev, t]);
      setTimeout(() => setItems(prev => prev.filter(x => x.id !== t.id)), 3500);
    };
    toastListeners.add(cb);
    return () => { toastListeners.delete(cb); };
  }, []);
  return (
    <div className="fixed z-[60] bottom-4 right-4 space-y-2 max-w-sm">
      {items.map(t => (
        <div key={t.id} className={`px-4 py-2.5 rounded-md text-sm shadow-elevated border ${
          t.tone === "danger" ? "bg-destructive text-destructive-foreground border-destructive" :
          t.tone === "warning" ? "bg-amber-50 text-amber-900 border-amber-200" :
          t.tone === "success" ? "bg-surface border-border text-foreground" :
          "bg-surface border-border text-foreground"
        }`}>
          {t.message}
        </div>
      ))}
    </div>
  );
}

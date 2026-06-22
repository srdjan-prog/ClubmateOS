import type { ReactNode } from "react";

// Centered full-screen card used by the public auth pages (login, setup, invite
// completion, password reset). Deliberately renders no AppShell chrome.
export function AuthLayout({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2 justify-center mb-6">
          <div className="h-8 w-8 rounded-md bg-primary text-primary-foreground flex items-center justify-center font-semibold text-xs">
            CO
          </div>
          <div className="text-base font-semibold tracking-tight text-foreground">FC Bayern OS</div>
        </div>

        <div className="bg-surface border border-border rounded-xl shadow-elevated p-6">
          <h1 className="text-lg font-semibold text-foreground">{title}</h1>
          {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
          <div className="mt-5 space-y-4">{children}</div>
        </div>

        {footer && <div className="mt-4 text-center text-xs text-muted-foreground">{footer}</div>}
      </div>
    </div>
  );
}

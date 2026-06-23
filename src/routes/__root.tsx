import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  useNavigate,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { Toaster } from "@/components/shared/Dialog";
import { RoleProvider } from "@/lib/role-context";
import { ThemeProvider } from "@/lib/theme-context";
import { AuthProvider, useAuth } from "@/lib/auth-context";
import { BriefingProvider } from "@/lib/briefing-context";
import { getAuthBootstrap } from "@/lib/auth.functions";

import appCss from "../styles.css?url";

// Public routes render without the AppShell chrome and don't require a session.
const PUBLIC_PATHS = ["/login", "/register", "/forgot-password", "/reset-password", "/setup"];

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "FC Bayern OS — Sports Club Operating System" },
      { name: "description", content: "FC Bayern OS helps sports clubs run daily operations: squads, players, fixtures, training, transfers, scouting, medical, contracts, finance, documents, and compliance." },
      { property: "og:title", content: "FC Bayern OS" },
      { property: "og:description", content: "The operating system for modern sports clubs." },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  // suppressHydrationWarning on <html>/<body> only: browser extensions commonly
  // inject attributes here (e.g. `inmaintabuse`) before React hydrates, which
  // otherwise trips a hydration-mismatch warning. This suppresses attribute/text
  // diffs on these two elements only — real mismatches in children still surface.
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body suppressHydrationWarning>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <RoleProvider>
          <BriefingProvider>
            <AuthProvider>
              <Toaster />
              <AuthGate />
            </AuthProvider>
          </BriefingProvider>
        </RoleProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

// Gates the app: public auth pages render bare; everything else requires a
// session. Sessions live in localStorage (client-only), so the decision is made
// after hydration. Unauthenticated visitors are sent to /setup (first run) or
// /login.
function AuthGate() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isPublic = PUBLIC_PATHS.includes(pathname);
  const { session, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isPublic || loading || session) return;
    let alive = true;
    getAuthBootstrap().then((res) => {
      if (alive) navigate({ to: res.needsSetup ? "/setup" : "/login" });
    });
    return () => {
      alive = false;
    };
  }, [isPublic, loading, session, navigate]);

  if (isPublic) return <Outlet />;

  if (loading || !session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="h-6 w-6 rounded-full border-2 border-border border-t-primary animate-spin" />
      </div>
    );
  }

  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}

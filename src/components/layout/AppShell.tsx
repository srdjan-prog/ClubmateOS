import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  LayoutDashboard, Building2, Users, UserCircle, UserCog, Calendar, Trophy,
  Dumbbell, BarChart3, HeartPulse, Search, ArrowLeftRight, FileSignature,
  GraduationCap, Settings2, Wallet, FolderLock, ShieldCheck, FileBarChart, Settings,
  Bell, Plus, Command, NotebookPen, Handshake, Workflow, Inbox, Crown, Database,
  ChevronDown, Sun, Moon, ClipboardList, BookOpen, Coins, Newspaper, Cake, Heart,
  Shirt, TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/shared/Primitives";
import { Toaster, Dialog, Field, TextInput, PrimaryButton, GhostButton, toast } from "@/components/shared/Dialog";
import { useStore } from "@/lib/store";
import { useEmployees, POSITIONS, type Position } from "@/lib/employees-context";
import { useTheme } from "@/lib/theme-context";

type NavItem = { to: string; label: string; icon: React.ComponentType<{ className?: string }> };
type NavGroup = { section: string; icon: React.ComponentType<{ className?: string }>; items: NavItem[] };

const navSections: NavGroup[] = [
  { section: "Overview", icon: LayoutDashboard, items: [
    { to: "/", label: "Dashboard", icon: LayoutDashboard },
    { to: "/executive", label: "Executive cockpit", icon: Crown },
    { to: "/club", label: "Club", icon: Building2 },
    { to: "/calendar", label: "Calendar", icon: Calendar },
  ]},
  { section: "Cockpit", icon: BarChart3, items: [
    { to: "/cockpit", label: "Cockpit Overview", icon: LayoutDashboard },
    { to: "/cockpit/financial-health", label: "Finanzielle Gesundheit", icon: Wallet },
    { to: "/cockpit/transfer-efficiency", label: "Transfer-Effizienz", icon: ArrowLeftRight },
    { to: "/cockpit/sporting-performance", label: "Sportliche Performance", icon: Trophy },
    { to: "/cockpit/squad-quality", label: "Kaderqualität & Tiefe", icon: Users },
    { to: "/cockpit/talent-development", label: "Talentförderung", icon: GraduationCap },
    { to: "/cockpit/commercial-strength", label: "Kommerzielle Stärke", icon: TrendingUp },
    { to: "/cockpit/fanbase-brand", label: "Fanbase & Brand", icon: Heart },
    { to: "/cockpit/medical-performance", label: "Medical & Performance", icon: HeartPulse },
    { to: "/cockpit/infrastructure", label: "Infrastruktur", icon: Building2 },
    { to: "/cockpit/digital-innovation", label: "Digital & Innovation", icon: Workflow },
    { to: "/cockpit/infrastructure-facilities", label: "Infrastruktur+ (Campus)", icon: Building2 },
    { to: "/cockpit/internationalization", label: "Internationalisierung", icon: Database },
    { to: "/cockpit/governance-compliance", label: "Governance & Compliance", icon: ShieldCheck },
    { to: "/cockpit/media-rights", label: "TV- & Medienrechte", icon: Newspaper },
    { to: "/cockpit/people-culture", label: "People & Kultur", icon: Users },
    { to: "/cockpit/sustainability-esg", label: "Nachhaltigkeit & ESG", icon: Heart },
    { to: "/cockpit/fan-experience-nps", label: "Fan Experience & NPS", icon: Heart },
    { to: "/cockpit/risk-resilience", label: "Risiko & Resilienz", icon: ShieldCheck },
    { to: "/cockpit/womens-youth", label: "Frauen & Nachwuchs", icon: GraduationCap },
  ]},
  { section: "Sporting", icon: Trophy, items: [
    { to: "/teams", label: "Teams", icon: Users },
    { to: "/players", label: "Players", icon: UserCircle },
    { to: "/staff", label: "Staff", icon: UserCog },
    { to: "/matches", label: "Matches", icon: Trophy },
    { to: "/fixtures-board", label: "Fixtures board", icon: Calendar },
    { to: "/training", label: "Training", icon: Dumbbell },
    { to: "/training-squad", label: "Training squad", icon: Users },
    { to: "/player-week", label: "Player week", icon: Calendar },
    { to: "/fitness", label: "Fitness", icon: Heart },
    { to: "/exercises", label: "Exercise library", icon: ClipboardList },
    { to: "/performance", label: "Performance", icon: BarChart3 },
    { to: "/measurements", label: "Measurements", icon: BarChart3 },
    { to: "/scouting", label: "Scouting", icon: Search },
    { to: "/transfers", label: "Transfers", icon: ArrowLeftRight },
    { to: "/transfer-simulator", label: "Transfer Simulator", icon: ArrowLeftRight },
    { to: "/academy", label: "Academy", icon: GraduationCap },
  ]},
  { section: "Engagement", icon: Newspaper, items: [
    { to: "/news", label: "News", icon: Newspaper },
    { to: "/social-media", label: "Social Media der Profis", icon: Newspaper },
    { to: "/learning", label: "Learning platform", icon: GraduationCap },
  ]},
  { section: "Medical", icon: HeartPulse, items: [
    { to: "/medical", label: "Medical center", icon: HeartPulse },
    { to: "/medical-board", label: "Medical board", icon: ClipboardList },
    { to: "/injury-intake", label: "Injury intake", icon: Plus },
    { to: "/player-dossier", label: "Player dossier", icon: ClipboardList },
    { to: "/closing-report", label: "Closing meeting", icon: FileSignature },
  ]},
  { section: "Knowledge", icon: BookOpen, items: [
    { to: "/library", label: "Knowledge library", icon: BookOpen },
    { to: "/knowledge", label: "Meetings & decisions", icon: NotebookPen },
  ]},
  { section: "Club Data Core", icon: Database, items: [
    { to: "/stakeholders", label: "Stakeholders", icon: Handshake },
    { to: "/processes", label: "Processes", icon: Workflow },
    { to: "/requests", label: "Requests", icon: Inbox },
    { to: "/data-core", label: "Data core", icon: Database },
  ]},
  { section: "Operations", icon: Settings2, items: [
    { to: "/finance", label: "Finance", icon: Wallet },
    { to: "/contracts/players", label: "Player Contracts", icon: FileSignature },
    { to: "/contracts/jlp-planner", label: "JLP Planner", icon: TrendingUp },
    { to: "/player-finance", label: "Player P&L", icon: Coins },
    { to: "/documents", label: "Documents", icon: FolderLock },
    { to: "/compliance", label: "Compliance", icon: ShieldCheck },
    { to: "/reports", label: "Reports", icon: FileBarChart },
    { to: "/settings", label: "Settings", icon: Settings },
  ]},
  { section: "Administration", icon: ShieldCheck, items: [
    { to: "/contracts/staff", label: "Staff Contracts", icon: FileSignature },
    { to: "/operations", label: "Facility Operations", icon: Settings2 },
    { to: "/team-management", label: "Team Management", icon: Users },
    { to: "/kit-manager", label: "Kit Manager", icon: Shirt },
  ]},
];

function NavDropdown({ group, pathname }: { group: NavGroup; pathname: string }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const Icon = group.icon;
  const hasActive = group.items.some(i => i.to === "/" ? pathname === "/" : pathname.startsWith(i.to));

  useEffect(() => {
    if (!open) return;
    function update() {
      const r = btnRef.current?.getBoundingClientRect();
      if (r) setPos({ left: r.left, top: r.bottom + 4 });
    }
    update();
    function onDoc(e: MouseEvent) {
      if (
        !btnRef.current?.contains(e.target as Node) &&
        !menuRef.current?.contains(e.target as Node)
      ) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [open]);

  if (group.items.length === 1) {
    const item = group.items[0];
    const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
    return (
      <Link
        to={item.to}
        className={cn(
          "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm transition-colors whitespace-nowrap",
          active ? "bg-accent text-accent-foreground font-medium" : "text-foreground/80 hover:bg-accent/60"
        )}
      >
        <Icon className="h-4 w-4 text-nav-icon" />
        <span className="text-nav-section">{group.section}</span>
      </Link>
    );
  }

  return (
    <>
      <button
        ref={btnRef}
        onClick={() => setOpen(v => !v)}
        className={cn(
          "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm transition-colors whitespace-nowrap",
          hasActive ? "bg-accent text-accent-foreground font-medium" : "text-foreground/80 hover:bg-accent/60"
        )}
      >
        <Icon className="h-4 w-4 text-nav-icon" />
        <span className="text-nav-section">{group.section}</span>
        <ChevronDown className={cn("h-3.5 w-3.5 transition-transform text-nav-chevron", open && "rotate-180")} />
      </button>
      {open && pos && typeof document !== "undefined" && createPortal(
        <div
          ref={menuRef}
          style={{ position: "fixed", left: pos.left, top: pos.top, zIndex: 9999 }}
          className="w-64 rounded-lg border border-border bg-popover text-popover-foreground shadow-elevated overflow-hidden"
        >
          <div className="px-3 py-2 border-b border-border text-[10px] uppercase tracking-wider text-nav-section font-medium">{group.section}</div>
          <ul className="py-1">
            {group.items.map(item => {
              const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
              const ItemIcon = item.icon;
              return (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center gap-2.5 px-3 py-2 text-sm transition-colors",
                      active ? "bg-accent text-accent-foreground font-medium" : "text-popover-foreground hover:bg-accent/60"
                    )}
                  >
                    <ItemIcon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>,
        document.body
      )}
    </>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = useRouterState({ select: s => s.location.pathname });
  const [openNotif, setOpenNotif] = useState(false);
  const { notifications } = useStore();
  const unread = notifications.filter(n => !n.read).length;
  const { theme, toggle: toggleTheme } = useTheme();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Toaster />

      <header className="h-14 border-b border-border bg-surface flex items-center gap-3 px-6 sticky top-0 z-40">
        <Link to="/" className="flex items-center gap-2 mr-2">
          <div className="h-7 w-7 rounded-md bg-primary text-primary-foreground flex items-center justify-center font-semibold text-xs">CO</div>
          <div className="text-sm font-semibold tracking-tight">FC Bayern OS</div>
        </Link>

        <div className="flex-1 max-w-md relative">
          <Command className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <input
            placeholder="Search players, deals, documents…"
            className="w-full pl-8 pr-3 py-1.5 text-sm rounded-md border border-border bg-surface-muted/50 focus:outline-none focus:ring-2 focus:ring-ring/40 focus:bg-surface"
          />
        </div>

        <button className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition">
          <Plus className="h-3.5 w-3.5" /> Quick create
        </button>

        <button
          onClick={toggleTheme}
          title={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
          className="h-8 w-8 inline-flex items-center justify-center rounded-md hover:bg-accent text-foreground border border-border"
        >
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <div className="relative">
          <button
            onClick={() => setOpenNotif(v => !v)}
            className="relative h-8 w-8 inline-flex items-center justify-center rounded-md hover:bg-accent text-foreground border border-border"
          >
            <Bell className="h-4 w-4" />
            {unread > 0 && (
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-surface" />
            )}
          </button>
          {openNotif && (
            <div className="absolute right-0 top-10 w-80 rounded-lg border border-border bg-popover shadow-elevated z-40 overflow-hidden">
              <div className="px-3 py-2 border-b border-border text-xs font-medium uppercase tracking-wide text-muted-foreground">Notifications</div>
              <ul className="max-h-96 overflow-y-auto divide-y divide-border">
                {notifications.map(n => (
                  <li key={n.id} className={cn("px-3 py-2.5", !n.read && "bg-accent/30")}>
                    <div className="text-sm font-medium">{n.title}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{n.message}</div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <ViewSwitcher />
      </header>

      <nav className="h-11 border-b border-border bg-surface/80 backdrop-blur flex items-center gap-1 px-6 sticky top-14 z-30 overflow-x-auto">
        {navSections.map(group => (
          <NavDropdown key={group.section} group={group} pathname={pathname} />
        ))}
        <div className="ml-auto text-[11px] text-muted-foreground whitespace-nowrap">
          Season <span className="text-foreground font-medium">2025/26</span>
        </div>
      </nav>

      <main className="flex-1 overflow-y-auto">
        <div className="max-w-[1500px] mx-auto px-8 py-6 space-y-6">{children}</div>
      </main>
    </div>
  );
}

function ViewSwitcher() {
  const { employees, active, login, logout } = useEmployees();
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<Position | null>(null);
  const [loginFor, setLoginFor] = useState<{ id: string; name: string; position: Position } | null>(null);
  const [pw, setPw] = useState("");
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);

  useEffect(() => {
    if (!open) return;
    function update() {
      const r = btnRef.current?.getBoundingClientRect();
      if (r) setPos({ left: r.right - 256, top: r.bottom + 4 });
    }
    update();
    function onDoc(e: MouseEvent) {
      if (!btnRef.current?.contains(e.target as Node) && !menuRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [open]);

  function submitLogin() {
    if (!loginFor) return;
    if (login(loginFor.id, pw)) {
      toast(`Signed in as ${loginFor.name}`, "success");
      setLoginFor(null);
      setPw("");
      setOpen(false);
      setExpanded(null);
    } else {
      toast("Incorrect password", "danger");
    }
  }

  return (
    <div className="flex items-center gap-2 pl-2 border-l border-border">
      <button
        ref={btnRef}
        onClick={() => setOpen(v => !v)}
        className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs font-medium border border-border bg-surface hover:bg-accent"
        title="Switch view"
      >
        <Avatar name={active?.name ?? "All Views"} size={22} />
        <span className="leading-tight text-left">
          <span className="block font-medium text-foreground">{active?.name ?? "All views"}</span>
          <span className="block text-[10px] text-muted-foreground">{active?.position ?? "Select role"}</span>
        </span>
        <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")} />
      </button>

      {open && pos && typeof document !== "undefined" && createPortal(
        <div
          ref={menuRef}
          style={{ position: "fixed", left: pos.left, top: pos.top, zIndex: 9999 }}
          className="w-64 max-h-[70vh] overflow-y-auto rounded-lg border border-border bg-popover text-popover-foreground shadow-elevated"
        >
          <div className="px-3 py-2 border-b border-border text-[10px] uppercase tracking-wider text-muted-foreground font-medium flex items-center justify-between">
            <span>All views</span>
            {active && (
              <button onClick={() => { logout(); setOpen(false); toast("Signed out", "success"); }} className="text-[10px] text-primary hover:underline normal-case">Sign out</button>
            )}
          </div>
          <ul className="py-1">
            {POSITIONS.map(p => {
              const inRole = employees.filter(e => e.position === p);
              const isOpen = expanded === p;
              return (
                <li key={p}>
                  <button
                    onClick={() => setExpanded(isOpen ? null : p)}
                    className="w-full flex items-center justify-between gap-2 px-3 py-1.5 text-xs hover:bg-accent/60"
                  >
                    <span className="font-medium">{p}</span>
                    <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", isOpen && "rotate-180")} />
                  </button>
                  {isOpen && (
                    <ul className="bg-surface-muted/40">
                      {inRole.length === 0 && (
                        <li className="px-6 py-1.5 text-[11px] text-muted-foreground italic">No employees — add in Settings</li>
                      )}
                      {inRole.map(emp => (
                        <li key={emp.id}>
                          <button
                            onClick={() => { setLoginFor({ id: emp.id, name: emp.name, position: emp.position }); setPw(""); }}
                            className="w-full text-left px-6 py-1.5 text-xs hover:bg-accent/60 flex items-center gap-2"
                          >
                            <Avatar name={emp.name} size={18} />
                            <span>{emp.name}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </div>,
        document.body
      )}

      <Dialog
        open={!!loginFor}
        onClose={() => { setLoginFor(null); setPw(""); }}
        title={`Sign in as ${loginFor?.name ?? ""}`}
        description={loginFor?.position}
        size="sm"
        footer={
          <>
            <GhostButton onClick={() => { setLoginFor(null); setPw(""); }}>Cancel</GhostButton>
            <PrimaryButton onClick={submitLogin}>Sign in</PrimaryButton>
          </>
        }
      >
        <Field label="Password" required>
          <TextInput
            type="password"
            autoFocus
            value={pw}
            onChange={e => setPw(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter") submitLogin(); }}
            placeholder="Enter password"
          />
        </Field>
      </Dialog>
    </div>
  );
}

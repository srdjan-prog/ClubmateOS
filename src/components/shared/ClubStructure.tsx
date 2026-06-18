import { SectionCard } from "@/components/shared/Primitives";
import { cn } from "@/lib/utils";

type Person = { name: string; role: string; since?: string };

const president: Person = { name: "Herbert Hainer", role: "Präsident & Aufsichtsratsvorsitzender", since: "2019" };

const supervisoryBoard: Person[] = [
  { name: "Uli Hoeneß", role: "Ehrenpräsident · Aufsichtsrat" },
  { name: "Dr. Edmund Stoiber", role: "Aufsichtsrat" },
  { name: "Dr. Theodor Weimer", role: "Aufsichtsrat" },
  { name: "Timotheus Höttges", role: "Aufsichtsrat (Deutsche Telekom)" },
  { name: "Dr. Herbert Diess", role: "Aufsichtsrat (Volkswagen / Audi)" },
  { name: "Oliver Bäte", role: "Aufsichtsrat (Allianz)" },
  { name: "Dr. Dieter Mayer", role: "Aufsichtsrat" },
  { name: "Prof. Dr. Dieter Zetsche", role: "Aufsichtsrat" },
];

const ceo: Person = { name: "Jan-Christian Dreesen", role: "Vorstandsvorsitzender (CEO) · Marketing & Sponsoring" };
const boardMembers: Person[] = [
  { name: "Max Eberl", role: "Vorstand Sport" },
  { name: "Michael Diederich", role: "Stellv. CEO · Vorstand Finanzen" },
];

function PersonCard({ p, tone = "default" }: { p: Person; tone?: "default" | "primary" | "ceo" }) {
  const toneCls =
    tone === "primary"
      ? "bg-primary text-primary-foreground ring-primary/40"
      : tone === "ceo"
      ? "bg-accent text-accent-foreground ring-accent-foreground/20"
      : "bg-surface text-foreground ring-border";
  const initials = p.name.split(" ").filter(Boolean).slice(-2).map(s => s[0]).join("");
  return (
    <div className={cn("rounded-lg ring-1 ring-inset px-3 py-2 flex items-center gap-2.5 min-w-0", toneCls)}>
      <div className={cn(
        "h-8 w-8 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ring-1 ring-inset",
        tone === "primary" ? "bg-primary-foreground/15 text-primary-foreground ring-primary-foreground/20"
        : tone === "ceo" ? "bg-background/60 ring-border"
        : "bg-surface-muted ring-border"
      )}>{initials}</div>
      <div className="min-w-0">
        <div className="text-xs font-semibold truncate">{p.name}</div>
        <div className={cn("text-[10px] truncate", tone === "primary" ? "text-primary-foreground/80" : "text-muted-foreground")}>
          {p.role}{p.since ? ` · seit ${p.since}` : ""}
        </div>
      </div>
    </div>
  );
}

export function ClubStructureSection() {
  return (
    <SectionCard
      title="Club-Struktur · Governance"
      description="Präsidium, Aufsichtsrat und Vorstand des FC Bayern München."
    >
      <div className="flex flex-col items-center gap-4">
        <div className="w-full max-w-md">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground text-center mb-1.5">Präsidium</div>
          <PersonCard p={president} tone="primary" />
        </div>

        <div className="h-4 w-px bg-border" />

        <div className="w-full">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground text-center mb-2">
            Aufsichtsrat (Supervisory Board) · {supervisoryBoard.length + 1} Mitglieder
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {supervisoryBoard.map(p => <PersonCard key={p.name} p={p} />)}
          </div>
        </div>

        <div className="h-4 w-px bg-border" />

        <div className="w-full">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground text-center mb-2">Vorstand (Executive Board)</div>
          <div className="max-w-md mx-auto mb-3">
            <PersonCard p={ceo} tone="ceo" />
          </div>
          <div className="flex justify-center">
            <div className="h-3 w-px bg-border" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-2xl mx-auto">
            {boardMembers.map(p => <PersonCard key={p.name} p={p} />)}
          </div>
        </div>
      </div>
    </SectionCard>
  );
}

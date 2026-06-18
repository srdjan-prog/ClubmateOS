import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader, SectionCard, MetricCard } from "@/components/shared/Primitives";
import { StatusPill } from "@/components/shared/StatusPill";
import { Dialog, Field, TextInput, Select, Textarea, PrimaryButton, GhostButton, toast } from "@/components/shared/Dialog";
import { useStore, actions } from "@/lib/store";
import { Plus, X } from "lucide-react";

export const Route = createFileRoute("/matches")({
  head: () => ({ meta: [{ title: "Matches — FC Bayern OS" }, { name: "description", content: "Fixtures, pre-match checklists, squad selection, lineups, events, minutes, and match reports." }] }),
  component: MatchesPage,
});

const TEAM_TABS: { id: string; label: string }[] = [
  { id: "t-1", label: "FC Bayern Profis" },
  { id: "t-3", label: "FC Bayern II" },
  { id: "t-4", label: "FC Bayern U19" },
  { id: "t-5", label: "FC Bayern U17" },
  { id: "t-6", label: "FC Bayern U16" },
  { id: "t-7", label: "FC Bayern U15" },
  { id: "t-8", label: "FC Bayern U14" },
  { id: "t-9", label: "FC Bayern U13" },
  { id: "t-10", label: "FC Bayern U12" },
];

function MatchesPage() {
  const { matches, teams } = useStore();
  const [open, setOpen] = useState<string | null>(null);
  const [openAdd, setOpenAdd] = useState(false);
  const [activeTeam, setActiveTeam] = useState<string>("t-1");

  const teamMatches = matches.filter(m => m.teamId === activeTeam);
  const activeLabel = TEAM_TABS.find(t => t.id === activeTeam)?.label ?? "";

  return (
    <>
      <PageHeader
        title="Matches"
        description="Fixture list, squad selection, lineup, events, minutes, post-match reports."
        actions={<PrimaryButton onClick={() => setOpenAdd(true)}><Plus className="h-3.5 w-3.5"/>Add fixture</PrimaryButton>}
      />

      <div className="flex flex-wrap gap-1.5 border-b border-border pb-2">
        {TEAM_TABS.map(t => (
          <button
            key={t.id}
            onClick={() => setActiveTeam(t.id)}
            className={`px-3 py-1.5 text-xs rounded-md transition-colors ${
              activeTeam === t.id
                ? "bg-primary text-primary-foreground font-medium"
                : "text-muted-foreground hover:text-foreground hover:bg-surface-muted"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard label="Scheduled" value={teamMatches.filter(m => m.status === "scheduled").length} />
        <MetricCard label="Completed" value={teamMatches.filter(m => m.status === "completed").length} />
        <MetricCard label="Next 7 days" value={teamMatches.filter(m => { const d = new Date(m.kickoff).getTime() - Date.now(); return d > 0 && d < 7 * 864e5; }).length} />
        <MetricCard label="Competitions" value={Array.from(new Set(teamMatches.map(m => m.competition))).length} />
      </div>

      <SectionCard title={`Fixtures — ${activeLabel}`}>
        {teamMatches.length === 0 ? (
          <div className="text-xs text-muted-foreground py-6 text-center">Keine Spiele für diese Mannschaft.</div>
        ) : (
          <ul className="divide-y divide-border -mx-5">
            {teamMatches.map(m => (
              <li key={m.id} className="px-5 py-3 flex items-center justify-between hover:bg-surface-muted/50 cursor-pointer" onClick={() => setOpen(m.id)}>
                <div>
                  <div className="text-sm font-medium">{teams.find(t => t.id === m.teamId)?.name} vs {m.opponent}</div>
                  <div className="text-xs text-muted-foreground">{m.competition} · {m.venue} · {m.location}</div>
                </div>
                <div className="flex items-center gap-3">
                  {m.status === "completed" && <span className="text-sm font-medium tabular-nums">{m.scoreHome} – {m.scoreAway}</span>}
                  <span className="text-xs text-muted-foreground tabular-nums">{new Date(m.kickoff).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</span>
                  <StatusPill value={m.status} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      {open && <MatchDrawer id={open} onClose={() => setOpen(null)} />}
      <AddMatchDialog open={openAdd} onClose={() => setOpenAdd(false)} teams={teams} />
    </>
  );
}

function AddMatchDialog({ open, onClose, teams }: { open: boolean; onClose: () => void; teams: ReturnType<typeof useStore>["teams"] }) {
  const [form, setForm] = useState({
    teamId: teams[0]?.id ?? "", competition: "Bundesliga", opponent: "",
    venue: "home" as "home" | "away" | "neutral", location: "Estádio FC Bayern OS",
    kickoff: new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 16),
  });
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.opponent.trim()) { toast("Opponent is required", "danger"); return; }
    actions.addMatch({
      teamId: form.teamId, competition: form.competition, opponent: form.opponent,
      venue: form.venue, location: form.location, kickoff: new Date(form.kickoff).toISOString(),
    });
    toast(`Fixture vs ${form.opponent} added`);
    onClose();
  };
  return (
    <Dialog open={open} onClose={onClose} title="Add fixture" description="Schedule a new match for any team."
      footer={<><GhostButton onClick={onClose}>Cancel</GhostButton><PrimaryButton form="add-match-form" type="submit">Add fixture</PrimaryButton></>}>
      <form id="add-match-form" onSubmit={submit} className="grid grid-cols-2 gap-3">
        <Field label="Team" required>
          <Select value={form.teamId} onChange={e => setForm({ ...form, teamId: e.target.value })}>
            {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </Select>
        </Field>
        <Field label="Competition"><TextInput value={form.competition} onChange={e => setForm({ ...form, competition: e.target.value })} /></Field>
        <Field label="Opponent" required><TextInput value={form.opponent} onChange={e => setForm({ ...form, opponent: e.target.value })} /></Field>
        <Field label="Venue">
          <Select value={form.venue} onChange={e => setForm({ ...form, venue: e.target.value as "home" | "away" | "neutral" })}>
            <option value="home">Home</option><option value="away">Away</option><option value="neutral">Neutral</option>
          </Select>
        </Field>
        <Field label="Location"><TextInput value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} /></Field>
        <Field label="Kickoff" required><TextInput type="datetime-local" value={form.kickoff} onChange={e => setForm({ ...form, kickoff: e.target.value })} /></Field>
      </form>
    </Dialog>
  );
}

function MatchDrawer({ id, onClose }: { id: string; onClose: () => void }) {
  const { matches, teams } = useStore();
  const m = matches.find(x => x.id === id);
  const [tab, setTab] = useState<"overview" | "squad" | "lineup" | "events" | "report">("overview");
  if (!m) return null;
  return (
    <div className="fixed inset-0 z-50 bg-foreground/30 backdrop-blur-sm" onClick={onClose}>
      <div className="absolute right-0 top-0 h-full w-full max-w-2xl bg-surface border-l border-border shadow-elevated overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 bg-surface border-b border-border px-6 py-4 flex items-center justify-between">
          <div>
            <div className="text-lg font-semibold">{teams.find(t => t.id === m.teamId)?.name} vs {m.opponent}</div>
            <div className="text-xs text-muted-foreground">{m.competition} · {new Date(m.kickoff).toLocaleString()}</div>
            <div className="mt-1"><StatusPill value={m.status} /></div>
          </div>
          <button onClick={onClose} className="h-8 w-8 inline-flex items-center justify-center rounded-md hover:bg-accent"><X className="h-4 w-4"/></button>
        </div>
        <div className="flex gap-1 border-b border-border px-6">
          {(["overview","squad","lineup","events","report"] as const).map(t => (
            <button key={t} onClick={() => setTab(t)} className={`px-3 py-2 text-sm capitalize border-b-2 -mb-px ${tab === t ? "border-primary text-foreground font-medium" : "border-transparent text-muted-foreground"}`}>{t}</button>
          ))}
        </div>
        <div className="p-6 space-y-4">
          {tab === "overview" && (
            <SectionCard title="Overview">
              <dl className="grid grid-cols-3 gap-y-2 text-sm">
                <dt className="text-muted-foreground">Competition</dt><dd className="col-span-2">{m.competition}</dd>
                <dt className="text-muted-foreground">Venue</dt><dd className="col-span-2 capitalize">{m.venue} · {m.location}</dd>
                <dt className="text-muted-foreground">Kickoff</dt><dd className="col-span-2">{new Date(m.kickoff).toLocaleString()}</dd>
                <dt className="text-muted-foreground">Status</dt><dd className="col-span-2"><StatusPill value={m.status} /></dd>
                {m.status === "completed" && <><dt className="text-muted-foreground">Result</dt><dd className="col-span-2 tabular-nums font-medium">{m.scoreHome} – {m.scoreAway}</dd></>}
              </dl>
            </SectionCard>
          )}
          {tab === "squad" && <SectionCard title="Squad selection"><p className="text-sm text-muted-foreground">Squad selection workflow placeholder. Select 18-23 players from the team roster.</p></SectionCard>}
          {tab === "lineup" && <SectionCard title="Lineup"><p className="text-sm text-muted-foreground">Tactical board placeholder. Define formation and starting XI.</p></SectionCard>}
          {tab === "events" && <SectionCard title="Events"><p className="text-sm text-muted-foreground">Live event entry: goals, cards, substitutions, minutes played.</p></SectionCard>}
          {tab === "report" && <SectionCard title="Post-match report"><Textarea placeholder="Coach notes…" defaultValue={m.report ?? ""} /></SectionCard>}
        </div>
      </div>
    </div>
  );
}


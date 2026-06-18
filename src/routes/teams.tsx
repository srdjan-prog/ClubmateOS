import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader, SectionCard, Avatar, MetricCard } from "@/components/shared/Primitives";
import { StatusPill } from "@/components/shared/StatusPill";
import { Dialog, Field, TextInput, NumberInput, Select, PrimaryButton, GhostButton, toast } from "@/components/shared/Dialog";
import { useStore, actions } from "@/lib/store";
import { Plus } from "lucide-react";

export const Route = createFileRoute("/teams")({
  head: () => ({ meta: [{ title: "Teams — FC Bayern OS" }, { name: "description", content: "Manage teams, rosters, depth charts, and squad planning." }] }),
  component: TeamsPage,
});

function TeamsPage() {
  const { teams, players, staff, matches, trainings } = useStore();
  const [selected, setSelected] = useState(teams[0]?.id ?? "");
  const [tab, setTab] = useState<"overview" | "roster" | "depth" | "staff" | "schedule">("overview");
  const [openAdd, setOpenAdd] = useState(false);
  const team = teams.find(t => t.id === selected) ?? teams[0];
  if (!team) return null;
  const roster = players.filter(p => p.teamId === team.id);
  const teamStaff = staff.filter(s => s.assignedTeamIds.includes(team.id));
  const teamMatches = matches.filter(m => m.teamId === team.id);
  const teamTrainings = trainings.filter(t => t.teamId === team.id);

  return (
    <>
      <PageHeader
        title="Teams"
        description="Squads, rosters, depth charts, and squad planning across the club."
        actions={<PrimaryButton onClick={() => setOpenAdd(true)}><Plus className="h-3.5 w-3.5"/>Create team</PrimaryButton>}
      />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {teams.map(t => (
          <button
            key={t.id}
            onClick={() => setSelected(t.id)}
            className={`text-left rounded-xl border p-4 transition ${selected === t.id ? "border-primary bg-accent" : "border-border bg-surface hover:border-primary/40"}`}
          >
            <div className="text-sm font-medium">{t.name}</div>
            <div className="text-xs text-muted-foreground mt-1">{t.category} · {t.ageGroup}</div>
            <div className="mt-3 text-xs text-muted-foreground">{players.filter(p => p.teamId === t.id).length} players</div>
          </button>
        ))}
      </div>

      <div className="flex gap-1 border-b border-border">
        {(["overview","roster","depth","staff","schedule"] as const).map(t => (
          <button key={t} onClick={() => setTab(t)} className={`px-3 py-2 text-sm capitalize border-b-2 -mb-px ${tab === t ? "border-primary text-foreground font-medium" : "border-transparent text-muted-foreground hover:text-foreground"}`}>{t}</button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <MetricCard label="Players" value={roster.length} />
          <MetricCard label="Available" value={roster.filter(p => p.availability === "available").length} />
          <MetricCard label="Injured" value={roster.filter(p => p.status === "injured").length} />
          <MetricCard label="Avg. age" value={Math.round(roster.reduce((a, p) => a + (2026 - new Date(p.dob).getFullYear()), 0) / Math.max(1, roster.length))} />
        </div>
      )}

      {tab === "roster" && (
        <SectionCard title={`${team.name} roster`}>
          <div className="overflow-x-auto -mx-5">
            <table className="w-full text-sm">
              <thead className="text-xs text-muted-foreground uppercase tracking-wide bg-surface-muted">
                <tr>
                  <th className="text-left px-5 py-2 font-medium">#</th>
                  <th className="text-left px-2 py-2 font-medium">Player</th>
                  <th className="text-left px-2 py-2 font-medium">Pos</th>
                  <th className="text-left px-2 py-2 font-medium">Age</th>
                  <th className="text-left px-2 py-2 font-medium">Nationality</th>
                  <th className="text-left px-2 py-2 font-medium">Contract</th>
                  <th className="text-left px-2 py-2 font-medium">Registration</th>
                  <th className="text-left px-2 py-2 font-medium">Availability</th>
                  <th className="text-left px-2 py-2 font-medium">Mins</th>
                  <th className="text-left px-5 py-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {roster.map(p => (
                  <tr key={p.id} className="hover:bg-surface-muted/50">
                    <td className="px-5 py-2 tabular-nums">{p.squadNumber}</td>
                    <td className="px-2 py-2"><div className="flex items-center gap-2"><Avatar name={`${p.firstName} ${p.lastName}`} size={24} /><span>{p.firstName} {p.lastName}</span></div></td>
                    <td className="px-2 py-2">{p.position}</td>
                    <td className="px-2 py-2 tabular-nums">{2026 - new Date(p.dob).getFullYear()}</td>
                    <td className="px-2 py-2">{p.nationality}</td>
                    <td className="px-2 py-2 text-muted-foreground tabular-nums">{p.contractEnd}</td>
                    <td className="px-2 py-2"><StatusPill value={p.registrationStatus} /></td>
                    <td className="px-2 py-2"><StatusPill value={p.availability} /></td>
                    <td className="px-2 py-2 tabular-nums">{p.minutes}</td>
                    <td className="px-5 py-2"><StatusPill value={p.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}

      {tab === "depth" && (
        <SectionCard title="Depth chart by position">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {["GK","Defence","Midfield","Attack","Wide"].map(group => {
              const map: Record<string, string[]> = { GK: ["GK"], Defence: ["RB","CB","LB"], Midfield: ["DM","CM","AM"], Attack: ["ST"], Wide: ["RW","LW"] };
              const list = roster.filter(p => map[group].includes(p.position));
              return (
                <div key={group} className="border border-border rounded-lg p-3 bg-surface">
                  <div className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-2">{group}</div>
                  <ul className="space-y-1.5 text-sm">
                    {list.map(p => (
                      <li key={p.id} className="flex items-center justify-between gap-1">
                        <span className="truncate">#{p.squadNumber} {p.lastName}</span>
                        <span className="text-xs text-muted-foreground">{p.position}</span>
                      </li>
                    ))}
                    {list.length === 0 && <li className="text-xs text-muted-foreground">—</li>}
                  </ul>
                </div>
              );
            })}
          </div>
        </SectionCard>
      )}

      {tab === "staff" && (
        <SectionCard title="Team staff">
          <ul className="divide-y divide-border -mx-5">
            {teamStaff.map(s => (
              <li key={s.id} className="px-5 py-2.5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar name={`${s.firstName} ${s.lastName}`} />
                  <div>
                    <div className="text-sm font-medium">{s.firstName} {s.lastName}</div>
                    <div className="text-xs text-muted-foreground">{s.role} · {s.license}</div>
                  </div>
                </div>
                <StatusPill value={s.status} />
              </li>
            ))}
            {teamStaff.length === 0 && <li className="px-5 py-3 text-sm text-muted-foreground">No staff assigned.</li>}
          </ul>
        </SectionCard>
      )}

      {tab === "schedule" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SectionCard title="Fixtures">
            <ul className="divide-y divide-border -mx-5">
              {teamMatches.map(m => (
                <li key={m.id} className="px-5 py-2 flex items-center justify-between text-sm">
                  <span>vs {m.opponent} <span className="text-muted-foreground">· {m.competition}</span></span>
                  <span className="text-xs text-muted-foreground">{new Date(m.kickoff).toLocaleDateString()}</span>
                </li>
              ))}
            </ul>
          </SectionCard>
          <SectionCard title="Training">
            <ul className="divide-y divide-border -mx-5">
              {teamTrainings.map(t => (
                <li key={t.id} className="px-5 py-2 flex items-center justify-between text-sm">
                  <span>{t.type} <span className="text-muted-foreground">· {t.objective}</span></span>
                  <span className="text-xs text-muted-foreground">{new Date(t.date).toLocaleDateString()}</span>
                </li>
              ))}
            </ul>
          </SectionCard>
        </div>
      )}

      <AddTeamDialog open={openAdd} onClose={() => setOpenAdd(false)} />
    </>
  );
}

function AddTeamDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [form, setForm] = useState({
    name: "", sport: "Football", ageGroup: "Senior", category: "Men", level: "Professional", seasonId: "s-25",
  });
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) { toast("Team name is required", "danger"); return; }
    actions.addTeam(form);
    toast(`${form.name} created`);
    onClose();
  };
  return (
    <Dialog open={open} onClose={onClose} title="Create team" description="Add a new team to the club structure." size="md"
      footer={<><GhostButton onClick={onClose}>Cancel</GhostButton><PrimaryButton form="add-team-form" type="submit">Create team</PrimaryButton></>}>
      <form id="add-team-form" onSubmit={submit} className="grid grid-cols-2 gap-3">
        <Field label="Team name" required><TextInput value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. U17" /></Field>
        <Field label="Sport"><TextInput value={form.sport} onChange={e => setForm({ ...form, sport: e.target.value })} /></Field>
        <Field label="Age group">
          <Select value={form.ageGroup} onChange={e => setForm({ ...form, ageGroup: e.target.value })}>
            {["Senior","U23","U21","U19","U17","U15","U13"].map(a => <option key={a}>{a}</option>)}
          </Select>
        </Field>
        <Field label="Category">
          <Select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
            <option>Men</option><option>Women</option><option>Mixed</option>
          </Select>
        </Field>
        <Field label="Level">
          <Select value={form.level} onChange={e => setForm({ ...form, level: e.target.value })}>
            <option>Professional</option><option>Reserve</option><option>Academy</option><option>Amateur</option>
          </Select>
        </Field>
        <Field label="Season"><TextInput value={form.seasonId} onChange={e => setForm({ ...form, seasonId: e.target.value })} /></Field>
      </form>
    </Dialog>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageHeader, SectionCard, Avatar, MetricCard, Timeline, PermissionWarning } from "@/components/shared/Primitives";
import { StatusPill } from "@/components/shared/StatusPill";
import { Dialog, Field, TextInput, NumberInput, Select, PrimaryButton, GhostButton, toast } from "@/components/shared/Dialog";
import { PlayerFinanceSection } from "@/components/shared/PlayerFinance";
import { useStore, actions } from "@/lib/store";
import { Plus, X } from "lucide-react";

export const Route = createFileRoute("/players")({
  head: () => ({ meta: [{ title: "Players — FC Bayern OS" }, { name: "description", content: "Player database with filters, profiles, contracts, medical availability, stats, and timeline." }] }),
  component: PlayersPage,
});

function PlayersPage() {
  const { players, teams, medical, contracts, activity, documents } = useStore();
  const [team, setTeam] = useState("all");
  const [status, setStatus] = useState("all");
  const [pos, setPos] = useState("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [openAdd, setOpenAdd] = useState(false);

  const filtered = useMemo(() => players.filter(p =>
    (team === "all" || p.teamId === team) &&
    (status === "all" || p.status === status) &&
    (pos === "all" || p.position === pos) &&
    (`${p.firstName} ${p.lastName}`.toLowerCase().includes(query.toLowerCase()))
  ), [players, team, status, pos, query]);

  const positions = Array.from(new Set(players.map(p => p.position)));

  return (
    <>
      <PageHeader
        title="Players"
        description="Database of all players across teams. Filter, search, and open a player to see their full profile, medical availability, contract, and timeline."
        actions={<PrimaryButton onClick={() => setOpenAdd(true)}><Plus className="h-3.5 w-3.5"/>Add player</PrimaryButton>}
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard label="Total" value={players.length} />
        <MetricCard label="Active" value={players.filter(p => p.status === "active").length} />
        <MetricCard label="Injured" value={players.filter(p => p.status === "injured").length} />
        <MetricCard label="Loaned out" value={players.filter(p => p.status === "loaned_out").length} />
      </div>

      <SectionCard>
        <div className="flex flex-wrap gap-2 mb-4">
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search players…" className="flex-1 min-w-[200px] px-3 py-1.5 text-sm rounded-md border border-border bg-surface-muted/40" />
          <select value={team} onChange={e => setTeam(e.target.value)} className="px-2 py-1.5 text-sm rounded-md border border-border bg-surface"><option value="all">All teams</option>{teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
          <select value={status} onChange={e => setStatus(e.target.value)} className="px-2 py-1.5 text-sm rounded-md border border-border bg-surface"><option value="all">All status</option>{["active","injured","suspended","loaned_out","trialist","academy","departed"].map(s => <option key={s} value={s}>{s}</option>)}</select>
          <select value={pos} onChange={e => setPos(e.target.value)} className="px-2 py-1.5 text-sm rounded-md border border-border bg-surface"><option value="all">All positions</option>{positions.map(p => <option key={p} value={p}>{p}</option>)}</select>
        </div>

        <div className="overflow-x-auto -mx-5">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground uppercase tracking-wide bg-surface-muted">
              <tr>
                <th className="text-left px-5 py-2 font-medium">Player</th>
                <th className="text-left px-2 py-2 font-medium">Team</th>
                <th className="text-left px-2 py-2 font-medium">Pos</th>
                <th className="text-left px-2 py-2 font-medium">Age</th>
                <th className="text-left px-2 py-2 font-medium">Nationality</th>
                <th className="text-left px-2 py-2 font-medium">Contract</th>
                <th className="text-left px-2 py-2 font-medium">Registration</th>
                <th className="text-left px-2 py-2 font-medium">Availability</th>
                <th className="text-left px-5 py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map(p => (
                <tr key={p.id} className="hover:bg-surface-muted/50 cursor-pointer" onClick={() => setOpenId(p.id)}>
                  <td className="px-5 py-2"><div className="flex items-center gap-2"><Avatar name={`${p.firstName} ${p.lastName}`} size={24} /><span className="font-medium">{p.firstName} {p.lastName}</span>{p.isMinor && <span className="text-[10px] uppercase text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded ring-1 ring-amber-200">Minor</span>}</div></td>
                  <td className="px-2 py-2 text-muted-foreground">{teams.find(t => t.id === p.teamId)?.name}</td>
                  <td className="px-2 py-2">{p.position}</td>
                  <td className="px-2 py-2 tabular-nums">{2026 - new Date(p.dob).getFullYear()}</td>
                  <td className="px-2 py-2">{p.nationality}</td>
                  <td className="px-2 py-2 tabular-nums text-muted-foreground">{p.contractEnd}</td>
                  <td className="px-2 py-2"><StatusPill value={p.registrationStatus} /></td>
                  <td className="px-2 py-2"><StatusPill value={p.availability} /></td>
                  <td className="px-5 py-2"><StatusPill value={p.status} /></td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={9} className="px-5 py-8 text-center text-sm text-muted-foreground">No players match your filters.</td></tr>}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {openId && <PlayerDrawer id={openId} onClose={() => setOpenId(null)} players={players} teams={teams} medical={medical} contracts={contracts} activity={activity} documents={documents} />}
      <AddPlayerDialog open={openAdd} onClose={() => setOpenAdd(false)} teams={teams} />
    </>
  );
}

function AddPlayerDialog({ open, onClose, teams }: { open: boolean; onClose: () => void; teams: ReturnType<typeof useStore>["teams"] }) {
  const [form, setForm] = useState({
    firstName: "", lastName: "", dob: "2002-01-01", nationality: "Portugal",
    teamId: teams[0]?.id ?? "", squadNumber: 99, position: "CM", foot: "R" as "L" | "R" | "Both",
    height: 180, weight: 75, status: "active", availability: "available",
    contractEnd: "2027-06-30", marketValue: 1_000_000,
  });
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.firstName.trim() || !form.lastName.trim()) { toast("First and last name are required", "danger"); return; }
    actions.addPlayer({
      ...form,
      registrationStatus: "pending",
      tags: [],
      appearances: 0, goals: 0, assists: 0, minutes: 0,
    } as Parameters<typeof actions.addPlayer>[0]);
    toast(`${form.firstName} ${form.lastName} added`);
    onClose();
  };
  return (
    <Dialog open={open} onClose={onClose} title="Add player" description="Register a new player to a team's roster." size="md"
      footer={<><GhostButton onClick={onClose}>Cancel</GhostButton><PrimaryButton form="add-player-form" type="submit">Add player</PrimaryButton></>}>
      <form id="add-player-form" onSubmit={submit} className="grid grid-cols-2 gap-3">
        <Field label="First name" required><TextInput value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} /></Field>
        <Field label="Last name" required><TextInput value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} /></Field>
        <Field label="Team" required>
          <Select value={form.teamId} onChange={e => setForm({ ...form, teamId: e.target.value })}>
            {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </Select>
        </Field>
        <Field label="Squad number"><NumberInput value={form.squadNumber} onChange={e => setForm({ ...form, squadNumber: +e.target.value })} min={1} max={99} /></Field>
        <Field label="Position">
          <Select value={form.position} onChange={e => setForm({ ...form, position: e.target.value })}>
            {["GK","RB","CB","LB","DM","CM","AM","RW","LW","ST"].map(p => <option key={p}>{p}</option>)}
          </Select>
        </Field>
        <Field label="Foot">
          <Select value={form.foot} onChange={e => setForm({ ...form, foot: e.target.value as "L" | "R" | "Both" })}>
            <option value="R">Right</option><option value="L">Left</option><option value="Both">Both</option>
          </Select>
        </Field>
        <Field label="Date of birth"><TextInput type="date" value={form.dob} onChange={e => setForm({ ...form, dob: e.target.value })} /></Field>
        <Field label="Nationality"><TextInput value={form.nationality} onChange={e => setForm({ ...form, nationality: e.target.value })} /></Field>
        <Field label="Height (cm)"><NumberInput value={form.height} onChange={e => setForm({ ...form, height: +e.target.value })} /></Field>
        <Field label="Weight (kg)"><NumberInput value={form.weight} onChange={e => setForm({ ...form, weight: +e.target.value })} /></Field>
        <Field label="Contract end"><TextInput type="date" value={form.contractEnd} onChange={e => setForm({ ...form, contractEnd: e.target.value })} /></Field>
        <Field label="Market value (€)"><NumberInput value={form.marketValue} onChange={e => setForm({ ...form, marketValue: +e.target.value })} step={50000} /></Field>
        <Field label="Status">
          <Select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
            {["active","injured","suspended","loaned_out","trialist","academy"].map(s => <option key={s}>{s}</option>)}
          </Select>
        </Field>
        <Field label="Availability">
          <Select value={form.availability} onChange={e => setForm({ ...form, availability: e.target.value })}>
            {["available","limited","doubtful","unavailable","return_to_play","suspended"].map(s => <option key={s}>{s}</option>)}
          </Select>
        </Field>
      </form>
    </Dialog>
  );
}

function PlayerDrawer({ id, onClose, players, teams, medical, contracts, activity, documents }: { id: string; onClose: () => void } & Pick<ReturnType<typeof useStore>, "players" | "teams" | "medical" | "contracts" | "activity" | "documents">) {
  const p = players.find(x => x.id === id);
  if (!p) return null;
  const team = teams.find(t => t.id === p.teamId);
  const med = medical.find(m => m.playerId === p.id);
  const contract = contracts.find(c => c.personId === p.id);

  return (
    <div className="fixed inset-0 z-50 bg-foreground/30 backdrop-blur-sm" onClick={onClose}>
      <div className="absolute right-0 top-0 h-full w-full max-w-2xl bg-surface border-l border-border shadow-elevated overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 bg-surface border-b border-border px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar name={`${p.firstName} ${p.lastName}`} size={40} />
            <div>
              <div className="text-lg font-semibold">{p.firstName} {p.lastName}</div>
              <div className="text-xs text-muted-foreground">#{p.squadNumber} · {p.position} · {team?.name}</div>
            </div>
          </div>
          <button onClick={onClose} className="h-8 w-8 inline-flex items-center justify-center rounded-md hover:bg-accent"><X className="h-4 w-4"/></button>
        </div>

        <div className="p-6 space-y-5">
          <div className="grid grid-cols-3 gap-3">
            <MetricCard label="Apps" value={p.appearances} />
            <MetricCard label="Goals" value={p.goals} />
            <MetricCard label="Assists" value={p.assists} />
          </div>

          <SectionCard title="Profile">
            <dl className="grid grid-cols-3 gap-y-2 text-sm">
              <dt className="text-muted-foreground">DOB</dt><dd className="col-span-2">{p.dob}</dd>
              <dt className="text-muted-foreground">Nationality</dt><dd className="col-span-2">{p.nationality}</dd>
              <dt className="text-muted-foreground">Height / Weight</dt><dd className="col-span-2">{p.height} cm · {p.weight} kg</dd>
              <dt className="text-muted-foreground">Foot</dt><dd className="col-span-2">{p.foot}</dd>
              <dt className="text-muted-foreground">Status</dt><dd className="col-span-2"><StatusPill value={p.status} /> <StatusPill value={p.availability} /></dd>
              <dt className="text-muted-foreground">Registration</dt><dd className="col-span-2"><StatusPill value={p.registrationStatus} /></dd>
            </dl>
          </SectionCard>

          <SectionCard title="Medical availability">
            {med ? (
              <div className="text-sm space-y-1">
                <div><strong>{med.condition}</strong> · {med.bodyArea}</div>
                <div className="text-muted-foreground">Status: <StatusPill value={med.status} /></div>
                <div className="text-muted-foreground">Expected return: {med.expectedReturn ? new Date(med.expectedReturn).toLocaleDateString() : "—"}</div>
                {med.visibility === "medical_only" ? <PermissionWarning message="Private clinical notes are restricted to medical staff." /> : <div className="text-muted-foreground">{med.notes}</div>}
              </div>
            ) : <div className="text-sm text-muted-foreground">No active medical record. Player available.</div>}
          </SectionCard>

          <SectionCard title="Contract">
            {contract ? (
              <dl className="grid grid-cols-3 gap-y-2 text-sm">
                <dt className="text-muted-foreground">Type</dt><dd className="col-span-2">{contract.type}</dd>
                <dt className="text-muted-foreground">Start</dt><dd className="col-span-2">{contract.start}</dd>
                <dt className="text-muted-foreground">End</dt><dd className="col-span-2">{contract.end}</dd>
                <dt className="text-muted-foreground">Status</dt><dd className="col-span-2"><StatusPill value={contract.status} /></dd>
              </dl>
            ) : <div className="text-sm text-muted-foreground">No contract on file.</div>}
          </SectionCard>

          <PlayerFinanceSection player={p} />

          <SectionCard title="Documents">
            <ul className="text-sm divide-y divide-border -mx-5">
              {documents.filter(d => d.ownerId === p.id).map(d => (
                <li key={d.id} className="px-5 py-2 flex items-center justify-between"><span>{d.title}</span><StatusPill value={d.confidentiality} /></li>
              ))}
              {documents.filter(d => d.ownerId === p.id).length === 0 && <li className="px-5 py-2 text-muted-foreground">No documents linked.</li>}
            </ul>
          </SectionCard>

          <SectionCard title="Timeline">
            <Timeline items={activity.slice(0, 4).map(a => ({ id: a.id, timestamp: a.timestamp, title: a.summary, actor: a.actor }))} />
          </SectionCard>
        </div>
      </div>
    </div>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader, SectionCard } from "@/components/shared/Primitives";
import { StatusPill } from "@/components/shared/StatusPill";
import { Field, TextInput, Select, PrimaryButton, GhostButton, toast } from "@/components/shared/Dialog";
import { useEmployees, POSITIONS, type Position } from "@/lib/employees-context";
import { useStore } from "@/lib/store";
import { Trash2 } from "lucide-react";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [{ title: "Settings — FC Bayern OS" }, { name: "description", content: "Club settings, season, sports/stat configuration, roles, permissions, workflows, audit log." }] }),
  component: SettingsPage,
});

const ROLES = [
  { role: "System Admin", scope: "Full access including users, permissions, audit logs." },
  { role: "General Manager", scope: "Full operational access except private medical notes unless granted." },
  { role: "Sporting Director", scope: "Players, squads, scouting, transfers, contracts summary, reports." },
  { role: "Head Coach", scope: "Team roster, training, matches, availability. No private financial/medical." },
  { role: "Assistant Coach", scope: "Read access to coaching data with limited editing." },
  { role: "Analyst", scope: "Matches, stats, performance, video links." },
  { role: "Scout", scope: "Scouting, targets, reports, watchlists." },
  { role: "Medical Doctor", scope: "Full medical module, availability, RTP." },
  { role: "Physiotherapist", scope: "Medical and rehab records with restrictions." },
  { role: "Academy Director", scope: "Academy squads, youth, guardians, development, safeguarding." },
  { role: "Finance Officer", scope: "Finance, contract financial fields, payment schedules, budgets." },
  { role: "Operations Manager", scope: "Facilities, travel, matchday, inventory, bookings, tasks." },
  { role: "Board Member", scope: "Read-only executive dashboards, reports, budget summary." },
  { role: "Player", scope: "Self-service placeholder: own schedule, documents, availability." },
  { role: "Guardian", scope: "Youth self-service placeholder: child schedule, consent, communications." },
];

function SettingsPage() {
  const { club, seasons, activity } = useStore();
  return (
    <>
      <PageHeader title="Settings" description="Configure the club, seasons, users, roles, workflows, and audit logs." />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SectionCard title="Club">
          <dl className="text-sm grid grid-cols-3 gap-y-2">
            <dt className="text-muted-foreground">Name</dt><dd className="col-span-2">{club.name}</dd>
            <dt className="text-muted-foreground">Legal name</dt><dd className="col-span-2">{club.legalName}</dd>
            <dt className="text-muted-foreground">Primary sport</dt><dd className="col-span-2">{club.sport}</dd>
            <dt className="text-muted-foreground">Country</dt><dd className="col-span-2">{club.country}</dd>
          </dl>
        </SectionCard>

        <SectionCard title="Seasons">
          <ul className="divide-y divide-border -mx-5">
            {seasons.map(s => (
              <li key={s.id} className="px-5 py-2 flex items-center justify-between text-sm">
                <span>{s.name} <span className="text-muted-foreground">· {s.start} → {s.end}</span></span>
                <StatusPill value={s.status} />
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard title="Sports / stat configuration">
          <ul className="text-sm space-y-1">
            <li>Primary sport: <strong>Football</strong></li>
            <li>Enabled stats: minutes, goals, assists, cards, shots, pass %, duels, tackles, training attendance, availability %.</li>
            <li>Additional sports can be added with custom stat categories.</li>
          </ul>
        </SectionCard>

        <SectionCard title="Workflows">
          <ul className="text-sm space-y-1.5">
            <li>Transfer approval threshold: <strong>€10m</strong> requires Board approval.</li>
            <li>Contract renewal alerts at 180 / 90 / 60 / 30 days.</li>
            <li>Document expiry alerts at 60 / 30 / 14 days.</li>
            <li>Compliance evidence requires owner + reviewer sign-off.</li>
            <li>Facility booking conflict warnings on overlap.</li>
          </ul>
        </SectionCard>

        <SectionCard title="Notifications">
          <ul className="text-sm space-y-1">
            {["task assigned","task overdue","contract expiring","document expiring","player status changed","transfer deadline approaching","approval requested","approval completed","medical RTP update","facility conflict","compliance due","match upcoming","training changed"].map(n => (
              <li key={n} className="flex items-center justify-between"><span className="capitalize">{n}</span><input type="checkbox" defaultChecked className="rounded" /></li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard title="Demo data">
          <p className="text-sm text-muted-foreground mb-3">Realistic demo dataset seeded for FC Bayern München.</p>
          <div className="flex gap-2">
            <button className="px-3 py-1.5 text-xs rounded-md border border-border hover:bg-accent">Reset demo data (placeholder)</button>
            <button className="px-3 py-1.5 text-xs rounded-md border border-border hover:bg-accent">Import (placeholder)</button>
            <button className="px-3 py-1.5 text-xs rounded-md border border-border hover:bg-accent">Export (placeholder)</button>
          </div>
        </SectionCard>
      </div>

      <SectionCard title="Roles & permissions">
        <ul className="divide-y divide-border -mx-5">
          {ROLES.map(r => (
            <li key={r.role} className="px-5 py-2 flex items-center justify-between text-sm">
              <span className="font-medium w-48 shrink-0">{r.role}</span>
              <span className="text-muted-foreground flex-1">{r.scope}</span>
            </li>
          ))}
        </ul>
      </SectionCard>

      <SectionCard title="Audit log">
        <ul className="divide-y divide-border -mx-5">
          {activity.map(a => (
            <li key={a.id} className="px-5 py-2 flex items-center justify-between text-sm">
              <span><span className="text-muted-foreground">{a.actor}</span> · {a.action} · {a.summary}</span>
              <span className="text-xs text-muted-foreground tabular-nums">{new Date(a.timestamp).toLocaleString("en-GB", { dateStyle: "short", timeStyle: "short" })}</span>
            </li>
          ))}
        </ul>
      </SectionCard>

      <EmployeeAccounts />
    </>
  );
}

function EmployeeAccounts() {
  const { employees, addEmployee, removeEmployee, updateEmployee } = useEmployees();
  const [name, setName] = useState("");
  const [position, setPosition] = useState<Position>("Head Coach");
  const [password, setPassword] = useState("");

  function submit() {
    if (!name.trim() || !password.trim()) {
      toast("Name and password are required", "danger");
      return;
    }
    addEmployee({ name: name.trim(), position, password: password.trim() });
    toast(`Added ${name}`, "success");
    setName("");
    setPassword("");
  }

  return (
    <SectionCard title="Employee accounts" description="System admin: add employees and assign passwords. Each employee signs in from the All views menu in the header.">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
        <Field label="Name" required>
          <TextInput value={name} onChange={e => setName(e.target.value)} placeholder="Full name" />
        </Field>
        <Field label="Position" required>
          <Select value={position} onChange={e => setPosition(e.target.value as Position)}>
            {POSITIONS.map(p => <option key={p} value={p}>{p}</option>)}
          </Select>
        </Field>
        <Field label="Password" required>
          <TextInput type="text" value={password} onChange={e => setPassword(e.target.value)} placeholder="Set password" />
        </Field>
        <div className="flex items-end">
          <PrimaryButton onClick={submit} className="w-full justify-center">Add employee</PrimaryButton>
        </div>
      </div>

      <ul className="divide-y divide-border -mx-5">
        {employees.length === 0 && (
          <li className="px-5 py-3 text-sm text-muted-foreground">No employees yet.</li>
        )}
        {employees.map(emp => (
          <li key={emp.id} className="px-5 py-2 flex items-center gap-3 text-sm">
            <input
              defaultValue={emp.name}
              onBlur={e => e.target.value !== emp.name && updateEmployee(emp.id, { name: e.target.value })}
              className="flex-1 min-w-0 px-2 py-1 rounded-md border border-transparent hover:border-border focus:border-primary bg-transparent focus:outline-none"
            />
            <select
              value={emp.position}
              onChange={e => updateEmployee(emp.id, { position: e.target.value as Position })}
              className="text-xs rounded-md border border-border bg-surface px-2 py-1"
            >
              {POSITIONS.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
            <input
              type="text"
              defaultValue={emp.password}
              onBlur={e => e.target.value !== emp.password && updateEmployee(emp.id, { password: e.target.value })}
              className="w-32 text-xs px-2 py-1 rounded-md border border-border bg-surface tabular-nums"
              title="Password"
            />
            <GhostButton onClick={() => { removeEmployee(emp.id); toast(`Removed ${emp.name}`, "success"); }} title="Remove">
              <Trash2 className="h-3.5 w-3.5" />
            </GhostButton>
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}

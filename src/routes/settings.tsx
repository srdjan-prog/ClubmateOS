import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { PageHeader, SectionCard, Avatar } from "@/components/shared/Primitives";
import { StatusPill } from "@/components/shared/StatusPill";
import { Field, TextInput, Select, PrimaryButton, GhostButton, toast } from "@/components/shared/Dialog";
import { POSITIONS, type Position } from "@/lib/positions";
import { useAuth } from "@/lib/auth-context";
import { inviteUser, setUserStatus } from "@/lib/auth.functions";
import { fetchTable } from "@/lib/db";
import { useStore } from "@/lib/store";
import { Copy } from "lucide-react";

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

      <UserAccounts />
    </>
  );
}

type ProfileRow = {
  id: string;
  email: string | null;
  fullName: string | null;
  position: string | null;
  role: string;
  status: string;
};

function UserAccounts() {
  const { isAdmin, user } = useAuth();
  const [rows, setRows] = useState<ProfileRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [position, setPosition] = useState<Position>("Head Coach");
  const [makeAdmin, setMakeAdmin] = useState(false);
  const [inviteLink, setInviteLink] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    setLoading(true);
    const data = await fetchTable<ProfileRow>("profiles", { order: "created_at" });
    setRows(data);
    setLoading(false);
  }

  useEffect(() => {
    if (isAdmin) load();
  }, [isAdmin]);

  if (!isAdmin) return null;

  async function invite() {
    if (!email.trim() || !fullName.trim()) {
      toast("Email and name are required", "danger");
      return;
    }
    setBusy(true);
    try {
      const res = await inviteUser({
        data: {
          email: email.trim(),
          fullName: fullName.trim(),
          position,
          makeAdmin,
          origin: window.location.origin,
        },
      });
      setInviteLink(res.inviteLink);
      toast(`Invited ${email}`, "success");
      setEmail("");
      setFullName("");
      setMakeAdmin(false);
      load();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Invite failed", "danger");
    } finally {
      setBusy(false);
    }
  }

  async function toggleStatus(row: ProfileRow) {
    const next = row.status === "disabled" ? "active" : "disabled";
    const who = row.fullName ?? row.email ?? "user";
    try {
      await setUserStatus({ data: { userId: row.id, status: next } });
      toast(next === "disabled" ? `Disabled ${who}` : `Enabled ${who}`, "success");
      load();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Update failed", "danger");
    }
  }

  return (
    <SectionCard title="User accounts" description="System admin: invite people by email and manage access. Invites are link-based — copy and share the link with the invitee.">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-4">
        <Field label="Email" required>
          <TextInput type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="person@club.com" />
        </Field>
        <Field label="Full name" required>
          <TextInput value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Full name" />
        </Field>
        <Field label="Position" required>
          <Select value={position} onChange={e => setPosition(e.target.value as Position)}>
            {POSITIONS.map(p => <option key={p} value={p}>{p}</option>)}
          </Select>
        </Field>
        <Field label="Access">
          <label className="flex items-center gap-2 text-xs h-[34px]">
            <input type="checkbox" checked={makeAdmin} onChange={e => setMakeAdmin(e.target.checked)} />
            Grant admin
          </label>
        </Field>
        <div className="flex items-end">
          <PrimaryButton onClick={invite} disabled={busy} className="w-full justify-center">
            {busy ? "Inviting…" : "Send invite"}
          </PrimaryButton>
        </div>
      </div>

      {inviteLink && (
        <div className="mb-4 rounded-md border border-border bg-surface-muted/40 p-3">
          <div className="text-xs font-medium mb-1">Invite link</div>
          <div className="flex items-center gap-2">
            <input
              readOnly
              value={inviteLink}
              onFocus={e => e.currentTarget.select()}
              className="flex-1 min-w-0 text-xs px-2 py-1 rounded-md border border-border bg-surface"
            />
            <GhostButton
              onClick={() => { navigator.clipboard?.writeText(inviteLink); toast("Link copied", "success"); }}
            >
              <Copy className="h-3.5 w-3.5" /> Copy
            </GhostButton>
          </div>
          <p className="text-[11px] text-muted-foreground mt-1">
            Share this link with the invitee. It lets them set their password and sign in.
          </p>
        </div>
      )}

      <ul className="divide-y divide-border -mx-5">
        {loading && <li className="px-5 py-3 text-sm text-muted-foreground">Loading…</li>}
        {!loading && rows.length === 0 && (
          <li className="px-5 py-3 text-sm text-muted-foreground">No users yet.</li>
        )}
        {rows.map(r => (
          <li key={r.id} className="px-5 py-2 flex items-center gap-3 text-sm">
            <Avatar name={r.fullName ?? r.email ?? "?"} size={26} />
            <div className="flex-1 min-w-0">
              <div className="font-medium truncate">
                {r.fullName ?? "—"}
                {r.role === "admin" && (
                  <span className="ml-2 text-[10px] uppercase tracking-wide text-primary">Admin</span>
                )}
              </div>
              <div className="text-xs text-muted-foreground truncate">
                {r.email ?? "—"}{r.position ? ` · ${r.position}` : ""}
              </div>
            </div>
            <StatusPill value={r.status} />
            {r.id !== user?.id && (
              <GhostButton onClick={() => toggleStatus(r)}>
                {r.status === "disabled" ? "Enable" : "Disable"}
              </GhostButton>
            )}
          </li>
        ))}
      </ul>
    </SectionCard>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader, SectionCard, Avatar, MetricCard } from "@/components/shared/Primitives";
import { StatusPill } from "@/components/shared/StatusPill";
import { Dialog, Field, TextInput, Select, PrimaryButton, GhostButton, toast } from "@/components/shared/Dialog";
import { useStore, actions } from "@/lib/store";
import { Plus } from "lucide-react";

export const Route = createFileRoute("/staff")({
  head: () => ({ meta: [{ title: "Staff — FC Bayern OS" }, { name: "description", content: "Staff directory, licenses, assignments, and contract summary." }] }),
  component: StaffPage,
});

function StaffPage() {
  const { staff, teams } = useStore();
  const depts = ["all", ...Array.from(new Set(staff.map(s => s.department)))];
  const [dept, setDept] = useState("all");
  const [openAdd, setOpenAdd] = useState(false);
  const filtered = staff.filter(s => dept === "all" || s.department === dept);

  return (
    <>
      <PageHeader
        title="Staff"
        description="Coaching, medical, performance, scouting, operations, executive, and finance personnel."
        actions={<PrimaryButton onClick={() => setOpenAdd(true)}><Plus className="h-3.5 w-3.5"/>Add staff</PrimaryButton>}
      />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard label="Total" value={staff.length} />
        <MetricCard label="Active" value={staff.filter(s => s.status === "active").length} />
        <MetricCard label="Departments" value={depts.length - 1} />
        <MetricCard label="Licenses tracked" value={staff.filter(s => s.license).length} />
      </div>

      <SectionCard>
        <div className="flex gap-2 mb-4 flex-wrap">
          {depts.map(d => (
            <button key={d} onClick={() => setDept(d)} className={`px-3 py-1.5 text-xs rounded-md border ${dept === d ? "border-primary bg-accent text-foreground" : "border-border text-muted-foreground hover:text-foreground"}`}>{d}</button>
          ))}
        </div>
        <div className="overflow-x-auto -mx-5">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground uppercase tracking-wide bg-surface-muted">
              <tr>
                <th className="text-left px-5 py-2 font-medium">Name</th>
                <th className="text-left px-2 py-2 font-medium">Role</th>
                <th className="text-left px-2 py-2 font-medium">Department</th>
                <th className="text-left px-2 py-2 font-medium">License</th>
                <th className="text-left px-2 py-2 font-medium">Teams</th>
                <th className="text-left px-2 py-2 font-medium">Contract end</th>
                <th className="text-left px-5 py-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map(s => (
                <tr key={s.id} className="hover:bg-surface-muted/50">
                  <td className="px-5 py-2"><div className="flex items-center gap-2"><Avatar name={`${s.firstName} ${s.lastName}`} size={24} /><span className="font-medium">{s.firstName} {s.lastName}</span></div></td>
                  <td className="px-2 py-2">{s.role}</td>
                  <td className="px-2 py-2 text-muted-foreground">{s.department}</td>
                  <td className="px-2 py-2 text-muted-foreground">{s.license ?? "—"}</td>
                  <td className="px-2 py-2 text-xs text-muted-foreground">{s.assignedTeamIds.map(id => teams.find(t => t.id === id)?.name).filter(Boolean).join(", ") || "—"}</td>
                  <td className="px-2 py-2 tabular-nums text-muted-foreground">{s.contractEnd}</td>
                  <td className="px-5 py-2"><StatusPill value={s.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <AddStaffDialog open={openAdd} onClose={() => setOpenAdd(false)} teams={teams} />
    </>
  );
}

function AddStaffDialog({ open, onClose, teams }: { open: boolean; onClose: () => void; teams: ReturnType<typeof useStore>["teams"] }) {
  const [form, setForm] = useState({
    firstName: "", lastName: "", department: "Coaching", role: "Assistant Coach",
    license: "", email: "", phone: "", contractEnd: "2027-06-30", assignedTeamIds: [] as string[],
  });
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.firstName.trim() || !form.lastName.trim() || !form.email.trim()) { toast("Name and email are required", "danger"); return; }
    actions.addStaff({
      firstName: form.firstName, lastName: form.lastName, department: form.department, role: form.role,
      license: form.license || undefined, email: form.email, phone: form.phone || undefined,
      contractEnd: form.contractEnd, assignedTeamIds: form.assignedTeamIds,
    });
    toast(`${form.firstName} ${form.lastName} added`);
    onClose();
  };
  const toggleTeam = (id: string) => {
    setForm(f => ({ ...f, assignedTeamIds: f.assignedTeamIds.includes(id) ? f.assignedTeamIds.filter(x => x !== id) : [...f.assignedTeamIds, id] }));
  };
  return (
    <Dialog open={open} onClose={onClose} title="Add staff member" description="Register coaching, medical, performance, scouting, or operations staff." size="md"
      footer={<><GhostButton onClick={onClose}>Cancel</GhostButton><PrimaryButton form="add-staff-form" type="submit">Add staff</PrimaryButton></>}>
      <form id="add-staff-form" onSubmit={submit} className="grid grid-cols-2 gap-3">
        <Field label="First name" required><TextInput value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} /></Field>
        <Field label="Last name" required><TextInput value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} /></Field>
        <Field label="Department">
          <Select value={form.department} onChange={e => setForm({ ...form, department: e.target.value })}>
            {["Coaching","Medical","Performance","Scouting","Operations","Finance","Executive","Academy","Communications","Legal"].map(d => <option key={d}>{d}</option>)}
          </Select>
        </Field>
        <Field label="Role"><TextInput value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} /></Field>
        <Field label="License / qualification"><TextInput value={form.license} onChange={e => setForm({ ...form, license: e.target.value })} placeholder="e.g. UEFA A" /></Field>
        <Field label="Contract end"><TextInput type="date" value={form.contractEnd} onChange={e => setForm({ ...form, contractEnd: e.target.value })} /></Field>
        <Field label="Email" required><TextInput type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></Field>
        <Field label="Phone"><TextInput value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></Field>
        <div className="col-span-2">
          <span className="block text-xs font-medium text-foreground mb-1">Assigned teams</span>
          <div className="flex flex-wrap gap-1.5">
            {teams.map(t => (
              <button type="button" key={t.id} onClick={() => toggleTeam(t.id)}
                className={`px-2.5 py-1 text-xs rounded-md border ${form.assignedTeamIds.includes(t.id) ? "border-primary bg-accent" : "border-border text-muted-foreground hover:text-foreground"}`}>
                {t.name}
              </button>
            ))}
          </div>
        </div>
      </form>
    </Dialog>
  );
}

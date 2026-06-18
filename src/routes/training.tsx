import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageHeader, SectionCard, MetricCard } from "@/components/shared/Primitives";
import { Dialog, Field, TextInput, NumberInput, Select, PrimaryButton, GhostButton, toast } from "@/components/shared/Dialog";
import { useStore, actions } from "@/lib/store";
import { Plus } from "lucide-react";

export const Route = createFileRoute("/training")({
  head: () => ({ meta: [{ title: "Training — FC Bayern OS" }, { name: "description", content: "Plan training sessions, track attendance, load, RPE, and coach notes." }] }),
  component: TrainingPage,
});

function TrainingPage() {
  const { trainings, teams, staff } = useStore();
  const [openAdd, setOpenAdd] = useState(false);
  const totalAttendees = trainings.reduce((a, t) => a + t.attendees, 0);
  const totalAbs = trainings.reduce((a, t) => a + t.absences, 0);

  return (
    <>
      <PageHeader title="Training" description="Session planner, attendance, objectives, load, and post-session notes."
        actions={<PrimaryButton onClick={() => setOpenAdd(true)}><Plus className="h-3.5 w-3.5"/>New session</PrimaryButton>} />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <MetricCard label="Sessions logged" value={trainings.length} />
        <MetricCard label="Total attendees" value={totalAttendees} />
        <MetricCard label="Total absences" value={totalAbs} />
        <MetricCard label="Avg. RPE" value={(trainings.reduce((a, t) => a + (t.rpe ?? 0), 0) / Math.max(1, trainings.length)).toFixed(1)} />
      </div>

      <SectionCard title="Sessions">
        <div className="overflow-x-auto -mx-5">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground uppercase tracking-wide bg-surface-muted">
              <tr>
                <th className="text-left px-5 py-2 font-medium">Date</th>
                <th className="text-left px-2 py-2 font-medium">Team</th>
                <th className="text-left px-2 py-2 font-medium">Type</th>
                <th className="text-left px-2 py-2 font-medium">Objective</th>
                <th className="text-left px-2 py-2 font-medium">Location</th>
                <th className="text-left px-2 py-2 font-medium">Staff</th>
                <th className="text-right px-2 py-2 font-medium">Attended</th>
                <th className="text-right px-2 py-2 font-medium">Absent</th>
                <th className="text-right px-5 py-2 font-medium">RPE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {trainings.map(t => (
                <tr key={t.id} className="hover:bg-surface-muted/50">
                  <td className="px-5 py-2 tabular-nums text-muted-foreground">{new Date(t.date).toLocaleDateString()}</td>
                  <td className="px-2 py-2">{teams.find(x => x.id === t.teamId)?.name}</td>
                  <td className="px-2 py-2">{t.type}</td>
                  <td className="px-2 py-2 text-muted-foreground">{t.objective}</td>
                  <td className="px-2 py-2 text-muted-foreground">{t.location}</td>
                  <td className="px-2 py-2 text-xs text-muted-foreground">{t.staffIds.map(id => staff.find(s => s.id === id)?.lastName).filter(Boolean).join(", ")}</td>
                  <td className="px-2 py-2 text-right tabular-nums">{t.attendees}</td>
                  <td className="px-2 py-2 text-right tabular-nums">{t.absences}</td>
                  <td className="px-5 py-2 text-right tabular-nums">{t.rpe ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <AddTrainingDialog open={openAdd} onClose={() => setOpenAdd(false)} teams={teams} />
    </>
  );
}

function AddTrainingDialog({ open, onClose, teams }: { open: boolean; onClose: () => void; teams: ReturnType<typeof useStore>["teams"] }) {
  const [form, setForm] = useState({
    teamId: teams[0]?.id ?? "", date: new Date().toISOString().slice(0, 16), location: "Training Ground 1",
    type: "Tactical", objective: "", attendees: 22, absences: 0, rpe: 6,
  });
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.objective.trim()) { toast("Objective is required", "danger"); return; }
    actions.addTraining({ ...form, date: new Date(form.date).toISOString(), staffIds: [] });
    toast("Training session added");
    onClose();
  };
  return (
    <Dialog open={open} onClose={onClose} title="Plan training session"
      footer={<><GhostButton onClick={onClose}>Cancel</GhostButton><PrimaryButton form="add-tr-form" type="submit">Save session</PrimaryButton></>}>
      <form id="add-tr-form" onSubmit={submit} className="grid grid-cols-2 gap-3">
        <Field label="Team"><Select value={form.teamId} onChange={e => setForm({ ...form, teamId: e.target.value })}>{teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</Select></Field>
        <Field label="Date / time"><TextInput type="datetime-local" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} /></Field>
        <Field label="Type"><Select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>{["Tactical","Technical","Strength","Recovery","Set pieces","Development","Match prep"].map(t => <option key={t}>{t}</option>)}</Select></Field>
        <Field label="Location"><TextInput value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} /></Field>
        <Field label="Objective" required><TextInput value={form.objective} onChange={e => setForm({ ...form, objective: e.target.value })} placeholder="e.g. Press triggers" /></Field>
        <Field label="Planned RPE"><NumberInput min={1} max={10} value={form.rpe} onChange={e => setForm({ ...form, rpe: +e.target.value })} /></Field>
        <Field label="Attendees"><NumberInput value={form.attendees} onChange={e => setForm({ ...form, attendees: +e.target.value })} /></Field>
        <Field label="Absences"><NumberInput value={form.absences} onChange={e => setForm({ ...form, absences: +e.target.value })} /></Field>
      </form>
    </Dialog>
  );
}

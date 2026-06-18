import { useSyncExternalStore } from "react";
import type * as T from "./types";
import * as seed from "./demo-data";

// ---------- Mutable state ----------
type State = {
  teams: T.Team[];
  players: T.Player[];
  staff: T.Staff[];
  matches: T.Match[];
  trainings: T.Training[];
  medical: T.MedicalRecord[];
  targets: T.TransferTarget[];
  scoutingReports: T.ScoutingReport[];
  deals: T.TransferDeal[];
  contracts: T.Contract[];
  documents: T.DocumentItem[];
  tasks: T.TaskItem[];
  compliance: T.ComplianceItem[];
  facilities: T.Facility[];
  bookings: T.FacilityBooking[];
  inventory: T.InventoryItem[];
  finance: T.FinanceRecord[];
  activity: T.ActivityEvent[];
  notifications: T.Notification[];
};

let state: State = {
  teams: [...seed.teams],
  players: [...seed.players],
  staff: [...seed.staff],
  matches: [...seed.matches],
  trainings: [...seed.trainings],
  medical: [...seed.medical],
  targets: [...seed.targets],
  scoutingReports: [...seed.scoutingReports],
  deals: [...seed.deals],
  contracts: [...seed.contracts],
  documents: [...seed.documents],
  tasks: [...seed.tasks],
  compliance: [...seed.compliance],
  facilities: [...seed.facilities],
  bookings: [...seed.bookings],
  inventory: [...seed.inventory],
  finance: [...seed.finance],
  activity: [...seed.activity],
  notifications: [...seed.notifications],
};

const listeners = new Set<() => void>();
function emit() { listeners.forEach(l => l()); }
function subscribe(cb: () => void) { listeners.add(cb); return () => { listeners.delete(cb); }; }
function getSnapshot() { return state; }

function set(patch: Partial<State>) {
  state = { ...state, ...patch };
  emit();
}

function uid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}-${Date.now().toString(36).slice(-4)}`;
}

function logActivity(action: string, recordType: string, summary: string, recordId?: string) {
  const event: T.ActivityEvent = {
    id: uid("a"), timestamp: new Date().toISOString(), actor: seed.currentUser.name,
    action, recordType, recordId, summary,
  };
  set({ activity: [event, ...state.activity] });
}

// ---------- Actions ----------
export const actions = {
  addPlayer(p: Omit<T.Player, "id">) {
    const player: T.Player = { ...p, id: uid("p") };
    set({ players: [player, ...state.players] });
    logActivity("Player added", "player", `${player.firstName} ${player.lastName} added to roster`, player.id);
    return player;
  },
  addTeam(t: Omit<T.Team, "id" | "status"> & { status?: T.Team["status"] }) {
    const team: T.Team = { ...t, id: uid("t"), status: t.status ?? "active" };
    set({ teams: [...state.teams, team] });
    logActivity("Team created", "team", `${team.name} created`, team.id);
    return team;
  },
  addStaff(s: Omit<T.Staff, "id" | "status"> & { status?: T.Staff["status"] }) {
    const member: T.Staff = { ...s, id: uid("st"), status: s.status ?? "active" };
    set({ staff: [...state.staff, member] });
    logActivity("Staff added", "staff", `${member.firstName} ${member.lastName} joined ${member.department}`, member.id);
    return member;
  },
  addMatch(m: Omit<T.Match, "id" | "status"> & { status?: T.Match["status"] }) {
    const match: T.Match = { ...m, id: uid("m"), status: m.status ?? "scheduled" };
    set({ matches: [...state.matches, match] });
    logActivity("Fixture added", "match", `vs ${match.opponent} scheduled`, match.id);
    return match;
  },
  addTraining(tr: Omit<T.Training, "id">) {
    const session: T.Training = { ...tr, id: uid("tr") };
    set({ trainings: [...state.trainings, session] });
    logActivity("Training planned", "training", `${session.type} · ${session.objective}`, session.id);
    return session;
  },
  addMedicalRecord(m: Omit<T.MedicalRecord, "id">) {
    const rec: T.MedicalRecord = { ...m, id: uid("med") };
    set({ medical: [rec, ...state.medical] });
    logActivity("Medical record opened", "medical", rec.condition, rec.id);
    return rec;
  },
  removeMedicalRecord(id: string) {
    const rec = state.medical.find(m => m.id === id);
    set({ medical: state.medical.filter(m => m.id !== id) });
    if (rec) logActivity("Medical record removed", "medical", rec.condition, id);
  },
  addTarget(t: Omit<T.TransferTarget, "id">) {
    const target: T.TransferTarget = { ...t, id: uid("tg") };
    set({ targets: [target, ...state.targets] });
    logActivity("Target added", "scouting", `${target.name} added to ${target.status}`, target.id);
    return target;
  },
  addScoutingReport(r: Omit<T.ScoutingReport, "id">) {
    const report: T.ScoutingReport = { ...r, id: uid("sr") };
    set({ scoutingReports: [report, ...state.scoutingReports] });
    const target = state.targets.find(t => t.id === report.targetId);
    logActivity("Scouting report", "scouting", `Report on ${target?.name ?? "target"} (rating ${report.rating})`, report.id);
    return report;
  },
  addDeal(d: Omit<T.TransferDeal, "id" | "checklist" | "approvals"> & { checklist?: T.TransferDeal["checklist"]; approvals?: T.TransferDeal["approvals"] }) {
    const deal: T.TransferDeal = {
      ...d, id: uid("d"),
      checklist: d.checklist ?? [
        { label: "Registration window open", done: false },
        { label: "Player status confirmed", done: false },
        { label: "Transfer type confirmed", done: false },
        { label: "Agent / intermediary declared", done: false },
        { label: "Proof of payment uploaded", done: false },
      ],
      approvals: d.approvals ?? [
        { role: "Sporting Director", status: "pending" },
        { role: "Finance", status: "pending" },
        { role: "General Manager", status: "pending" },
        { role: "Board", status: "pending" },
      ],
    };
    set({ deals: [deal, ...state.deals] });
    logActivity("Deal created", "deal", `${deal.type.replace(/_/g, " ")} · ${deal.playerName}`, deal.id);
    return deal;
  },
  addContract(c: Omit<T.Contract, "id">) {
    const contract: T.Contract = { ...c, id: uid("ct") };
    set({ contracts: [contract, ...state.contracts] });
    logActivity("Contract added", "contract", `${contract.personName} · ${contract.type}`, contract.id);
    return contract;
  },
  addDocument(d: Omit<T.DocumentItem, "id" | "version" | "createdAt" | "uploadedBy"> & { uploadedBy?: string }) {
    const doc: T.DocumentItem = {
      ...d, id: uid("doc"), version: 1, createdAt: new Date().toISOString(),
      uploadedBy: d.uploadedBy ?? seed.currentUser.name,
    };
    set({ documents: [doc, ...state.documents] });
    logActivity("Document uploaded", "document", doc.title, doc.id);
    return doc;
  },
  addTask(t: Omit<T.TaskItem, "id" | "status"> & { status?: T.TaskItem["status"] }) {
    const task: T.TaskItem = { ...t, id: uid("tk"), status: t.status ?? "todo" };
    set({ tasks: [task, ...state.tasks] });
    logActivity("Task created", "task", task.title, task.id);
    return task;
  },
  addCompliance(c: Omit<T.ComplianceItem, "id" | "status"> & { status?: T.ComplianceItem["status"] }) {
    const item: T.ComplianceItem = { ...c, id: uid("c"), status: c.status ?? "not_started" };
    set({ compliance: [item, ...state.compliance] });
    logActivity("Compliance item", "compliance", item.requirement, item.id);
    return item;
  },
  addFacility(f: Omit<T.Facility, "id" | "status"> & { status?: T.Facility["status"] }) {
    const fac: T.Facility = { ...f, id: uid("f"), status: f.status ?? "operational" };
    set({ facilities: [...state.facilities, fac] });
    logActivity("Facility added", "facility", fac.name, fac.id);
    return fac;
  },
  addBooking(b: Omit<T.FacilityBooking, "id" | "status"> & { status?: T.FacilityBooking["status"] }) {
    // Detect overlap conflict
    const overlap = state.bookings.some(x =>
      x.facilityId === b.facilityId &&
      new Date(x.start).toDateString() === new Date(b.start).toDateString()
    );
    const booking: T.FacilityBooking = { ...b, id: uid("fb"), status: b.status ?? (overlap ? "conflict" : "confirmed") };
    set({ bookings: [...state.bookings, booking] });
    logActivity("Booking added", "booking", `${booking.purpose} (${booking.status})`, booking.id);
    return booking;
  },
  addInventory(i: Omit<T.InventoryItem, "id">) {
    const item: T.InventoryItem = { ...i, id: uid("inv") };
    set({ inventory: [...state.inventory, item] });
    logActivity("Inventory added", "inventory", item.name, item.id);
    return item;
  },
  addFinanceRecord(f: Omit<T.FinanceRecord, "id">) {
    const rec: T.FinanceRecord = { ...f, id: uid("fr") };
    set({ finance: [rec, ...state.finance] });
    logActivity("Finance record", "finance", `${rec.category} · €${rec.amount.toLocaleString()}`, rec.id);
    return rec;
  },
  updateTaskStatus(id: string, status: T.TaskStatus) {
    set({ tasks: state.tasks.map(t => t.id === id ? { ...t, status } : t) });
  },
  updateComplianceStatus(id: string, status: T.ComplianceStatus) {
    set({ compliance: state.compliance.map(c => c.id === id ? { ...c, status } : c) });
  },
  updateDealStatus(id: string, status: T.DealStatus) {
    set({ deals: state.deals.map(d => d.id === id ? { ...d, status } : d) });
    logActivity("Deal updated", "deal", `Status → ${status.replace(/_/g, " ")}`, id);
  },
  toggleDealChecklist(id: string, index: number) {
    set({
      deals: state.deals.map(d => d.id !== id ? d : {
        ...d, checklist: d.checklist.map((c, i) => i === index ? { ...c, done: !c.done } : c),
      }),
    });
  },
};

// ---------- Hook ----------
export function useStore() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

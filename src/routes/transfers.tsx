import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { PageHeader, SectionCard, MetricCard, AlertBanner } from "@/components/shared/Primitives";
import { StatusPill } from "@/components/shared/StatusPill";
import { Dialog, Field, TextInput, NumberInput, Select, Textarea, PrimaryButton, GhostButton, toast } from "@/components/shared/Dialog";
import { useStore } from "@/lib/store";
import {
  listTransfers, createTransfer, updateTransfer, deleteTransfer,
  listLoans, upsertLoan, listAlerts, acknowledgeAlert, runAlertJob,
  type TransferRow, type LoanRow, type DealType, type DealStatus, type OptionType,
} from "@/lib/transfers-db";
import { X, Trash2, RefreshCw, AlertTriangle } from "lucide-react";

export const Route = createFileRoute("/transfers")({
  head: () => ({ meta: [{ title: "Transfers — FC Bayern OS" }, { name: "description", content: "Live Transfer-Kommandozentrale: Pipeline, Deals, Leih-Portfolio mit Kaufoptionen, automatische Alerts (T-30/T-14/T-7), Pflichtkauf-Trigger." }] }),
  component: TransfersPage,
});

const STAGES: DealStatus[] = ["idea","shortlisted","contact_made","negotiation","medical","documents_pending","agreed","completed"];
const DEAL_TYPES: DealType[] = ["incoming","outgoing","loan_in","loan_out","renewal","free_agent"];

function TransfersPage() {
  const { regWindows } = useStore();
  const qc = useQueryClient();
  const [openId, setOpenId] = useState<string | null>(null);
  const [newOpen, setNewOpen] = useState(false);

  const transfersQ = useQuery({ queryKey: ["transfers"], queryFn: listTransfers });
  const loansQ = useQuery({ queryKey: ["loans"], queryFn: listLoans });
  const alertsQ = useQuery({ queryKey: ["transfer_alerts"], queryFn: () => listAlerts(true) });

  const transfers = transfersQ.data ?? [];
  const loans = loansQ.data ?? [];
  const alerts = alertsQ.data ?? [];

  const runJobMut = useMutation({
    mutationFn: runAlertJob,
    onSuccess: (n) => { toast(`Alert-Job ausgeführt: ${n} neue Warnung(en)`, "success"); qc.invalidateQueries({ queryKey: ["transfer_alerts"] }); },
    onError: (e) => toast(`Job-Fehler: ${(e as Error).message}`, "danger"),
  });

  const ackMut = useMutation({
    mutationFn: acknowledgeAlert,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["transfer_alerts"] }),
  });

  const window = regWindows.find(w => w.name === "Winter 2026")!;
  const daysToClose = Math.ceil((new Date(window.closes).getTime() - Date.now()) / 864e5);

  const activeLoans = loans.filter(l => l.loan_status === "active");
  const obligRisk = activeLoans.filter(l => l.option_type === "obligatory").reduce((s, l) => s + (l.option_price_eur ?? 0), 0);

  return (
    <>
      <PageHeader
        title="Transfers"
        description="Live aus Lovable Cloud. Pipeline, Leih-Portfolio mit Kaufoptionen, automatische T-30/T-14/T-7-Alerts und Pflichtkauf-Trigger."
        actions={
          <div className="flex items-center gap-2">
            <GhostButton onClick={() => runJobMut.mutate()} disabled={runJobMut.isPending}>
              <RefreshCw className={`h-3.5 w-3.5 ${runJobMut.isPending ? "animate-spin" : ""}`} /> Alert-Job ausführen
            </GhostButton>
            <PrimaryButton onClick={() => setNewOpen(true)}>+ Neuer Deal</PrimaryButton>
          </div>
        }
      />

      <AlertBanner tone={daysToClose < 21 ? "warning" : "info"}>
        Winter 2026 Transferfenster schließt in <strong>{daysToClose} Tagen</strong> ({new Date(window.closes).toLocaleDateString()}). {transfers.filter(d => !["completed","collapsed","archived"].includes(d.status)).length} aktive Deal(s).
      </AlertBanner>

      {alerts.length > 0 && (
        <SectionCard title={`Offene Alerts (${alerts.length})`} description="Automatisch erzeugt aus aktiven Leihen. Klick auf 'OK' bestätigt.">
          <ul className="divide-y divide-border -mx-5">
            {alerts.map(a => (
              <li key={a.id} className="px-5 py-2 flex items-center justify-between text-sm gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <AlertTriangle className={`h-4 w-4 shrink-0 ${a.severity === "critical" ? "text-rose-600" : a.severity === "warning" ? "text-amber-600" : "text-blue-600"}`} />
                  <span className="truncate">{a.message}</span>
                  {a.due_date && <span className="text-xs text-muted-foreground shrink-0 tabular-nums">· {a.due_date}</span>}
                </div>
                <GhostButton onClick={() => ackMut.mutate(a.id)}>OK</GhostButton>
              </li>
            ))}
          </ul>
        </SectionCard>
      )}

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <MetricCard label="Deals gesamt" value={transfers.length} />
        <MetricCard label="Eingehend" value={transfers.filter(d => d.deal_type === "incoming").length} />
        <MetricCard label="Aktive Leihen" value={activeLoans.length} />
        <MetricCard label="Verlängerungen" value={transfers.filter(d => d.deal_type === "renewal").length} />
        <MetricCard label="Obligo-Risiko" value={`€${(obligRisk / 1e6).toFixed(1)}m`} hint="Pflichtkauf-Optionen aktiv" />
      </div>

      <SectionCard title="Deal-Pipeline" description={transfersQ.isLoading ? "Lade..." : transfers.length === 0 ? "Noch keine Deals — leg den ersten an." : undefined}>
        <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-8 gap-3">
          {STAGES.map(stage => {
            const list = transfers.filter(d => d.status === stage);
            return (
              <div key={stage} className="border border-border rounded-lg p-2 bg-surface-muted/30 min-h-[140px]">
                <div className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground px-1 pb-2 flex items-center justify-between">
                  <span>{stage.replace(/_/g," ")}</span>
                  <span className="tabular-nums">{list.length}</span>
                </div>
                <div className="space-y-2">
                  {list.map(d => (
                    <button key={d.id} onClick={() => setOpenId(d.id)} className="block w-full text-left rounded-md border border-border bg-surface p-2 hover:border-primary/40 transition">
                      <div className="text-xs font-medium truncate">{d.player_name}</div>
                      <div className="text-[10px] text-muted-foreground truncate">{d.deal_type.replace(/_/g," ")}</div>
                      {d.fixed_fee_eur > 0 && <div className="text-[10px] text-muted-foreground mt-1 tabular-nums">€{(d.fixed_fee_eur / 1e6).toFixed(1)}m</div>}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </SectionCard>

      <SectionCard title="Transferfenster">
        <ul className="divide-y divide-border -mx-5">
          {regWindows.map(w => (
            <li key={w.id} className="px-5 py-2 flex items-center justify-between text-sm">
              <span>{w.name} <span className="text-muted-foreground">· {w.country}</span></span>
              <span className="text-xs text-muted-foreground">{w.opens} → {w.closes}</span>
            </li>
          ))}
        </ul>
      </SectionCard>

      {openId && <DealDrawer id={openId} onClose={() => setOpenId(null)} />}
      {newOpen && <NewDealDialog onClose={() => setNewOpen(false)} />}
    </>
  );
}

// ============== NEW DEAL DIALOG ==============
function NewDealDialog({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();
  const [form, setForm] = useState({
    player_name: "",
    player_tm_id: "",
    deal_type: "incoming" as DealType,
    status: "idea" as DealStatus,
    selling_club: "",
    buying_club: "",
    fixed_fee_eur: 0,
    add_ons_eur: 0,
    sell_on_pct: 0,
    agent: "",
    owner_name: "",
    season: "2025/26",
    deadline: "",
    notes: "",
  });

  const mut = useMutation({
    mutationFn: () => createTransfer({
      ...form,
      player_tm_id: form.player_tm_id || null,
      selling_club: form.selling_club || null,
      buying_club: form.buying_club || null,
      sell_on_pct: form.sell_on_pct || null,
      agent: form.agent || null,
      owner_name: form.owner_name || null,
      season: form.season || null,
      deadline: form.deadline || null,
      notes: form.notes || null,
    }),
    onSuccess: () => { toast("Deal angelegt", "success"); qc.invalidateQueries({ queryKey: ["transfers"] }); onClose(); },
    onError: (e) => toast(`Fehler: ${(e as Error).message}`, "danger"),
  });

  return (
    <Dialog open onClose={onClose} title="Neuer Transfer-Deal" size="lg" footer={
      <>
        <GhostButton onClick={onClose}>Abbrechen</GhostButton>
        <PrimaryButton onClick={() => mut.mutate()} disabled={!form.player_name || mut.isPending}>Anlegen</PrimaryButton>
      </>
    }>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Spielername" required>
          <TextInput value={form.player_name} onChange={e => setForm({...form, player_name: e.target.value})} />
        </Field>
        <Field label="Transfermarkt-ID" hint="Optional — z.B. 68290 (für späteren Auto-Sync)">
          <TextInput value={form.player_tm_id} onChange={e => setForm({...form, player_tm_id: e.target.value})} />
        </Field>
        <Field label="Deal-Typ" required>
          <Select value={form.deal_type} onChange={e => setForm({...form, deal_type: e.target.value as DealType})}>
            {DEAL_TYPES.map(t => <option key={t} value={t}>{t.replace(/_/g," ")}</option>)}
          </Select>
        </Field>
        <Field label="Status">
          <Select value={form.status} onChange={e => setForm({...form, status: e.target.value as DealStatus})}>
            {STAGES.map(s => <option key={s} value={s}>{s.replace(/_/g," ")}</option>)}
          </Select>
        </Field>
        <Field label="Abgebender Club">
          <TextInput value={form.selling_club} onChange={e => setForm({...form, selling_club: e.target.value})} />
        </Field>
        <Field label="Aufnehmender Club">
          <TextInput value={form.buying_club} onChange={e => setForm({...form, buying_club: e.target.value})} />
        </Field>
        <Field label="Fixe Ablöse (€)">
          <NumberInput value={form.fixed_fee_eur} onChange={e => setForm({...form, fixed_fee_eur: Number(e.target.value)})} />
        </Field>
        <Field label="Bonus (€)">
          <NumberInput value={form.add_ons_eur} onChange={e => setForm({...form, add_ons_eur: Number(e.target.value)})} />
        </Field>
        <Field label="Sell-on %">
          <NumberInput value={form.sell_on_pct} onChange={e => setForm({...form, sell_on_pct: Number(e.target.value)})} />
        </Field>
        <Field label="Deadline">
          <TextInput type="date" value={form.deadline} onChange={e => setForm({...form, deadline: e.target.value})} />
        </Field>
        <Field label="Agent">
          <TextInput value={form.agent} onChange={e => setForm({...form, agent: e.target.value})} />
        </Field>
        <Field label="Owner (intern)">
          <TextInput value={form.owner_name} onChange={e => setForm({...form, owner_name: e.target.value})} />
        </Field>
        <div className="col-span-2">
          <Field label="Notizen">
            <Textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} />
          </Field>
        </div>
      </div>
    </Dialog>
  );
}

// ============== DEAL DRAWER ==============
function DealDrawer({ id, onClose }: { id: string; onClose: () => void }) {
  const qc = useQueryClient();
  const transfersQ = useQuery({ queryKey: ["transfers"], queryFn: listTransfers });
  const loansQ = useQuery({ queryKey: ["loans"], queryFn: listLoans });
  const d = transfersQ.data?.find(x => x.id === id);
  const loan = loansQ.data?.find(l => l.transfer_id === id);
  const [tab, setTab] = useState<"overview" | "financials" | "loan">("overview");

  const updateStatusMut = useMutation({
    mutationFn: (status: DealStatus) => updateTransfer(id, { status }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["transfers"] }); toast("Status aktualisiert", "success"); },
  });
  const delMut = useMutation({
    mutationFn: () => deleteTransfer(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["transfers"] }); toast("Gelöscht", "success"); onClose(); },
  });

  if (!d) return null;
  const isLoan = d.deal_type === "loan_in" || d.deal_type === "loan_out";

  return (
    <div className="fixed inset-0 z-50 bg-foreground/30 backdrop-blur-sm" onClick={onClose}>
      <div className="absolute right-0 top-0 h-full w-full max-w-2xl bg-surface border-l border-border shadow-elevated overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 bg-surface border-b border-border px-6 py-4 flex items-center justify-between">
          <div>
            <div className="text-lg font-semibold">{d.player_name}</div>
            <div className="text-xs text-muted-foreground">{d.deal_type.replace(/_/g," ")} · {d.selling_club ?? "—"} → {d.buying_club ?? "—"}</div>
            <div className="mt-1 flex items-center gap-2">
              <StatusPill value={d.status} />
              <Select value={d.status} onChange={e => updateStatusMut.mutate(e.target.value as DealStatus)} className="!w-auto !py-0.5 text-xs">
                {STAGES.map(s => <option key={s} value={s}>{s.replace(/_/g," ")}</option>)}
              </Select>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => { if (confirm("Wirklich löschen?")) delMut.mutate(); }} className="h-8 w-8 inline-flex items-center justify-center rounded-md hover:bg-accent text-rose-600"><Trash2 className="h-4 w-4"/></button>
            <button onClick={onClose} className="h-8 w-8 inline-flex items-center justify-center rounded-md hover:bg-accent"><X className="h-4 w-4"/></button>
          </div>
        </div>
        <div className="flex gap-1 border-b border-border px-6">
          {(["overview","financials","loan"] as const).map(t => (
            <button key={t} onClick={() => setTab(t)} className={`px-3 py-2 text-sm capitalize border-b-2 -mb-px ${tab === t ? "border-primary text-foreground font-medium" : "border-transparent text-muted-foreground"}`}>{t === "loan" ? "Leih-Details" : t}</button>
          ))}
        </div>
        <div className="p-6 space-y-4">
          {tab === "overview" && (
            <SectionCard title="Overview">
              <dl className="grid grid-cols-3 gap-y-2 text-sm">
                <dt className="text-muted-foreground">Typ</dt><dd className="col-span-2 capitalize">{d.deal_type.replace(/_/g," ")}</dd>
                <dt className="text-muted-foreground">TM-ID</dt><dd className="col-span-2 tabular-nums">{d.player_tm_id ?? "—"}</dd>
                <dt className="text-muted-foreground">Abgebend</dt><dd className="col-span-2">{d.selling_club ?? "—"}</dd>
                <dt className="text-muted-foreground">Aufnehmend</dt><dd className="col-span-2">{d.buying_club ?? "—"}</dd>
                <dt className="text-muted-foreground">Agent</dt><dd className="col-span-2">{d.agent ?? "—"}</dd>
                <dt className="text-muted-foreground">Owner</dt><dd className="col-span-2">{d.owner_name ?? "—"}</dd>
                <dt className="text-muted-foreground">Saison</dt><dd className="col-span-2">{d.season ?? "—"}</dd>
                <dt className="text-muted-foreground">Deadline</dt><dd className="col-span-2 tabular-nums">{d.deadline ?? "—"}</dd>
                <dt className="text-muted-foreground">Notizen</dt><dd className="col-span-2 whitespace-pre-wrap">{d.notes ?? "—"}</dd>
              </dl>
            </SectionCard>
          )}
          {tab === "financials" && (
            <SectionCard title="Financials">
              <dl className="grid grid-cols-3 gap-y-2 text-sm">
                <dt className="text-muted-foreground">Fixe Ablöse</dt><dd className="col-span-2 tabular-nums">€{d.fixed_fee_eur.toLocaleString()}</dd>
                <dt className="text-muted-foreground">Bonus</dt><dd className="col-span-2 tabular-nums">€{d.add_ons_eur.toLocaleString()}</dd>
                <dt className="text-muted-foreground">Sell-on</dt><dd className="col-span-2">{d.sell_on_pct ?? 0}%</dd>
              </dl>
            </SectionCard>
          )}
          {tab === "loan" && (
            <LoanEditor transferId={id} loan={loan} disabled={!isLoan} />
          )}
        </div>
      </div>
    </div>
  );
}

function LoanEditor({ transferId, loan, disabled }: { transferId: string; loan?: LoanRow; disabled: boolean }) {
  const qc = useQueryClient();
  const today = new Date().toISOString().slice(0,10);
  const nextYear = new Date(Date.now() + 365 * 864e5).toISOString().slice(0,10);
  const [f, setF] = useState({
    loan_start: loan?.loan_start ?? today,
    loan_end: loan?.loan_end ?? nextYear,
    loan_fee_eur: loan?.loan_fee_eur ?? 0,
    salary_contribution_pct: loan?.salary_contribution_pct ?? 0,
    has_purchase_option: loan?.has_purchase_option ?? false,
    option_type: (loan?.option_type ?? "optional") as OptionType,
    option_price_eur: loan?.option_price_eur ?? 0,
    option_deadline: loan?.option_deadline ?? "",
    recall_clause: loan?.recall_clause ?? "",
    min_appearances: loan?.min_appearances ?? 0,
    appearances_count: loan?.appearances_count ?? 0,
    loan_status: (loan?.loan_status ?? "active") as LoanRow["loan_status"],
  });

  const saveMut = useMutation({
    mutationFn: () => upsertLoan({
      transfer_id: transferId,
      loan_start: f.loan_start,
      loan_end: f.loan_end,
      loan_fee_eur: Number(f.loan_fee_eur),
      salary_contribution_pct: Number(f.salary_contribution_pct),
      has_purchase_option: f.has_purchase_option,
      option_type: f.has_purchase_option ? f.option_type : null,
      option_price_eur: f.has_purchase_option ? Number(f.option_price_eur) : null,
      option_deadline: f.option_deadline || null,
      recall_clause: f.recall_clause || null,
      min_appearances: f.min_appearances ? Number(f.min_appearances) : null,
      appearances_count: Number(f.appearances_count),
      loan_status: f.loan_status,
    }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["loans"] }); toast("Leih-Details gespeichert", "success"); },
    onError: (e) => toast(`Fehler: ${(e as Error).message}`, "danger"),
  });

  if (disabled) return <SectionCard title="Leih-Details"><p className="text-sm text-muted-foreground">Nur für loan_in / loan_out Deals verfügbar. Ändere den Deal-Typ in der Pipeline.</p></SectionCard>;

  return (
    <SectionCard title="Leih-Details" description="Pflege Klauseln hier — wird vom Daily-Cron gegen Auslauf-Datum und Mindesteinsätze geprüft.">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Leih-Start"><TextInput type="date" value={f.loan_start} onChange={e => setF({...f, loan_start: e.target.value})} /></Field>
        <Field label="Leih-Ende"><TextInput type="date" value={f.loan_end} onChange={e => setF({...f, loan_end: e.target.value})} /></Field>
        <Field label="Leihgebühr (€)"><NumberInput value={f.loan_fee_eur} onChange={e => setF({...f, loan_fee_eur: Number(e.target.value)})} /></Field>
        <Field label="Gehaltsanteil %"><NumberInput value={f.salary_contribution_pct} onChange={e => setF({...f, salary_contribution_pct: Number(e.target.value)})} /></Field>
        <Field label="Status">
          <Select value={f.loan_status} onChange={e => setF({...f, loan_status: e.target.value as LoanRow["loan_status"]})}>
            <option value="active">active</option><option value="returned">returned</option><option value="option_exercised">option_exercised</option><option value="recalled">recalled</option>
          </Select>
        </Field>
        <Field label="Aktuelle Einsätze"><NumberInput value={f.appearances_count} onChange={e => setF({...f, appearances_count: Number(e.target.value)})} /></Field>
        <div className="col-span-2 border-t border-border pt-3 mt-1">
          <label className="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" checked={f.has_purchase_option} onChange={e => setF({...f, has_purchase_option: e.target.checked})} />
            Kaufoption vereinbart
          </label>
        </div>
        {f.has_purchase_option && (
          <>
            <Field label="Optionstyp">
              <Select value={f.option_type} onChange={e => setF({...f, option_type: e.target.value as OptionType})}>
                <option value="optional">Optional</option><option value="obligatory">Pflichtkauf</option>
              </Select>
            </Field>
            <Field label="Optionspreis (€)"><NumberInput value={f.option_price_eur} onChange={e => setF({...f, option_price_eur: Number(e.target.value)})} /></Field>
            <Field label="Optionsfrist"><TextInput type="date" value={f.option_deadline} onChange={e => setF({...f, option_deadline: e.target.value})} /></Field>
            <Field label="Mindesteinsätze (für Pflichtkauf-Trigger)" hint="Wenn appearances_count ≥ dies → Alert"><NumberInput value={f.min_appearances} onChange={e => setF({...f, min_appearances: Number(e.target.value)})} /></Field>
          </>
        )}
        <div className="col-span-2">
          <Field label="Rückrufklausel"><Textarea value={f.recall_clause} onChange={e => setF({...f, recall_clause: e.target.value})} /></Field>
        </div>
      </div>
      <div className="mt-4 flex justify-end">
        <PrimaryButton onClick={() => saveMut.mutate()} disabled={saveMut.isPending}>Speichern</PrimaryButton>
      </div>
    </SectionCard>
  );
}

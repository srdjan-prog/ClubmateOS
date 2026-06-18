import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { PageHeader, SectionCard, AlertBanner } from "@/components/shared/Primitives";
import { players } from "@/lib/demo-data";
import { cn } from "@/lib/utils";
import { Check, Save, Plus, Trash2, Activity, Stethoscope, CalendarDays, FileText, History, ChevronDown } from "lucide-react";
import anatomyFront from "@/assets/anatomy-front.jpg";
import anatomyBack from "@/assets/anatomy-back.jpg";
import { actions, useStore } from "@/lib/store";
import { setTodayStatus, useAmpelByPlayer, type AmpelStatus } from "@/lib/medical-status";
import type { MedicalRecord } from "@/lib/types";

// Bidirektionale Verknüpfung Status ↔ Ampel (Medical Center / Medical Board / Player Dossier).
// rot = Akut, orange = Gym, gelb = Teilaktiv, grün = Return-to-Play / Abgeschlossen.
const STATUS_AKUT = "Akut";
const STATUS_GYM = "Gym";
const STATUS_TEILAKTIV = "Teilaktiv";
const STATUS_RTP = "Return-to-Play / Abgeschlossen";
const ampelToStatus = (a: AmpelStatus | null | undefined): string | null => {
  if (a === "red") return STATUS_AKUT;
  if (a === "orange") return STATUS_GYM;
  if (a === "yellow") return STATUS_TEILAKTIV;
  if (a === "green") return STATUS_RTP;
  return null;
};
const statusToAmpel = (s: string): AmpelStatus => {
  if (s === STATUS_AKUT) return "red";
  if (s === STATUS_GYM) return "orange";
  if (s === STATUS_TEILAKTIV) return "yellow";
  return "green"; // RTP / Abgeschlossen
};


export const Route = createFileRoute("/injury-intake")({
  head: () => ({ meta: [
    { title: "Verletzungsakte — FC Bayern OS" },
    { name: "description", content: "Strukturierte Verletzungs-/Krankheitsakte mit Körperregion, Diagnose, Reha-Verlauf und Physio-Behandlungen." },
  ]}),
  component: IntakePage,
});

type Region = { id: string; label: string; cx: number; cy: number; r: number; side: "front" | "back" };

// Anatomische Konvention: Vorderansicht — Spieler-LINKS = Betrachter-RECHTS (cx=57),
// Spieler-RECHTS = Betrachter-LINKS (cx=43). So leuchtet beim Klick auf den rechten Fuß
// des Spielers (Betrachter-LINKS) auch der rote Punkt auf dem rechten Fuß.
// Rückansicht: Spielerseiten stimmen mit Betrachterseiten überein.
const REGIONS: Region[] = [
  { id: "head",        label: "Kopf",          cx: 50, cy: 8,  r: 4.5, side: "front" },
  { id: "neck",        label: "Nacken",        cx: 50, cy: 15, r: 2.8, side: "front" },
  { id: "shoulder-l",  label: "Schulter L",    cx: 62, cy: 21, r: 3.2, side: "front" },
  { id: "shoulder-r",  label: "Schulter R",    cx: 38, cy: 21, r: 3.2, side: "front" },
  { id: "chest",       label: "Brust",         cx: 50, cy: 26, r: 4,   side: "front" },
  { id: "biceps-l",    label: "Bizeps L",      cx: 68, cy: 30, r: 2.6, side: "front" },
  { id: "biceps-r",    label: "Bizeps R",      cx: 32, cy: 30, r: 2.6, side: "front" },
  { id: "abs",         label: "Bauch",         cx: 50, cy: 36, r: 3.8, side: "front" },
  { id: "groin",       label: "Leiste",        cx: 50, cy: 46, r: 2.8, side: "front" },
  { id: "quad-l",      label: "Oberschenkel L",cx: 57, cy: 55, r: 3.2, side: "front" },
  { id: "quad-r",      label: "Oberschenkel R",cx: 43, cy: 55, r: 3.2, side: "front" },
  { id: "knee-l",      label: "Knie L",        cx: 57, cy: 67, r: 2.8, side: "front" },
  { id: "knee-r",      label: "Knie R",        cx: 43, cy: 67, r: 2.8, side: "front" },
  { id: "shin-l",      label: "Schienbein L",  cx: 57, cy: 78, r: 2.6, side: "front" },
  { id: "shin-r",      label: "Schienbein R",  cx: 43, cy: 78, r: 2.6, side: "front" },
  { id: "ankle-l",     label: "Sprunggelenk L",cx: 57, cy: 90, r: 2.4, side: "front" },
  { id: "ankle-r",     label: "Sprunggelenk R",cx: 43, cy: 90, r: 2.4, side: "front" },
  { id: "foot-l",      label: "Fuß L",         cx: 57, cy: 96, r: 2.4, side: "front" },
  { id: "foot-r",      label: "Fuß R",         cx: 43, cy: 96, r: 2.4, side: "front" },
  { id: "neck-b",      label: "HWS",           cx: 50, cy: 15, r: 2.8, side: "back" },
  { id: "upper-back",  label: "Oberer Rücken", cx: 50, cy: 25, r: 4,   side: "back" },
  { id: "lower-back",  label: "Lendenwirbel",  cx: 50, cy: 38, r: 4,   side: "back" },
  { id: "glute-l",     label: "Gesäß L",       cx: 43, cy: 46, r: 3.2, side: "back" },
  { id: "glute-r",     label: "Gesäß R",       cx: 57, cy: 46, r: 3.2, side: "back" },
  { id: "hamstring-l", label: "Hamstring L",   cx: 43, cy: 57, r: 3.4, side: "back" },
  { id: "hamstring-r", label: "Hamstring R",   cx: 57, cy: 57, r: 3.4, side: "back" },
  { id: "calf-l",      label: "Wade L",        cx: 43, cy: 76, r: 3,   side: "back" },
  { id: "calf-r",      label: "Wade R",        cx: 57, cy: 76, r: 3,   side: "back" },
  { id: "achilles-l",  label: "Achilles L",    cx: 43, cy: 88, r: 2,   side: "back" },
  { id: "achilles-r",  label: "Achilles R",    cx: 57, cy: 88, r: 2,   side: "back" },
];

const CATEGORIES = ["Verletzung", "Krankheit", "Überlastung", "Post-OP", "Sonstiges"];
const TYPES_BY_CATEGORY: Record<string, string[]> = {
  Verletzung: ["Muskelfaserriss", "Zerrung", "Prellung", "Fraktur", "Tendinopathie", "Knorpel", "Bänderriss", "Gehirnerschütterung"],
  Krankheit: ["URTI", "Magen-Darm", "Viral", "Fieber", "Sonstiges"],
  Überlastung: ["Muskelermüdung", "Gelenküberlastung", "Knochenstress"],
  "Post-OP": ["Rekonstruktion", "Arthroskopie", "Plattenentfernung"],
  Sonstiges: ["Sonstiges"],
};
const SEVERITIES = ["Minor (0-3 T)", "Leicht (4-7 T)", "Mittel (8-28 T)", "Schwer (>28 T)"];
const CONTEXTS = ["Spiel", "Training", "Außerhalb", "Unbekannt"];
const MECHANISMS = ["Kontakt", "Non-Kontakt", "Überlastung", "Rezidiv"];
const STATUSES = [STATUS_AKUT, STATUS_GYM, STATUS_TEILAKTIV, STATUS_RTP];

type Treatment = { id: string; date: string; therapist: string; modality: string; duration: number; notes: string };
const initialTreatments: Treatment[] = [
  { id: "t1", date: "2026-05-20", therapist: "Dr. Müller",  modality: "Manuelle Therapie", duration: 45, notes: "Mobilisation, Triggerpunkt-Behandlung" },
  { id: "t2", date: "2026-05-22", therapist: "S. Becker",   modality: "Ultraschall + Lymphdrainage", duration: 30, notes: "Schwellung rückläufig" },
  { id: "t3", date: "2026-05-24", therapist: "M. Hoffmann", modality: "Aktive Rehabilitation", duration: 60, notes: "Stabilisationsübungen, Beweglichkeit +10°" },
  { id: "t4", date: "2026-05-26", therapist: "Dr. Müller",  modality: "Krafttraining isometrisch", duration: 45, notes: "Schmerzfrei bei 70% Last" },
];

function BodySvg({ side, selected, onSelect }: { side: "front" | "back"; selected: string | null; onSelect: (id: string | null) => void }) {
  const regions = REGIONS.filter(r => r.side === side);
  const img = side === "front" ? anatomyFront : anatomyBack;
  return (
    <div className="relative w-full overflow-hidden rounded-xl bg-[#06122a] ring-1 ring-cyan-400/20 shadow-[0_0_60px_-20px_rgba(34,211,238,0.35)]">
      <img
        src={img}
        alt={side === "front" ? "Anatomie Vorderseite" : "Anatomie Rückseite"}
        loading="lazy"
        width={1024}
        height={1024}
        className="block w-full h-auto select-none pointer-events-none"
        draggable={false}
      />
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 w-full h-full select-none">
        {regions.map(r => {
          const isSel = selected === r.id;
          return (
            <g key={r.id} className="cursor-pointer" onClick={() => onSelect(isSel ? null : r.id)}>
              <circle
                cx={r.cx} cy={r.cy} r={r.r}
                fill={isSel ? "rgba(244,63,94,0.75)" : "rgba(56,189,248,0.18)"}
                stroke={isSel ? "rgb(244,63,94)" : "rgba(56,189,248,0.7)"}
                strokeWidth={0.35}
                className="transition-all hover:fill-cyan-300/40"
              />
              {isSel && (
                <>
                  <circle cx={r.cx} cy={r.cy} r={r.r + 1.6} fill="none" stroke="rgb(244,63,94)" strokeWidth={0.3} opacity={0.8} />
                  <circle cx={r.cx} cy={r.cy} r={r.r + 3.2} fill="none" stroke="rgb(244,63,94)" strokeWidth={0.2} opacity={0.4}>
                    <animate attributeName="r" from={r.r + 1.6} to={r.r + 4.5} dur="1.8s" repeatCount="indefinite" />
                    <animate attributeName="opacity" from="0.7" to="0" dur="1.8s" repeatCount="indefinite" />
                  </circle>
                </>
              )}
              <title>{r.label}</title>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

type FormSnapshot = {
  selected: string | null;
  category: string;
  type: string;
  side: "L" | "R" | "Bilateral" | "N/A" | "";
  severity: string;
  context: string;
  mechanism: string;
  status: string;
  date: string;
  expectedReturn: string;
  recurrence: boolean;
  diagnosis: string;
  plan: string;
  imaging: string;
  notes: string;
  responsiblePhysician: string;
  physiotherapist: string;
  treatments: Treatment[];
};
const EMPTY_FORM: FormSnapshot = {
  selected: null, category: "", type: "", side: "", severity: "", context: "",
  mechanism: "", status: "", date: "", expectedReturn: "", recurrence: false,
  diagnosis: "", plan: "", imaging: "", notes: "", responsiblePhysician: "",
  physiotherapist: "", treatments: [],
};
const SNAPSHOT_MARKER = "<<<INTAKE_JSON>>>";

function IntakePage() {
  const [playerId, setPlayerId] = useState<string>(players[0].id);
  const [selected, setSelected] = useState<string | null>(EMPTY_FORM.selected);
  const [category, setCategory] = useState(EMPTY_FORM.category);
  const [type, setType] = useState(EMPTY_FORM.type);
  const [side, setSide] = useState<FormSnapshot["side"]>(EMPTY_FORM.side);
  const [severity, setSeverity] = useState(EMPTY_FORM.severity);
  const [context, setContext] = useState(EMPTY_FORM.context);
  const [mechanism, setMechanism] = useState(EMPTY_FORM.mechanism);
  const [status, setStatus] = useState(EMPTY_FORM.status);
  const [date, setDate] = useState(EMPTY_FORM.date);
  const [expectedReturn, setExpectedReturn] = useState(EMPTY_FORM.expectedReturn);
  const [recurrence, setRecurrence] = useState(EMPTY_FORM.recurrence);
  const [diagnosis, setDiagnosis] = useState(EMPTY_FORM.diagnosis);
  const [plan, setPlan] = useState(EMPTY_FORM.plan);
  const [imaging, setImaging] = useState(EMPTY_FORM.imaging);
  const [notes, setNotes] = useState(EMPTY_FORM.notes);
  const [responsiblePhysician, setResponsiblePhysician] = useState(EMPTY_FORM.responsiblePhysician);
  const [physiotherapist, setPhysiotherapist] = useState(EMPTY_FORM.physiotherapist);
  const [treatments, setTreatments] = useState<Treatment[]>(EMPTY_FORM.treatments);
  const [saved, setSaved] = useState(false);
  const [viewingRecordId, setViewingRecordId] = useState<string | null>(null);

  const applySnapshot = (f: FormSnapshot) => {
    setSelected(f.selected); setCategory(f.category); setType(f.type); setSide(f.side);
    setSeverity(f.severity); setContext(f.context); setMechanism(f.mechanism); setStatus(f.status);
    setDate(f.date); setExpectedReturn(f.expectedReturn); setRecurrence(f.recurrence);
    setDiagnosis(f.diagnosis); setPlan(f.plan); setImaging(f.imaging); setNotes(f.notes);
    setResponsiblePhysician(f.responsiblePhysician); setPhysiotherapist(f.physiotherapist);
    setTreatments(f.treatments);
  };

  const player = useMemo(() => players.find(p => p.id === playerId)!, [playerId]);
  const regionLabel = REGIONS.find(r => r.id === selected)?.label ?? "—";
  const { addMedicalRecord } = actions;
  const { medical } = useStore();
  const playerHistory = useMemo(
    () => medical.filter(m => m.playerId === playerId),
    [medical, playerId],
  );
  const startNewRecord = () => {
    applySnapshot(EMPTY_FORM);
    setViewingRecordId(null);
    setSavedSignature(null);
    setHistoryOpen(false);
  };
  const handleDeleteRecord = () => {
    if (!viewingRecordId) return;
    if (!confirm("Diese Verletzungsakte wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.")) return;
    actions.removeMedicalRecord(viewingRecordId);
    applySnapshot(EMPTY_FORM);
    setViewingRecordId(null);
  };
  const [historyOpen, setHistoryOpen] = useState(false);

  // Beim Spielerwechsel: leeres Formular. Verhindert Übernahme alter Eingaben.
  useEffect(() => {
    applySnapshot(EMPTY_FORM);
    setViewingRecordId(null);
    setHistoryOpen(false);
  }, [playerId]);

  const loadHistoryRecord = (rec: MedicalRecord) => {
    setHistoryOpen(false);
    setViewingRecordId(rec.id);
    // 1) Bevorzugt: vollständiger JSON-Snapshot.
    const idx = rec.notes.indexOf(SNAPSHOT_MARKER);
    if (idx >= 0) {
      try {
        const json = rec.notes.slice(idx + SNAPSHOT_MARKER.length);
        const snap = JSON.parse(json) as FormSnapshot;
        applySnapshot({ ...EMPTY_FORM, ...snap });
        return;
      } catch { /* fall through */ }
    }
    // 2) Fallback: strukturierte Zeilen aus fullNotes parsen.
    const lines = rec.notes.split("\n");
    const find = (re: RegExp) => {
      for (const l of lines) { const m = l.match(re); if (m) return m[1].trim(); }
      return "";
    };
    const catType = find(/^Kategorie:\s*(.+)$/);
    const [parsedCat, parsedType] = catType.includes("/")
      ? catType.split("/").map(s => s.trim())
      : [catType, ""];
    const kontextMech = find(/^Kontext:\s*(.+)$/);
    const [parsedCtx, parsedMechFull] = kontextMech.includes("·")
      ? kontextMech.split("·").map(s => s.trim())
      : [kontextMech, ""];
    const parsedMech = parsedMechFull.replace(/^Mechanismus:\s*/, "").replace(/\s*·\s*Rezidiv$/, "").trim();
    const parsedRecurrence = /·\s*Rezidiv\b/.test(kontextMech);
    const treatBlock = rec.notes.split("\nBehandlungen:\n")[1] ?? "";
    const parsedTreatments: Treatment[] = treatBlock
      ? treatBlock.split("\n").filter(l => l.startsWith("•")).map((l, i) => {
          const parts = l.replace(/^•\s*/, "").split("·").map(s => s.trim());
          const [d = "", th = "", mod = "", durStr = "", ...rest] = parts;
          const durMatch = durStr.match(/(\d+)/);
          const notesPart = (rest.join(" ").match(/—\s*(.+)$/) || durStr.match(/—\s*(.+)$/) || [])[1] ?? "";
          return { id: `t-h${i}`, date: d, therapist: th, modality: mod, duration: durMatch ? Number(durMatch[1]) : 0, notes: notesPart };
        })
      : [];
    const statusBack: Record<MedicalRecord["status"], string> = {
      open: STATUS_AKUT, monitoring: STATUS_TEILAKTIV, rehab: STATUS_TEILAKTIV,
      return_to_play: STATUS_RTP, cleared: STATUS_RTP, closed: STATUS_RTP,
    };
    applySnapshot({
      ...EMPTY_FORM,
      category: parsedCat,
      type: parsedType || (rec.condition.split("—")[0] ?? "").trim(),
      severity: find(/^Schweregrad:\s*(.+)$/),
      context: parsedCtx,
      mechanism: parsedMech,
      recurrence: parsedRecurrence,
      physiotherapist: find(/^Physiotherapeut:\s*(.+)$/),
      imaging: find(/^Bildgebung:\s*(.+)$/),
      plan: find(/^Behandlungsplan:\s*(.+)$/),
      notes: find(/^Notizen:\s*(.+)$/),
      diagnosis: (rec.condition.split("—")[1] ?? rec.condition).trim(),
      date: rec.startDate,
      expectedReturn: rec.expectedReturn ?? "",
      responsiblePhysician: rec.clinician,
      status: statusBack[rec.status] ?? "",
      treatments: parsedTreatments,
    });
  };



  // Bidirektionale Sync: Ampel (Medical Center / Board) → Status der Akte.
  // Hinweis: Keine automatische Ampel→Status-Sync mehr — das Formular bleibt
  // beim Spielerwechsel leer. Status wird nur vom User gesetzt und propagiert
  // dann via handleStatusChange einseitig zur Ampel (Center/Board/Dossier).
  const _ampelByPlayer = useAmpelByPlayer();
  void _ampelByPlayer;
  const lastSyncedRef = useRef<AmpelStatus | null>(null);

  // Status → Ampel (sofort, ohne Save). Aktualisiert Medical Center, Board, Player Dossier.
  const handleStatusChange = (next: string) => {
    setStatus(next);
    if (!next) return;
    const ampel = statusToAmpel(next);
    lastSyncedRef.current = ampel;
    setTodayStatus(playerId, ampel);
  };

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [savedSignature, setSavedSignature] = useState<string | null>(null);
  const currentSignature = JSON.stringify({
    playerId, selected, category, type, side, severity, context, mechanism, status,
    date, expectedReturn, recurrence, diagnosis, plan, imaging, notes,
    responsiblePhysician, physiotherapist, treatments,
  });
  const alreadySaved = savedSignature === currentSignature;

  const handleSave = () => {
    if (!selected) return;
    if (alreadySaved) return; // Doppelspeichern verhindern.
    const sideSuffix = side === "L" ? " links" : side === "R" ? " rechts" : side === "Bilateral" ? " beidseits" : "";
    const statusMap: Record<string, MedicalRecord["status"]> = {
      [STATUS_AKUT]: "open",
      [STATUS_GYM]: "rehab",
      [STATUS_TEILAKTIV]: "rehab",
      [STATUS_RTP]: "return_to_play",
    };
    const treatmentsBlock = treatments.length
      ? "\n\nBehandlungen:\n" + treatments.map(t =>
          `• ${t.date} · ${t.therapist} · ${t.modality} · ${t.duration} min${t.notes ? ` — ${t.notes}` : ""}`,
        ).join("\n")
      : "";
    const fullNotes = [
      `Kategorie: ${category} / ${type}`,
      `Schweregrad: ${severity}`,
      `Kontext: ${context} · Mechanismus: ${mechanism}${recurrence ? " · Rezidiv" : ""}`,
      `Physiotherapeut: ${physiotherapist}`,
      imaging ? `Bildgebung: ${imaging}` : "",
      `Behandlungsplan: ${plan}`,
      notes ? `Notizen: ${notes}` : "",
    ].filter(Boolean).join("\n") + treatmentsBlock;
    const snapshot: FormSnapshot = {
      selected, category, type, side, severity, context, mechanism, status,
      date, expectedReturn, recurrence, diagnosis, plan, imaging, notes,
      responsiblePhysician, physiotherapist, treatments,
    };
    const notesWithSnapshot = `${fullNotes}\n\n${SNAPSHOT_MARKER}${JSON.stringify(snapshot)}`;

    addMedicalRecord({
      playerId,
      condition: `${type} — ${diagnosis.slice(0, 120)}`,
      bodyArea: `${regionLabel}${sideSuffix}`,
      startDate: date,
      expectedReturn: expectedReturn || undefined,
      status: statusMap[status] ?? "open",
      clinician: responsiblePhysician,
      notes: notesWithSnapshot,
      visibility: "medical_only",
    });
    if (status) setTodayStatus(playerId, statusToAmpel(status));
    setSavedSignature(currentSignature);
    setConfirmOpen(true);
    setSaved(true);
  };




  // Recovery timeline — daily pain score 0..10 with color-coded bars (red→amber→green)
  const recovery = useMemo(() => Array.from({ length: 28 }).map((_, i) => {
    const start = 9.5;
    const end = 1.2;
    const v = start - (start - end) * Math.min(1, i / 27) + Math.sin(i * 0.7) * 0.4;
    return Math.max(0.5, Math.min(10, v));
  }), []);

  const addTreatment = () => setTreatments(prev => [
    ...prev,
    { id: `t${prev.length + 1}`, date: new Date().toISOString().slice(0,10), therapist: physiotherapist, modality: "Manuelle Therapie", duration: 30, notes: "" },
  ]);
  const updateTreatment = (id: string, patch: Partial<Treatment>) =>
    setTreatments(prev => prev.map(t => t.id === id ? { ...t, ...patch } : t));
  const removeTreatment = (id: string) => setTreatments(prev => prev.filter(t => t.id !== id));

  return (
    <>
      
      <PageHeader
        title="Verletzungsakte"
        description="Vollständige Erfassung: Diagnose, Lokalisation, Reha-Verlauf und Physio-Behandlungen."
        actions={
          <select
            value={playerId}
            onChange={e => setPlayerId(e.target.value)}
            className="px-3 py-1.5 text-sm rounded-md border border-border bg-surface"
          >
            {players.map(p => (
              <option key={p.id} value={p.id}>#{p.squadNumber} {p.firstName} {p.lastName}</option>
            ))}
          </select>
        }
      />
      <AlertBanner tone="warning">Einträge sind ausschließlich für autorisierte medizinische Rollen sichtbar (DSGVO-konform).</AlertBanner>

      {saved && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 px-4 py-3 text-sm flex items-center gap-2">
          <Check className="h-4 w-4" /> Verletzungsakte gespeichert für {player.firstName} {player.lastName} · {regionLabel} · {category} / {type}.
        </div>
      )}

      {/* Hero akte */}
      <div className="rounded-xl border border-border bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 text-slate-100 p-5 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-[10px] uppercase tracking-[0.3em] text-sky-300/80">Verletzungsakte</div>
            <div className="flex items-center gap-3 mt-1">
              <div className="text-lg font-semibold px-1">
                #{player.squadNumber} {player.firstName} {player.lastName}
              </div>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setHistoryOpen(o => !o)}
                  className="inline-flex items-center gap-1 text-[11px] px-2 py-1 rounded-md border border-slate-700 bg-slate-800/60 text-slate-200 hover:bg-slate-800"
                >
                  <History className="h-3 w-3" /> Historie
                  <span className="ml-1 inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded bg-sky-500/20 text-sky-200 text-[10px]">
                    {playerHistory.length}
                  </span>
                  <ChevronDown className="h-3 w-3" />
                </button>
                {historyOpen && (
                  <div className="absolute z-30 mt-1 left-0 w-80 max-h-72 overflow-y-auto rounded-md border border-slate-700 bg-slate-900 shadow-xl">
                    <button
                      onClick={startNewRecord}
                      className="w-full text-left px-3 py-2 text-xs text-emerald-200 hover:bg-slate-800 border-b border-slate-800 flex items-center gap-1.5 font-medium"
                    >
                      <Plus className="h-3 w-3" /> Neue Verletzungsakte erstellen
                    </button>
                    {playerHistory.length === 0 ? (
                      <div className="px-3 py-2 text-xs text-slate-400">Keine früheren Akten.</div>
                    ) : playerHistory.map(rec => (
                      <button
                        key={rec.id}
                        onClick={() => loadHistoryRecord(rec)}
                        className="w-full text-left px-3 py-2 text-xs text-slate-200 hover:bg-slate-800 border-b border-slate-800 last:border-b-0"
                      >
                        <div className="font-medium truncate">{rec.condition}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          {rec.startDate} · {rec.bodyArea} · {rec.status}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <span className="text-xs text-slate-400">{player.position} · {category} / {type}</span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-wider text-slate-400">Status</div>
            <select value={status} onChange={e => handleStatusChange(e.target.value)} className="bg-sky-500/15 border border-sky-400/30 text-sky-200 text-xs rounded-md px-2 py-1 mt-1">
              <option value="" className="bg-slate-900">—</option>
              {STATUSES.map(s => <option key={s} value={s} className="bg-slate-900">{s}</option>)}
            </select>
          </div>
        </div>

        <div className="grid lg:grid-cols-[1.4fr_1fr] gap-6">
          {/* Left: dense metadata grid */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
            <DarkField label="Kategorie">
              <DarkSelect value={category} onChange={v => { setCategory(v); setType(""); }} options={CATEGORIES} />
            </DarkField>
            <DarkField label="Art der Verletzung">
              <DarkSelect value={type} onChange={setType} options={TYPES_BY_CATEGORY[category]} />
            </DarkField>
            <DarkField label="Lokalisation">
              <div className="text-slate-100 font-medium">{regionLabel}</div>
            </DarkField>
            <DarkField label="Seite">
              <div className="flex gap-1">
                {(["L","R","Bilateral","N/A"] as const).map(s => (
                  <button key={s} onClick={() => setSide(s)} className={cn("flex-1 text-[11px] px-2 py-1 rounded border", side === s ? "bg-sky-500 border-sky-400 text-white" : "border-slate-700 text-slate-300 hover:bg-slate-800")}>{s}</button>
                ))}
              </div>
            </DarkField>
            <DarkField label="Datum Vorfall">
              <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full bg-slate-800/60 border border-slate-700 rounded px-2 py-1 text-slate-100" />
            </DarkField>
            <DarkField label="Erwartete Rückkehr">
              <input type="date" value={expectedReturn} onChange={e => setExpectedReturn(e.target.value)} className="w-full bg-slate-800/60 border border-slate-700 rounded px-2 py-1 text-slate-100" />
            </DarkField>
            <DarkField label="Schweregrad">
              <DarkSelect value={severity} onChange={setSeverity} options={SEVERITIES} />
            </DarkField>
            <DarkField label="Kontext">
              <DarkSelect value={context} onChange={setContext} options={CONTEXTS} />
            </DarkField>
            <DarkField label="Mechanismus">
              <DarkSelect value={mechanism} onChange={setMechanism} options={MECHANISMS} />
            </DarkField>
            <DarkField label="Rezidiv">
              <label className="inline-flex items-center gap-2 text-slate-200 text-xs">
                <input type="checkbox" checked={recurrence} onChange={e => setRecurrence(e.target.checked)} />
                Rezidiv einer früheren Verletzung
              </label>
            </DarkField>
            <DarkField label="Arzt" >
              <input value={responsiblePhysician} onChange={e => setResponsiblePhysician(e.target.value)} className="w-full bg-slate-800/60 border border-slate-700 rounded px-2 py-1 text-slate-100" />
            </DarkField>
            <DarkField label="Physiotherapeut">
              <input value={physiotherapist} onChange={e => setPhysiotherapist(e.target.value)} className="w-full bg-slate-800/60 border border-slate-700 rounded px-2 py-1 text-slate-100" />
            </DarkField>
            <DarkField label="Diagnose" full>
              <textarea value={diagnosis} onChange={e => setDiagnosis(e.target.value)} rows={2} className="w-full bg-slate-800/60 border border-slate-700 rounded px-2 py-1 text-slate-100" />
            </DarkField>
            <DarkField label="Bildgebung" full>
              <input value={imaging} onChange={e => setImaging(e.target.value)} className="w-full bg-slate-800/60 border border-slate-700 rounded px-2 py-1 text-slate-100" />
            </DarkField>
            <DarkField label="Behandlungsplan" full>
              <textarea value={plan} onChange={e => setPlan(e.target.value)} rows={3} className="w-full bg-slate-800/60 border border-slate-700 rounded px-2 py-1 text-slate-100" />
            </DarkField>
          </div>

          {/* Right: anatomy front + back */}
          <div className="grid grid-cols-2 gap-2">
            {(["front","back"] as const).map(s => (
              <div key={s} className="rounded-lg bg-slate-950/50 border border-slate-700/60 p-2">
                <div className="text-[9px] uppercase tracking-[0.25em] text-slate-400 text-center mb-1">{s === "front" ? "Anterior" : "Posterior"}</div>
                <BodySvg side={s} selected={selected} onSelect={setSelected} />
              </div>
            ))}
            <div className="col-span-2">
              <div className="text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">Region wählen</div>
              <div className="flex flex-wrap gap-1 max-h-32 overflow-y-auto">
                {REGIONS.map(r => (
                  <button key={`${r.side}-${r.id}`} onClick={() => setSelected(selected === r.id ? null : r.id)}
                    className={cn("text-[10px] px-1.5 py-0.5 rounded border",
                      selected === r.id ? "bg-rose-500 border-rose-400 text-white" : "border-slate-700 text-slate-300 hover:bg-slate-800")}>
                    {r.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {viewingRecordId && (
        <div className="rounded-md border border-sky-500/30 bg-sky-500/10 text-sky-800 dark:text-sky-200 px-4 py-2 text-xs flex items-center justify-between">
          <span>Historische Akte angezeigt — Felder sind aus gespeichertem Eintrag geladen.</span>
          <button
            onClick={() => { applySnapshot(EMPTY_FORM); setViewingRecordId(null); }}
            className="text-xs px-2 py-1 rounded-md border border-sky-400/40 hover:bg-sky-500/20"
          >
            Neue Akte
          </button>
        </div>
      )}


      {/* Recovery timeline */}
      <SectionCard
        title="Medizinischer Status"
        description="Schmerz- & Funktionsverlauf (28 Tage). Rot = akut, Gelb = Übergang, Grün = beschwerdefrei."
        
      >
        <div className="flex items-end gap-1 h-40">
          {recovery.map((v, i) => {
            const color = v > 7 ? "bg-rose-500" : v > 4 ? "bg-amber-400" : v > 2 ? "bg-lime-400" : "bg-emerald-500";
            return (
              <div key={i} className="flex-1 flex flex-col items-center justify-end" title={`Tag ${i+1}: ${v.toFixed(1)}/10`}>
                <div className={cn("w-full rounded-t", color)} style={{ height: `${v * 10}%` }} />
              </div>
            );
          })}
        </div>
        <div className="flex justify-between text-[10px] text-muted-foreground mt-2">
          <span>Tag 1 (Vorfall)</span>
          <span>Tag 14</span>
          <span>Heute · {(recovery[recovery.length - 1]).toFixed(1)}/10</span>
        </div>
      </SectionCard>

      {/* Physio treatments */}
      <SectionCard
        title="Physio Behandlungen"
        description="Vollständiges Behandlungsprotokoll mit Therapeut, Modalität und Notizen."
        
        actions={
          <button onClick={addTreatment} className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-md bg-primary text-primary-foreground hover:bg-primary/90">
            <Plus className="h-3 w-3" /> Behandlung
          </button>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="text-[10px] uppercase tracking-wider text-muted-foreground border-b border-border">
              <tr>
                <th className="text-left py-2 pr-2">Datum</th>
                <th className="text-left py-2 pr-2">Therapeut</th>
                <th className="text-left py-2 pr-2">Modalität</th>
                <th className="text-left py-2 pr-2">Dauer (min)</th>
                <th className="text-left py-2 pr-2">Notizen</th>
                <th className="w-8" />
              </tr>
            </thead>
            <tbody>
              {treatments.map(t => (
                <tr key={t.id} className="border-b border-border/50">
                  <td className="py-1.5 pr-2"><input type="date" value={t.date} onChange={e => updateTreatment(t.id, { date: e.target.value })} className="bg-transparent border border-border rounded px-1.5 py-0.5" /></td>
                  <td className="py-1.5 pr-2"><input value={t.therapist} onChange={e => updateTreatment(t.id, { therapist: e.target.value })} className="bg-transparent border border-border rounded px-1.5 py-0.5 w-32" /></td>
                  <td className="py-1.5 pr-2"><input value={t.modality} onChange={e => updateTreatment(t.id, { modality: e.target.value })} className="bg-transparent border border-border rounded px-1.5 py-0.5 w-44" /></td>
                  <td className="py-1.5 pr-2"><input type="number" value={t.duration} onChange={e => updateTreatment(t.id, { duration: Number(e.target.value) })} className="bg-transparent border border-border rounded px-1.5 py-0.5 w-16" /></td>
                  <td className="py-1.5 pr-2"><input value={t.notes} onChange={e => updateTreatment(t.id, { notes: e.target.value })} className="bg-transparent border border-border rounded px-1.5 py-0.5 w-full" /></td>
                  <td><button onClick={() => removeTreatment(t.id)} className="p-1 text-muted-foreground hover:text-rose-500"><Trash2 className="h-3.5 w-3.5" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Notes & save */}
      <SectionCard title="Zusätzliche klinische Notizen" >
        <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} className="w-full text-sm rounded-md border border-border bg-background px-2 py-1.5" placeholder="Weitere Beobachtungen, Konsile, Abstimmungen mit dem Trainerteam…" />
        <div className="mt-4 flex items-center justify-between gap-2 flex-wrap">
          <Link to="/medical" className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1"><CalendarDays className="h-3 w-3" /> Zurück zum Medical-Board</Link>
          <div className="flex items-center gap-2">
            {viewingRecordId && (
              <button
                onClick={handleDeleteRecord}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-sm font-medium border border-rose-500/40 text-rose-600 dark:text-rose-300 hover:bg-rose-500/10"
              >
                <Trash2 className="h-3.5 w-3.5" /> Verletzungsakte löschen
              </button>
            )}
            <button
              onClick={handleSave}
              disabled={!selected || alreadySaved}
              className={cn("inline-flex items-center gap-1.5 px-4 py-2 rounded-md text-sm font-medium",
                selected && !alreadySaved ? "bg-primary text-primary-foreground hover:bg-primary/90" : "bg-muted text-muted-foreground cursor-not-allowed")}
            >
              <Save className="h-3.5 w-3.5" /> {alreadySaved ? "Bereits gespeichert" : "Verletzungsakte speichern"}
            </button>
          </div>
        </div>
      </SectionCard>

      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-md rounded-xl border border-border bg-background p-6 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Check className="h-5 w-5" />
              </div>
              <div>
                <div className="font-semibold text-base">Verletzungsakte gespeichert</div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {player.firstName} {player.lastName} · {regionLabel} · {category || "—"}{type ? ` / ${type}` : ""}
                </div>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-4">
              Der Eintrag wurde gespeichert und ist im Player Dossier sowie in der Historie sichtbar.
              Um eine erneute, doppelte Speicherung zu verhindern, ist der Speichern-Button deaktiviert, bis Sie Felder ändern.
            </p>
            <div className="mt-5 flex justify-end">
              <button
                onClick={() => { setConfirmOpen(false); setSaved(false); }}
                className="px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90"
              >
                OK, verstanden
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function DarkField({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) {
  return (
    <div className={full ? "col-span-2" : ""}>
      <div className="text-[9px] uppercase tracking-[0.2em] text-slate-400 mb-1">{label}</div>
      {children}
    </div>
  );
}

function DarkSelect({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: string[] }) {
  const opts = options ?? [];
  return (
    <select value={value} onChange={e => onChange(e.target.value)} className="w-full bg-slate-800/60 border border-slate-700 rounded px-2 py-1 text-slate-100 text-sm">
      <option value="" className="bg-slate-900">—</option>
      {opts.map(o => <option key={o} value={o} className="bg-slate-900">{o}</option>)}
    </select>
  );
}


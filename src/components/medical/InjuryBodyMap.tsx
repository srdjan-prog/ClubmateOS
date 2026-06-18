import { SectionCard } from "@/components/shared/Primitives";
import { useStore } from "@/lib/store";
import bodyImg from "@/assets/body-front-back-green.jpg";
import type { Player } from "@/lib/types";
import { useAmpelByPlayer } from "@/lib/medical-status";

type Marker = { x: number; y: number; label: string };

// Map keywords in bodyArea/condition → marker position on the image (percent).
// Front figure ~x: 27%, Back figure ~x: 73%. Y from 8% (head) to 96% (feet).
const FRONT_X = 27;
const BACK_X = 73;

function locate(text: string): Marker | null {
  const t = text.toLowerCase();
  const back = /(rücken|back|gesäß|glute|wade hinten|ischio|hamstring|nacken|schulterblatt)/.test(t);
  const left = /(links|left|linker|linke|linkes)/.test(t);
  const right = /(rechts|right|rechter|rechte|rechtes)/.test(t);
  const side = left ? -4 : right ? 4 : 0;
  const xBase = back ? BACK_X : FRONT_X;
  const x = xBase + side;

  let y: number | null = null;
  if (/(kopf|head|stirn)/.test(t)) y = 12;
  else if (/(nacken|hals|neck)/.test(t)) y = 18;
  else if (/(schulter|shoulder|deltoid)/.test(t)) y = 24;
  else if (/(brust|chest|pectoral)/.test(t)) y = 30;
  else if (/(oberarm|biceps|triceps)/.test(t)) y = 32;
  else if (/(rippe|rib|flanke)/.test(t)) y = 36;
  else if (/(rücken|back|lwk|bws)/.test(t)) y = 38;
  else if (/(bauch|abdom|core)/.test(t)) y = 42;
  else if (/(ellbogen|elbow|unterarm|forearm|handgelenk|wrist|hand)/.test(t)) y = 46;
  else if (/(hüfte|hip|leiste|groin|adduktor)/.test(t)) y = 50;
  else if (/(gesäß|glute|po)/.test(t)) y = 54;
  else if (/(oberschenkel|quadri|hamstring|ischio|thigh)/.test(t)) y = 62;
  else if (/(knie|knee|patella|meniskus|kreuzband|acl|mcl)/.test(t)) y = 72;
  else if (/(wade|calf|schienbein|shin|tibia|achilles)/.test(t)) y = 82;
  else if (/(knöchel|sprunggelenk|ankle|fuß|foot|zeh|toe)/.test(t)) y = 92;

  if (y == null) return null;
  return { x, y, label: text };
}

export function InjuryBodyMap({ player }: { player: Player }) {
  const { medical } = useStore();
  const ampelByPlayer = useAmpelByPlayer();
  const ampel = ampelByPlayer[player.id] ?? null;
  // Active injury = red ampel. Yellow/orange = recovering (still red dot). Green or no status = healed (purple history).
  const isActive = ampel === "red" || ampel === "orange" || ampel === "yellow";
  const dotClass = isActive
    ? "bg-red-500 ring-2 ring-red-300/70 shadow-[0_0_12px_rgba(239,68,68,0.9)] animate-pulse"
    : "bg-purple-500 ring-2 ring-purple-300/70 shadow-[0_0_10px_rgba(168,85,247,0.8)]";
  const records = medical.filter(m => m.playerId === player.id);
  const markers = records
    .map(r => locate(`${r.bodyArea ?? ""} ${r.condition ?? ""}`))
    .filter((m): m is Marker => !!m);

  return (
    <SectionCard
      title="Verletzungshistorie — Körperkarte"
      description={`${player.firstName} ${player.lastName} · ${records.length} Eintrag/Einträge · ${isActive ? "roter Punkt = aktuelle Verletzung" : "lila Punkte = Verletzungshistorie"}`}
    >
      <div className="relative w-full overflow-hidden rounded-lg border border-border bg-[#0a0f1e]">
        <img
          src={bodyImg}
          alt={`Anatomische Körperkarte (vorne und hinten) für ${player.firstName} ${player.lastName}`}
          className="w-full h-auto block select-none"
          loading="lazy"
          width={1920}
          height={1080}
          draggable={false}
        />
        {markers.map((m, i) => (
          <span
            key={i}
            title={m.label}
            className="absolute -translate-x-1/2 -translate-y-1/2 group"
            style={{ left: `${m.x}%`, top: `${m.y}%` }}
          >
            <span className={`block h-3.5 w-3.5 rounded-full ${dotClass}`} />
            <span className="absolute left-1/2 top-full mt-1 -translate-x-1/2 whitespace-nowrap rounded bg-black/80 px-1.5 py-0.5 text-[10px] text-white opacity-0 group-hover:opacity-100 transition pointer-events-none">
              {m.label}
            </span>
          </span>
        ))}
        {markers.length === 0 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1 text-xs text-white/80">
            Keine Verletzungen in der Historie
          </div>
        )}
      </div>
      {records.length > 0 && (
        <ul className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
          {records.map(r => (
            <li key={r.id} className="flex items-start gap-2 rounded border border-border px-2 py-1.5">
              <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${isActive ? "bg-red-500" : "bg-purple-500"}`} />
              <div>
                <div className="font-medium">{r.condition}</div>
                <div className="text-muted-foreground">
                  {r.bodyArea} · seit {new Date(r.startDate).toLocaleDateString()}
                  {r.expectedReturn ? ` · Rückkehr ${new Date(r.expectedReturn).toLocaleDateString()}` : ""}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  );
}

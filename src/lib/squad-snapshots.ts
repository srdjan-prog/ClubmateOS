import { supabase } from "@/integrations/supabase/client";

export type SquadSnapshot = {
  id: string;
  snapshot_date: string;
  total_market_value_eur: number;
  avg_market_value_eur: number | null;
  squad_size: number | null;
  avg_age: number | null;
  homegrown_count: number | null;
  intl_players_count: number | null;
  source: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type SquadSnapshotInput = Omit<SquadSnapshot, "id" | "created_at" | "updated_at" | "avg_market_value_eur"> & {
  avg_market_value_eur?: number | null;
};

/** Verlauf — chronologisch aufsteigend, für Charts. */
export async function listSquadSnapshots(limit = 120): Promise<SquadSnapshot[]> {
  const { data, error } = await supabase
    .from("squad_snapshots")
    .select("*")
    .order("snapshot_date", { ascending: true })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as SquadSnapshot[];
}

/** Neuen Snapshot speichern (oder bestehenden für (date,source) überschreiben). */
export async function upsertSquadSnapshot(input: Partial<SquadSnapshotInput> & {
  total_market_value_eur: number;
  snapshot_date?: string;
  source?: string;
}): Promise<SquadSnapshot> {
  const row = {
    snapshot_date: input.snapshot_date ?? new Date().toISOString().slice(0, 10),
    source: input.source ?? "manual",
    total_market_value_eur: input.total_market_value_eur,
    avg_market_value_eur:
      input.avg_market_value_eur ??
      (input.squad_size && input.squad_size > 0
        ? Math.round(input.total_market_value_eur / input.squad_size)
        : null),
    squad_size: input.squad_size ?? null,
    avg_age: input.avg_age ?? null,
    homegrown_count: input.homegrown_count ?? null,
    intl_players_count: input.intl_players_count ?? null,
    notes: input.notes ?? null,
  };
  const { data, error } = await supabase
    .from("squad_snapshots")
    .upsert(row, { onConflict: "snapshot_date,source" })
    .select()
    .single();
  if (error) throw error;
  return data as SquadSnapshot;
}

/** Demo-Seed: 12 Monatsschnappschüsse mit realistischer Marktwert-Kurve (~900 Mio €). */
export async function seedSquadSnapshotsDemo() {
  const today = new Date();
  const rows: Partial<SquadSnapshotInput>[] = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
    const month = i;
    // Saisonale Schwankung: Sommerfenster (Juli/August) → Marktwert-Sprung
    const seasonal = (d.getMonth() === 6 || d.getMonth() === 7) ? 35_000_000 : 0;
    const base = 880_000_000 - month * 4_000_000 + seasonal + Math.round((Math.random() - 0.5) * 12_000_000);
    rows.push({
      snapshot_date: d.toISOString().slice(0, 10),
      source: "demo-seed",
      total_market_value_eur: base,
      squad_size: 26,
      avg_age: +(26.4 + (Math.random() - 0.5) * 0.6).toFixed(2),
      homegrown_count: 9,
      intl_players_count: 22,
      notes: "demo-seed",
    });
  }
  for (const r of rows) {
    await upsertSquadSnapshot(r as SquadSnapshotInput);
  }
  return { inserted: rows.length };
}

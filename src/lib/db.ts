// Generic Supabase data-access layer for the ClubMate app tables.
// Rows are stored with snake_case columns + jsonb for nested structures.
// We shallow-convert column names <-> camelCase so the frontend keeps using
// the same TS shapes it used with the in-memory demo data. jsonb values are
// already stored in their original (camelCase) shape, so we DO NOT recurse.
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

const toCamel = (s: string) => s.replace(/_([a-z0-9])/g, (_m, c) => c.toUpperCase());
const toSnake = (s: string) =>
  s.replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1_$2")
    .replace(/[\s-]+/g, "_")
    .toLowerCase();

export function camelizeRow<T = any>(row: Record<string, any>): T {
  const out: any = {};
  for (const k in row) out[toCamel(k)] = row[k];
  return out as T;
}

export function decamelizeRow(obj: Record<string, any>): Record<string, any> {
  const out: any = {};
  for (const k in obj) {
    if (obj[k] === undefined) continue;
    out[toSnake(k)] = obj[k];
  }
  return out;
}

export async function fetchTable<T = any>(
  table: string,
  opts?: { order?: string; ascending?: boolean },
): Promise<T[]> {
  let q = (supabase as any).from(table).select("*");
  if (opts?.order) q = q.order(opts.order, { ascending: opts.ascending ?? true });
  const { data, error } = await q;
  if (error) {
    console.error(`[db] fetch ${table}:`, error.message);
    return [];
  }
  return (data ?? []).map((r: any) => camelizeRow<T>(r));
}

// Write helpers — best-effort persistence. The caller keeps an optimistic
// in-memory copy, so a failed write (e.g. an extra optional field with no
// column) degrades gracefully instead of breaking the UI.
export async function insertRow(table: string, row: Record<string, any>) {
  const { error } = await (supabase as any).from(table).insert(decamelizeRow(row) as any);
  if (error) console.error(`[db] insert ${table}:`, error.message);
}

export async function upsertRow(table: string, row: Record<string, any>, onConflict?: string) {
  const { error } = await (supabase as any)
    .from(table)
    .upsert(decamelizeRow(row) as any, onConflict ? { onConflict } : undefined);
  if (error) console.error(`[db] upsert ${table}:`, error.message);
}

export async function updateRow(table: string, id: string, patch: Record<string, any>, idCol = "id") {
  const { error } = await (supabase as any).from(table).update(decamelizeRow(patch) as any).eq(idCol, id);
  if (error) console.error(`[db] update ${table}:`, error.message);
}

export async function deleteRow(table: string, id: string, idCol = "id") {
  const { error } = await (supabase as any).from(table).delete().eq(idCol, id);
  if (error) console.error(`[db] delete ${table}:`, error.message);
}

// Raw fetch: returns rows with column names exactly as stored (no camelizing).
// Used for the route-local datasets whose tables preserve the original literal
// keys verbatim, so components can consume rows unchanged.
export async function fetchTableRaw<T = any>(table: string): Promise<T[]> {
  const { data, error } = await (supabase as any).from(table).select("*");
  if (error) {
    console.error(`[db] fetch ${table}:`, error.message);
    return [];
  }
  return (data ?? []) as T[];
}

export function useTableRaw<T = any>(table: string): T[] {
  const [data, setData] = useState<T[]>([]);
  useEffect(() => {
    let alive = true;
    fetchTableRaw<T>(table).then((rows) => { if (alive) setData(rows); });
    return () => { alive = false; };
  }, [table]);
  return data;
}

// React hook: fetch a table once on mount. Provider-independent (no
// QueryClient needed) so it is safe to drop into any route/component.
export function useTable<T = any>(
  table: string,
  opts?: { order?: string; ascending?: boolean },
): { data: T[]; loading: boolean } {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let alive = true;
    fetchTable<T>(table, opts).then((rows) => {
      if (alive) {
        setData(rows);
        setLoading(false);
      }
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [table, opts?.order, opts?.ascending]);
  return { data, loading };
}

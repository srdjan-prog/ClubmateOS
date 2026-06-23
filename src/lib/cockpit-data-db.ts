// DB-backed hook for the C-level cockpit dimensions (previously a static array
// in cockpit-data.ts). Types/config (benchmarkColors, KpiRow, etc.) still come
// from cockpit-data.ts.
import { useTable } from "./db";
import type { CockpitDimension } from "./cockpit-data";

export const useDimensions = () => useTable<CockpitDimension>("cockpit_dimensions").data;

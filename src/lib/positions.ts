import type { Role } from "@/lib/role-context";
import type { Persona } from "@/lib/briefing-data";

// Job positions an account can hold. Drives the role-based dashboard widgets via
// POSITION_TO_ROLE and the Monday-Briefing persona via POSITION_TO_PERSONA.
// Shared by the auth context, the app shell, and settings.
export const POSITIONS = [
  "System Admin",
  "President / Owner",
  "General Manager",
  "CFO",
  "Chief Marketing / Sponsoring Officer",
  "Sporting Director",
  "Head Coach",
  "Assistant Coach",
  "Analyst",
  "Scout",
  "Medical Doctor",
  "Physiotherapist",
  "Academy Director",
  "Finance Officer",
  "Operations Manager",
  "Board Member",
  "Player",
  "Guardian",
] as const;

export type Position = (typeof POSITIONS)[number];

// Maps a job position to the dashboard role whose widgets it should see.
// Positions not listed fall back to "All".
export const POSITION_TO_ROLE: Partial<Record<Position, Role>> = {
  "Sporting Director": "Sporting Director",
  "Head Coach": "Head Coach",
  "Medical Doctor": "Medical Lead",
  Physiotherapist: "Medical Lead",
  "Operations Manager": "Operations",
};

export function roleForPosition(position?: string | null): Role {
  return (position && POSITION_TO_ROLE[position as Position]) || "All";
}

// Maps a job position to the Monday-Briefing persona it should default to.
// (Ported from the former employees-context; drives BriefingProvider on sign-in.)
export const POSITION_TO_PERSONA: Partial<Record<Position, Persona>> = {
  "President / Owner": "president",
  "General Manager": "president",
  "Chief Marketing / Sponsoring Officer": "president",
  "Board Member": "president",
  "Sporting Director": "sportdirector",
  "Head Coach": "sportdirector",
  CFO: "cfo",
  "Finance Officer": "cfo",
};

export function personaForPosition(position?: string | null): Persona | null {
  return (position && POSITION_TO_PERSONA[position as Position]) || null;
}

import type { Role } from "@/lib/role-context";

// Job positions an account can hold. Drives the role-based dashboard widgets via
// POSITION_TO_ROLE. Shared by the auth context, the app shell, and settings.
export const POSITIONS = [
  "System Admin",
  "General Manager",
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

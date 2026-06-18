import { createContext, useContext, useEffect, useState } from "react";

export type Role = "Sporting Director" | "Head Coach" | "Medical Lead" | "Operations" | "All";

export const ROLES: Role[] = ["All", "Sporting Director", "Head Coach", "Medical Lead", "Operations"];

const RoleContext = createContext<{ role: Role; setRole: (r: Role) => void }>({
  role: "All",
  setRole: () => {},
});

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState<Role>("All");
  useEffect(() => {
    const saved = (typeof window !== "undefined" && localStorage.getItem("clubos.role")) as Role | null;
    if (saved && ROLES.includes(saved)) setRole(saved);
  }, []);
  useEffect(() => {
    if (typeof window !== "undefined") localStorage.setItem("clubos.role", role);
  }, [role]);
  return <RoleContext.Provider value={{ role, setRole }}>{children}</RoleContext.Provider>;
}

export function useRole() {
  return useContext(RoleContext);
}

// Visibility per role: which dashboard widget keys each role cares about.
// "All" sees everything. Order is render priority.
export const ROLE_WIDGETS: Record<Role, string[]> = {
  All: ["alerts", "results", "training", "availability", "form", "nextOpponent", "travel", "academy", "load", "transfers", "birthdays", "tasks", "activity", "quick", "compliance"],
  "Sporting Director": ["alerts", "transfers", "results", "form", "academy", "tasks", "compliance", "activity"],
  "Head Coach": ["nextOpponent", "form", "availability", "results", "training", "load", "travel"],
  "Medical Lead": ["availability", "load", "training", "alerts", "tasks"],
  Operations: ["alerts", "travel", "compliance", "tasks", "results", "birthdays"],
};

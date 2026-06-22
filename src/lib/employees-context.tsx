import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useRole, type Role } from "@/lib/role-context";
import { fetchTable, insertRow, updateRow, deleteRow } from "@/lib/db";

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

export type Employee = {
  id: string;
  name: string;
  position: Position;
  password: string;
};

const DEFAULTS: Employee[] = [
  { id: "e1", name: "Max Eberl", position: "Sporting Director", password: "fcb" },
  { id: "e2", name: "Vincent Kompany", position: "Head Coach", password: "fcb" },
  { id: "e3", name: "Dr. Jochen Hahne", position: "Medical Doctor", password: "fcb" },
  { id: "e4", name: "Jan-Christian Dreesen", position: "General Manager", password: "fcb" },
  { id: "e5", name: "Admin User", position: "System Admin", password: "admin" },
];

const POSITION_TO_ROLE: Partial<Record<Position, Role>> = {
  "Sporting Director": "Sporting Director",
  "Head Coach": "Head Coach",
  "Medical Doctor": "Medical Lead",
  Physiotherapist: "Medical Lead",
  "Operations Manager": "Operations",
};

type Ctx = {
  employees: Employee[];
  activeId: string | null;
  active: Employee | null;
  addEmployee: (e: Omit<Employee, "id">) => void;
  removeEmployee: (id: string) => void;
  updateEmployee: (id: string, patch: Partial<Omit<Employee, "id">>) => void;
  login: (id: string, password: string) => boolean;
  logout: () => void;
};

const EmployeesContext = createContext<Ctx>({
  employees: [],
  activeId: null,
  active: null,
  addEmployee: () => {},
  removeEmployee: () => {},
  updateEmployee: () => {},
  login: () => false,
  logout: () => {},
});

const LS_EMP = "clubos.employees";
const LS_ACTIVE = "clubos.activeEmployee";

export function EmployeesProvider({ children }: { children: React.ReactNode }) {
  const [employees, setEmployees] = useState<Employee[]>(DEFAULTS);
  const [activeId, setActiveId] = useState<string | null>(null);
  const { setRole } = useRole();

  useEffect(() => {
    if (typeof window === "undefined") return;
    // Source of truth is the Supabase `employees` table; fall back to DEFAULTS.
    fetchTable<Employee>("employees").then((rows) => {
      if (rows.length) setEmployees(rows);
    });
    setActiveId(localStorage.getItem(LS_ACTIVE));
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (activeId) localStorage.setItem(LS_ACTIVE, activeId);
    else localStorage.removeItem(LS_ACTIVE);
  }, [activeId]);

  const active = useMemo(() => employees.find(e => e.id === activeId) ?? null, [employees, activeId]);

  const value: Ctx = {
    employees,
    activeId,
    active,
    addEmployee: e => {
      const emp = { ...e, id: `e${Date.now()}` };
      setEmployees(prev => [...prev, emp]);
      void insertRow("employees", emp);
    },
    removeEmployee: id => {
      setEmployees(prev => prev.filter(e => e.id !== id));
      setActiveId(curr => (curr === id ? null : curr));
      void deleteRow("employees", id);
    },
    updateEmployee: (id, patch) => {
      setEmployees(prev => prev.map(e => (e.id === id ? { ...e, ...patch } : e)));
      void updateRow("employees", id, patch);
    },
    login: (id, password) => {
      const emp = employees.find(e => e.id === id);
      if (!emp || emp.password !== password) return false;
      setActiveId(id);
      setRole(POSITION_TO_ROLE[emp.position] ?? "All");
      return true;
    },
    logout: () => {
      setActiveId(null);
      setRole("All");
    },
  };

  return <EmployeesContext.Provider value={value}>{children}</EmployeesContext.Provider>;
}

export function useEmployees() {
  return useContext(EmployeesContext);
}

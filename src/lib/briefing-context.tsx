import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Persona } from "./briefing-data";

type Ctx = {
  persona: Persona;
  setPersona: (p: Persona) => void;
};

const BriefingContext = createContext<Ctx | null>(null);

const KEY = "briefing.persona";

export function BriefingProvider({ children }: { children: ReactNode }) {
  const [persona, setPersonaState] = useState<Persona>("president");

  useEffect(() => {
    try {
      const v = localStorage.getItem(KEY) as Persona | null;
      if (v === "president" || v === "sportdirector" || v === "cfo") setPersonaState(v);
    } catch {}
  }, []);

  function setPersona(p: Persona) {
    setPersonaState(p);
    try { localStorage.setItem(KEY, p); } catch {}
  }

  return (
    <BriefingContext.Provider value={{ persona, setPersona }}>
      {children}
    </BriefingContext.Provider>
  );
}

export function useBriefing(): Ctx {
  const ctx = useContext(BriefingContext);
  if (!ctx) return { persona: "president", setPersona: () => {} };
  return ctx;
}

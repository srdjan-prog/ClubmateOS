import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useRole } from "@/lib/role-context";
import { roleForPosition, personaForPosition } from "@/lib/positions";
import { useBriefing } from "@/lib/briefing-context";

export type Profile = {
  id: string;
  email: string | null;
  fullName: string | null;
  position: string | null;
  role: "admin" | "member" | string;
  status: "active" | "disabled" | string;
};

type Ctx = {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  isAdmin: boolean;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<Ctx>({
  session: null,
  user: null,
  profile: null,
  isAdmin: false,
  loading: true,
  signIn: async () => ({ error: "not ready" }),
  signOut: async () => {},
  refreshProfile: async () => {},
});

type RawProfile = {
  id: string;
  email: string | null;
  full_name: string | null;
  position: string | null;
  role: string | null;
  status: string | null;
};

function mapProfile(row: RawProfile | null): Profile | null {
  if (!row) return null;
  return {
    id: row.id,
    email: row.email ?? null,
    fullName: row.full_name ?? null,
    position: row.position ?? null,
    role: row.role ?? "member",
    status: row.status ?? "active",
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const { setRole } = useRole();
  const { setPersona } = useBriefing();

  // Initial session + subscribe to auth changes. Keep this callback light (no
  // awaited Supabase calls) — profile loading happens in the effect below.
  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      setSession(data.session);
      setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
    });
    return () => {
      alive = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const userId = session?.user?.id ?? null;

  // Load the profile for the active user and reflect its position in the
  // dashboard role. Re-runs whenever the signed-in user changes.
  useEffect(() => {
    let alive = true;
    if (!userId) {
      setProfile(null);
      setRole("All");
      return;
    }
    supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle()
      .then(({ data }) => {
        if (!alive) return;
        const p = mapProfile(data);
        setProfile(p);
        setRole(roleForPosition(p?.position));
        const persona = personaForPosition(p?.position);
        if (persona) setPersona(persona);
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const value = useMemo<Ctx>(
    () => ({
      session,
      user: session?.user ?? null,
      profile,
      isAdmin: profile?.role === "admin",
      loading,
      signIn: async (email, password) => {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        return { error: error?.message ?? null };
      },
      signOut: async () => {
        await supabase.auth.signOut();
        setProfile(null);
        setRole("All");
      },
      refreshProfile: async () => {
        if (!userId) return;
        const { data } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
        const p = mapProfile(data);
        setProfile(p);
        setRole(roleForPosition(p?.position));
        const persona = personaForPosition(p?.position);
        if (persona) setPersona(persona);
      },
    }),
    // setRole is stable from RoleProvider; profile/session/loading drive updates.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [session, profile, loading, userId],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

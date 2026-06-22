import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

// Server-side auth operations that need the service-role key (creating the first
// admin, inviting users, enabling/disabling accounts). Privileged mutations are
// admin-only: they run behind `requireSupabaseAuth` and additionally verify the
// caller's profile role. `attachSupabaseAuth` (global in src/start.ts) supplies
// the caller's bearer token automatically.

async function isAdmin(userId: string): Promise<boolean> {
  const { data } = await supabaseAdmin
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .maybeSingle();
  return (data as { role?: string } | null)?.role === "admin";
}

async function assertAdmin(userId: string) {
  if (!(await isAdmin(userId))) {
    throw new Error("Forbidden: admin role required");
  }
}

// Does the app still need its first admin account? Drives the /setup gate.
export const getAuthBootstrap = createServerFn({ method: "GET" }).handler(async () => {
  const { count, error } = await supabaseAdmin
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .eq("role", "admin");
  if (error) {
    console.error("[auth] getAuthBootstrap:", error.message);
    // Fail closed toward setup so a broken DB doesn't silently expose the app.
    return { needsSetup: true };
  }
  return { needsSetup: (count ?? 0) === 0 };
});

// Create the very first system admin. Only succeeds while no admin exists, so it
// cannot be abused once the club is set up.
export const createInitialAdmin = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      email: z.string().email(),
      password: z.string().min(8),
      fullName: z.string().min(1),
    }),
  )
  .handler(async ({ data }) => {
    const { count } = await supabaseAdmin
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "admin");
    if ((count ?? 0) > 0) {
      throw new Error("Setup already completed");
    }

    const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
      email: data.email,
      password: data.password,
      email_confirm: true,
      user_metadata: { full_name: data.fullName, position: "System Admin", role: "admin" },
    });
    if (error || !created.user) {
      throw new Error(error?.message ?? "Could not create the admin account");
    }

    // The signup trigger creates the profile; pin role/status defensively.
    await supabaseAdmin.from("profiles").upsert(
      {
        id: created.user.id,
        email: data.email,
        full_name: data.fullName,
        position: "System Admin",
        role: "admin",
        status: "active",
      },
      { onConflict: "id" },
    );

    return { ok: true };
  });

// Invite a user by email. Returns a copyable invite link (the primary delivery
// mechanism so invites work even without SMTP). Admin-only.
export const inviteUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      email: z.string().email(),
      fullName: z.string().min(1),
      position: z.string().min(1),
      makeAdmin: z.boolean().default(false),
      origin: z.string().url(),
    }),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.userId);

    const { data: link, error } = await supabaseAdmin.auth.admin.generateLink({
      type: "invite",
      email: data.email,
      options: {
        data: {
          full_name: data.fullName,
          position: data.position,
          role: data.makeAdmin ? "admin" : "member",
        },
        redirectTo: `${data.origin}/register`,
      },
    });
    if (error || !link?.properties?.action_link) {
      throw new Error(error?.message ?? "Could not generate an invite link");
    }

    return { inviteLink: link.properties.action_link };
  });

// Enable or disable a user. Disabling bans the auth user (blocks sign-in) and
// flags the profile. Admin-only. Cannot target yourself or the last admin.
export const setUserStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      userId: z.string().uuid(),
      status: z.enum(["active", "disabled"]),
    }),
  )
  .handler(async ({ data, context }) => {
    await assertAdmin(context.userId);

    if (data.userId === context.userId) {
      throw new Error("You cannot change your own status");
    }

    if (data.status === "disabled") {
      const { data: target } = await supabaseAdmin
        .from("profiles")
        .select("role")
        .eq("id", data.userId)
        .maybeSingle();
      if ((target as { role?: string } | null)?.role === "admin") {
        const { count } = await supabaseAdmin
          .from("profiles")
          .select("id", { count: "exact", head: true })
          .eq("role", "admin")
          .eq("status", "active");
        if ((count ?? 0) <= 1) {
          throw new Error("Cannot disable the last active admin");
        }
      }
    }

    const { error: banError } = await supabaseAdmin.auth.admin.updateUserById(data.userId, {
      ban_duration: data.status === "disabled" ? "876000h" : "none",
    });
    if (banError) throw new Error(banError.message);

    const { error } = await supabaseAdmin
      .from("profiles")
      .update({ status: data.status })
      .eq("id", data.userId);
    if (error) throw new Error(error.message);

    return { ok: true };
  });

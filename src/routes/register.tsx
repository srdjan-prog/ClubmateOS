import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { Field, TextInput, PrimaryButton, toast } from "@/components/shared/Dialog";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/register")({
  head: () => ({ meta: [{ title: "Complete your account — FC Bayern OS" }] }),
  component: RegisterPage,
});

// Invite-only: this page completes an invite. The invite email link redirects
// here with a session in the URL hash (parsed automatically by supabase-js), so
// a signed-in `user` means a valid invite. The invitee sets their name + password.
function RegisterPage() {
  const { session, user, loading, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user) {
      const meta = user.user_metadata as { full_name?: string } | undefined;
      if (meta?.full_name) setFullName(meta.full_name);
    }
  }, [user]);

  async function submit() {
    if (!fullName.trim() || !password) {
      toast("Enter your name and a password", "danger");
      return;
    }
    if (password.length < 8) {
      toast("Password must be at least 8 characters", "danger");
      return;
    }
    if (password !== confirm) {
      toast("Passwords do not match", "danger");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({
      password,
      data: { full_name: fullName.trim() },
    });
    if (error) {
      setBusy(false);
      toast(error.message, "danger");
      return;
    }
    // Keep the profile's display name in sync with the chosen one.
    await supabase.from("profiles").update({ full_name: fullName.trim() }).eq("id", user!.id);
    await refreshProfile();
    setBusy(false);
    toast("Account ready — welcome!", "success");
    navigate({ to: "/" });
  }

  if (loading) {
    return (
      <AuthLayout title="Complete your account">
        <p className="text-sm text-muted-foreground">Loading…</p>
      </AuthLayout>
    );
  }

  if (!session) {
    return (
      <AuthLayout
        title="Registration is invite-only"
        description="FC Bayern OS accounts are created by invitation."
        footer={
          <Link to="/login" className="text-primary hover:underline">
            Back to sign in
          </Link>
        }
      >
        <p className="text-sm text-muted-foreground">
          Ask your administrator to send you an invite. If you followed an invite link, it may have
          expired — request a new one.
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Complete your account"
      description={`Set your name and a password to finish signing up${user?.email ? ` as ${user.email}` : ""}.`}
    >
      <Field label="Full name" required>
        <TextInput
          autoFocus
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Your name"
        />
      </Field>
      <Field label="Password" required hint="At least 8 characters.">
        <TextInput type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </Field>
      <Field label="Confirm password" required>
        <TextInput
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
        />
      </Field>
      <PrimaryButton onClick={submit} disabled={busy} className="w-full justify-center py-2">
        {busy ? "Saving…" : "Finish & enter"}
      </PrimaryButton>
    </AuthLayout>
  );
}

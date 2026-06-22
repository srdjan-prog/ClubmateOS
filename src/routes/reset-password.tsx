import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { Field, TextInput, PrimaryButton, toast } from "@/components/shared/Dialog";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Choose a new password — FC Bayern OS" }] }),
  component: ResetPasswordPage,
});

// The password-recovery email link redirects here with a recovery session in the
// URL hash (parsed automatically by supabase-js). With that session the user can
// set a new password.
function ResetPasswordPage() {
  const { session, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!password) {
      toast("Enter a new password", "danger");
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
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setBusy(false);
      toast(error.message, "danger");
      return;
    }
    // Force a fresh sign-in with the new password.
    await signOut();
    setBusy(false);
    toast("Password updated — please sign in", "success");
    navigate({ to: "/login" });
  }

  if (loading) {
    return (
      <AuthLayout title="Choose a new password">
        <p className="text-sm text-muted-foreground">Loading…</p>
      </AuthLayout>
    );
  }

  if (!session) {
    return (
      <AuthLayout
        title="Link expired"
        description="This password reset link is invalid or has expired."
        footer={
          <Link to="/forgot-password" className="text-primary hover:underline">
            Request a new link
          </Link>
        }
      >
        <p className="text-sm text-muted-foreground">Request a fresh reset link and try again.</p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Choose a new password" description="Enter a new password for your account.">
      <Field label="New password" required hint="At least 8 characters.">
        <TextInput
          type="password"
          autoFocus
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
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
        {busy ? "Updating…" : "Update password"}
      </PrimaryButton>
    </AuthLayout>
  );
}

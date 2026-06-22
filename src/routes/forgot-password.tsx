import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { Field, TextInput, PrimaryButton, toast } from "@/components/shared/Dialog";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({ meta: [{ title: "Reset password — FC Bayern OS" }] }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit() {
    if (!email.trim()) {
      toast("Enter your email", "danger");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setBusy(false);
    if (error) {
      toast(error.message, "danger");
      return;
    }
    // Always show the same confirmation regardless of whether the email exists.
    setSent(true);
  }

  return (
    <AuthLayout
      title="Reset your password"
      description="Enter your email and we'll send you a reset link."
      footer={
        <Link to="/login" className="text-primary hover:underline">
          Back to sign in
        </Link>
      }
    >
      {sent ? (
        <p className="text-sm text-muted-foreground">
          If an account exists for <span className="font-medium text-foreground">{email}</span>, a
          password reset link is on its way. Check your inbox and follow the link to choose a new
          password.
        </p>
      ) : (
        <>
          <Field label="Email" required>
            <TextInput
              type="email"
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
              placeholder="you@club.com"
            />
          </Field>
          <PrimaryButton onClick={submit} disabled={busy} className="w-full justify-center py-2">
            {busy ? "Sending…" : "Send reset link"}
          </PrimaryButton>
        </>
      )}
    </AuthLayout>
  );
}

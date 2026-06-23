import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { Field, TextInput, PrimaryButton, toast } from "@/components/shared/Dialog";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Sign in — FC Bayern OS" }] }),
  component: LoginPage,
});

function LoginPage() {
  const { signIn, session, loading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && session) navigate({ to: "/" });
  }, [loading, session, navigate]);

  async function submit() {
    if (!email.trim() || !password) {
      toast("Enter your email and password", "danger");
      return;
    }
    setBusy(true);
    const { error } = await signIn(email.trim(), password);
    setBusy(false);
    if (error) {
      toast(error, "danger");
      return;
    }
    navigate({ to: "/" });
  }

  return (
    <AuthLayout
      title="Sign in"
      description="Welcome back. Sign in to your FC Bayern OS account."
      footer={<span>Need an account? It's invite-only — ask your administrator.</span>}
    >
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
      <Field label="Password" required>
        <TextInput
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder="Your password"
        />
      </Field>
      <PrimaryButton onClick={submit} disabled={busy} className="w-full justify-center py-2">
        {busy ? "Signing in…" : "Sign in"}
      </PrimaryButton>
      <div className="text-center">
        <Link to="/forgot-password" className="text-xs text-primary hover:underline">
          Forgot your password?
        </Link>
      </div>
    </AuthLayout>
  );
}

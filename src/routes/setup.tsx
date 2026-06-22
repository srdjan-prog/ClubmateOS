import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { Field, TextInput, PrimaryButton, toast } from "@/components/shared/Dialog";
import { useAuth } from "@/lib/auth-context";
import { getAuthBootstrap, createInitialAdmin } from "@/lib/auth.functions";

export const Route = createFileRoute("/setup")({
  head: () => ({ meta: [{ title: "System setup — FC Bayern OS" }] }),
  component: SetupPage,
});

function SetupPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  // Setup is only available before the first admin exists.
  useEffect(() => {
    let alive = true;
    getAuthBootstrap().then((res) => {
      if (!alive) return;
      if (!res.needsSetup) navigate({ to: "/login" });
      else setChecking(false);
    });
    return () => {
      alive = false;
    };
  }, [navigate]);

  async function submit() {
    if (!fullName.trim() || !email.trim() || !password) {
      toast("All fields are required", "danger");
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
    try {
      await createInitialAdmin({
        data: { email: email.trim(), password, fullName: fullName.trim() },
      });
      const { error } = await signIn(email.trim(), password);
      if (error) {
        toast("Admin created — please sign in", "success");
        navigate({ to: "/login" });
        return;
      }
      toast("Welcome to FC Bayern OS", "success");
      navigate({ to: "/" });
    } catch (e) {
      toast(e instanceof Error ? e.message : "Setup failed", "danger");
    } finally {
      setBusy(false);
    }
  }

  if (checking) {
    return (
      <AuthLayout title="System setup">
        <p className="text-sm text-muted-foreground">Checking setup status…</p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create the system admin"
      description="No admin account exists yet. Create the first one to finish setting up FC Bayern OS."
    >
      <Field label="Full name" required>
        <TextInput
          autoFocus
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Your name"
        />
      </Field>
      <Field label="Email" required>
        <TextInput
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@club.com"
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
        {busy ? "Creating…" : "Create admin & continue"}
      </PrimaryButton>
    </AuthLayout>
  );
}

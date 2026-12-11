"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { getSafeRedirectPath } from "@/lib/auth/redirect";

type AuthMode = "login" | "register" | "forgot" | "reset";

const copy: Record<AuthMode, { eyebrow: string; title: string; description: string; button: string }> = {
  login: { eyebrow: "Welcome back", title: "Sign in", description: "Pick up where your reading takes you.", button: "Sign in" },
  register: { eyebrow: "A new chapter", title: "Create your account", description: "Build a reading list that feels like yours.", button: "Create account" },
  forgot: { eyebrow: "Account recovery", title: "Reset your password", description: "We’ll email you a secure link to choose a new password.", button: "Send reset link" },
  reset: { eyebrow: "Account recovery", title: "Choose a new password", description: "Use at least 8 characters for your new password.", button: "Update password" },
};

export default function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("setup") === "supabase") {
      setError("Add your Supabase URL and anon key to .env.local, then restart the app.");
    } else if (params.get("error") === "callback") {
      setError("That authentication link has expired or was already used. Please try again.");
    }
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");

    if (mode === "register" && password !== confirmation) {
      setError("The passwords do not match.");
      return;
    }

    setIsPending(true);
    try {
      const supabase = createClient();

      if (mode === "login") {
        const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
        if (authError) throw authError;
        router.replace(getSafeRedirectPath(new URLSearchParams(window.location.search).get("next")));
        router.refresh();
      } else if (mode === "register") {
        const { data, error: authError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName.trim() || undefined },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=/recommendations`,
          },
        });
        if (authError) throw authError;
        if (data.session) {
          router.replace("/recommendations");
          router.refresh();
        } else {
          setNotice("Check your email for a confirmation link to finish creating your account.");
        }
      } else if (mode === "forgot") {
        const { error: authError } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
        });
        if (authError) throw authError;
        setNotice("If an account exists for that address, a password reset link is on its way.");
      } else {
        const { error: authError } = await supabase.auth.updateUser({ password });
        if (authError) throw authError;
        setNotice("Your password has been updated.");
        router.replace("/recommendations");
        router.refresh();
      }
    } catch (authError) {
      setError(authError instanceof Error ? authError.message : "Authentication failed. Please try again.");
    } finally {
      setIsPending(false);
    }
  }

  const content = copy[mode];

  return (
    <main className="auth-page">
      <a className="wordmark auth-wordmark" href="/" aria-label="BookMatch AI home">
        <span className="wordmark-mark" aria-hidden="true">b</span>
        <span>BookMatch <span style={{ color: "var(--gold-deep)" }}>AI</span></span>
      </a>
      <section className="auth-panel">
        <p className="eyebrow">{content.eyebrow}</p>
        <h1>{content.title}</h1>
        <p className="auth-description">{content.description}</p>
        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === "register" ? (
            <label>
              Name <span className="optional-label">Optional</span>
              <input autoComplete="name" value={fullName} onChange={(event) => setFullName(event.target.value)} maxLength={100} />
            </label>
          ) : null}
          {mode !== "reset" ? (
            <label>
              Email address
              <input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
            </label>
          ) : null}
          {mode === "login" || mode === "register" || mode === "reset" ? (
            <label>
              {mode === "reset" ? "New password" : "Password"}
              <input
                type="password"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                required
                minLength={mode === "login" ? undefined : 8}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>
          ) : null}
          {mode === "register" || mode === "reset" ? (
            <label>
              Confirm password
              <input type="password" autoComplete="new-password" required minLength={8} value={confirmation} onChange={(event) => setConfirmation(event.target.value)} />
            </label>
          ) : null}
          {error ? <p className="auth-error" role="alert">{error}</p> : null}
          {notice ? <p className="auth-notice" role="status">{notice}</p> : null}
          <button className="auth-submit" type="submit" disabled={isPending}>
            {isPending ? "Please wait..." : content.button}
          </button>
        </form>
        <div className="auth-links">
          {mode === "login" ? <><Link href="/forgot-password">Forgot password?</Link><span>New here? <Link href="/register">Create an account</Link></span></> : null}
          {mode === "register" ? <span>Already have an account? <Link href="/login">Sign in</Link></span> : null}
          {mode === "forgot" || mode === "reset" ? <Link href="/login">Back to sign in</Link> : null}
        </div>
      </section>
    </main>
  );
}
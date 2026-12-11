"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { getEmailRedirectTo, isRateLimitError } from "@/lib/auth-client";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type Notice = { kind: "success" | "error" | "info"; text: string };

const signInStatuses: Record<string, Notice> = {
  "email-not-confirmed": {
    kind: "info",
    text: "Please confirm your email before signing in. Check your inbox or request a new verification link.",
  },
  "expired-link": {
    kind: "error",
    text: "This confirmation link has expired. Enter your email below to request a new one.",
  },
  "invalid-link": {
    kind: "error",
    text: "This link could not be verified. It may have expired, already been used, or opened in a context that cannot complete verification. Request a new link.",
  },
  "rate-limited": {
    kind: "error",
    text: "Too many email requests were made. Wait before requesting another verification link.",
  },
};

function NoticeBox({ notice }: { notice: Notice }) {
  return (
    <p
      className={`alert ${notice.kind === "error" ? "error" : notice.kind === "success" ? "success" : ""}`}
      role={notice.kind === "error" ? "alert" : "status"}
      aria-live="polite"
    >
      {notice.text}
    </p>
  );
}

function ConfigNotice() {
  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  ) return null;

  return (
    <p className="alert error" role="alert">
      Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to enable account actions.
    </p>
  );
}

export function SignUpForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState<Notice | null>(null);
  const [pending, setPending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(false);
  const client = getSupabaseBrowserClient();

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(
      () => setCooldown((value) => Math.max(0, value - 1)),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!client) {
      setNotice({
        kind: "error",
        text: "Account service is not configured. Contact the app administrator.",
      });
      return;
    }
    if (password.length < 12) {
      setNotice({
        kind: "error",
        text: "Use at least 12 characters for your password.",
      });
      return;
    }

    setPending(true);
    setNotice(null);
    try {
      const emailRedirectTo = await getEmailRedirectTo();
      const { error } = await client.auth.signUp({
        email,
        password,
        options: { emailRedirectTo },
      });
      if (error) {
        const code = error.code?.toLowerCase() ?? "";
        if (isRateLimitError(error)) {
          setCooldown(60);
          setNotice({
            kind: "error",
            text: "Too many emails have been sent. Wait before requesting another verification link.",
          });
        } else if (code === "email_exists" || code === "user_already_exists") {
          setNotice({
            kind: "info",
            text: "We couldn’t create an account with this address. If you already have an account, sign in or reset your password.",
          });
        } else {
          setNotice({
            kind: "error",
            text: "We couldn’t create your account. Check the form and try again.",
          });
        }
        return;
      }

      setAwaitingConfirmation(true);
      setCooldown(60);
      setNotice({
        kind: "success",
        text: "If this address can receive email, a verification link is on its way. Check your inbox to finish creating your account.",
      });
    } catch (error) {
      setNotice({
        kind: "error",
        text:
          error instanceof Error
            ? `We couldn’t complete sign-up: ${error.message}`
            : "We couldn’t reach the account service. Try again.",
      });
    } finally {
      setPending(false);
    }
  }

  async function resend() {
    if (!client || !email || cooldown > 0) return;
    setPending(true);
    setNotice(null);
    try {
      const emailRedirectTo = await getEmailRedirectTo();
      const { error } = await client.auth.resend({
        type: "signup",
        email,
        options: { emailRedirectTo },
      });
      if (error) {
        setCooldown(60);
        setNotice({
          kind: "error",
          text: isRateLimitError(error)
            ? "Too many emails have been sent. Wait before requesting another link."
            : "We couldn’t resend the verification email. Try again later.",
        });
        return;
      }
      setCooldown(60);
      setNotice({
        kind: "success",
        text: "If this address needs confirmation, a new link is on its way.",
      });
    } catch (error) {
      setNotice({
        kind: "error",
        text:
          error instanceof Error
            ? `We couldn’t resend the email: ${error.message}`
            : "We couldn’t reach the account service. Try again.",
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="card auth-card">
      <div className="eyebrow">Create an account</div>
      <h1>Make your next content plan with purpose.</h1>
      <p className="hint">
        Confirm your email before signing in. Synthetic research stays separate
        from account information.
      </p>
      <ConfigNotice />
      {notice && <NoticeBox notice={notice} />}
      {!awaitingConfirmation ? (
        <form onSubmit={submit}>
          <div className="field">
            <label htmlFor="signup-email">Email address</label>
            <input
              id="signup-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="signup-password">Password</label>
            <input
              id="signup-password"
              name="password"
              type="password"
              autoComplete="new-password"
              minLength={12}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <small>Use at least 12 characters. Avoid a password you use elsewhere.</small>
          </div>
          <button className="button" type="submit" disabled={pending || !client}>
            {pending ? "Creating account…" : "Create account"}
          </button>
        </form>
      ) : (
        <div className="stack">
          <p>We sent a verification link to <strong>{email}</strong>.</p>
          <button
            className="button secondary"
            type="button"
            onClick={resend}
            disabled={pending || cooldown > 0 || !client}
          >
            {cooldown > 0 ? `Resend available in ${cooldown} seconds` : "Resend email"}
          </button>
        </div>
      )}
      <p className="hint">
        Already have an account? <Link href="/sign-in">Sign in</Link> ·{" "}
        <Link href="/password-reset">Reset password</Link>
      </p>
      <p className="hint">
        By creating an account, you agree to the service terms and privacy
        notice. Account and email delivery are handled by Supabase.
      </p>
    </section>
  );
}

export function SignInForm({ status }: { status?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState<Notice | null>(
    status ? signInStatuses[status] ?? null : null,
  );
  const [needsVerification, setNeedsVerification] = useState(
    status === "email-not-confirmed" ||
      status === "expired-link" ||
      status === "invalid-link",
  );
  const [pending, setPending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const client = getSupabaseBrowserClient();

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(
      () => setCooldown((value) => Math.max(0, value - 1)),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!client) {
      setNotice({ kind: "error", text: "Supabase is not configured for sign-in." });
      return;
    }
    setPending(true);
    setNotice(null);
    try {
      const { error } = await client.auth.signInWithPassword({ email, password });
      if (error) {
        const code = error.code?.toLowerCase() ?? "";
        if (code === "email_not_confirmed") {
          setNeedsVerification(true);
          setNotice(signInStatuses["email-not-confirmed"]);
        } else if (isRateLimitError(error)) {
          setNotice({
            kind: "error",
            text: "Too many sign-in attempts. Wait a little while, then try again.",
          });
        } else {
          setNotice({
            kind: "error",
            text: "We couldn’t sign you in with those details. Check your email and password, then try again.",
          });
        }
        return;
      }
      router.replace("/");
    } catch {
      setNotice({
        kind: "error",
        text: "We couldn’t reach the sign-in service. Your form is still here; try again.",
      });
    } finally {
      setPending(false);
    }
  }

  async function resend() {
    if (!client || !email || cooldown > 0) {
      if (!email) {
        setNotice({
          kind: "info",
          text: "Enter your email address above, then request a new verification link.",
        });
      }
      return;
    }
    setPending(true);
    setNotice(null);
    try {
      const emailRedirectTo = await getEmailRedirectTo();
      const { error } = await client.auth.resend({
        type: "signup",
        email,
        options: { emailRedirectTo },
      });
      setCooldown(60);
      setNotice(
        error
          ? {
              kind: "error",
              text: isRateLimitError(error)
                ? "Too many emails have been sent. Wait before requesting another link."
                : "We couldn’t resend the link. Try again later.",
            }
          : {
              kind: "success",
              text: "If this address needs confirmation, a new link is on its way.",
            },
      );
    } catch {
      setNotice({
        kind: "error",
        text: "We couldn’t reach the email service. Try again later.",
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="card auth-card">
      <div className="eyebrow">Welcome back</div>
      <h1>Sign in to GameWiseMatch.</h1>
      <p className="hint">Your workspace strategies are waiting.</p>
      <ConfigNotice />
      {notice && <NoticeBox notice={notice} />}
      <form onSubmit={submit}>
        <div className="field">
          <label htmlFor="signin-email">Email address</label>
          <input
            id="signin-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="signin-password">Password</label>
          <input
            id="signin-password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>
        <p><Link href="/password-reset">Forgot password?</Link></p>
        <button className="button" type="submit" disabled={pending || !client}>
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>
      {needsVerification && (
        <div className="field">
          <button
            className="button secondary"
            type="button"
            onClick={resend}
            disabled={pending || cooldown > 0 || !client}
          >
            {cooldown > 0
              ? `Resend available in ${cooldown} seconds`
              : "Resend verification email"}
          </button>
        </div>
      )}
      <p className="hint">
        New to GameWiseMatch? <Link href="/sign-up">Create an account</Link>
      </p>
    </section>
  );
}

export function PasswordResetForm() {
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const client = getSupabaseBrowserClient();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!client) {
      setNotice({ kind: "error", text: "Supabase is not configured for password reset." });
      return;
    }
    setPending(true);
    setNotice(null);
    try {
      const redirectTo = await getEmailRedirectTo();
      const { error } = await client.auth.resetPasswordForEmail(email, {
        redirectTo,
      });
      if (error) {
        setNotice({
          kind: "error",
          text: isRateLimitError(error)
            ? "We couldn’t process this reset request yet. Wait before trying again. We don’t disclose whether an account matches."
            : "We couldn’t submit the reset request. Try again later. We don’t disclose whether an account matches.",
        });
        return;
      }
      setNotice({
        kind: "success",
        text: "If an account matches that email, a password-reset link is on its way.",
      });
    } catch {
      setNotice({
        kind: "error",
        text: "We couldn’t reach the account service. Try again later.",
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="card auth-card">
      <div className="eyebrow">Account recovery</div>
      <h1>Reset your password.</h1>
      <p className="hint">
        We show the same confirmation whether or not an account matches.
      </p>
      <ConfigNotice />
      {notice && <NoticeBox notice={notice} />}
      <form onSubmit={submit}>
        <div className="field">
          <label htmlFor="reset-email">Email address</label>
          <input
            id="reset-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
        <button className="button" type="submit" disabled={pending || !client}>
          {pending ? "Sending…" : "Send reset link"}
        </button>
      </form>
      <p className="hint"><Link href="/sign-in">Return to sign in</Link></p>
    </section>
  );
}

export function UpdatePasswordForm() {
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const client = getSupabaseBrowserClient();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!client) {
      setNotice({ kind: "error", text: "Supabase is not configured." });
      return;
    }
    if (password.length < 12) {
      setNotice({ kind: "error", text: "Use at least 12 characters." });
      return;
    }
    setPending(true);
    setNotice(null);
    try {
      const { error } = await client.auth.updateUser({ password });
      if (error) {
        setNotice({
          kind: "error",
          text: "We couldn’t update the password. The reset link may have expired; request a new one.",
        });
      } else {
        setNotice({
          kind: "success",
          text: "Your password has been updated. Sign in with your new password.",
        });
      }
    } catch {
      setNotice({
        kind: "error",
        text: "We couldn’t reach the account service. Try again.",
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="card auth-card">
      <div className="eyebrow">Account recovery</div>
      <h1>Choose a new password.</h1>
      {notice && <NoticeBox notice={notice} />}
      <form onSubmit={submit}>
        <div className="field">
          <label htmlFor="new-password">New password</label>
          <input
            id="new-password"
            type="password"
            autoComplete="new-password"
            minLength={12}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <small>Use at least 12 characters. Avoid a password you use elsewhere.</small>
        </div>
        <button className="button" type="submit" disabled={pending || !client}>
          {pending ? "Updating…" : "Save new password"}
        </button>
      </form>
      {notice?.kind === "success" && (
        <p><Link href="/sign-in">Go to sign in</Link></p>
      )}
    </section>
  );
}

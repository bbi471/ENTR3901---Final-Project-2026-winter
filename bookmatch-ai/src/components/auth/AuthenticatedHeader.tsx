"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function AuthenticatedHeader({ active }: { active: "discover" | "recommendations" | "library" }) {
  const router = useRouter();
  const [error, setError] = useState("");

  async function handleSignOut() {
    setError("");
    const { error: signOutError } = await createClient().auth.signOut();
    if (signOutError) {
      setError("Unable to sign out. Please try again.");
      return;
    }
    router.replace("/login");
    router.refresh();
  }

  return (
    <>
      <header className="site-header">
        <a className="wordmark" href="/" aria-label="BookMatch AI home">
          <span className="wordmark-mark" aria-hidden="true">b</span>
          <span>BookMatch <span style={{ color: "var(--gold-deep)" }}>AI</span></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a href="/discover" aria-current={active === "discover" ? "page" : undefined}>Discover</a>
          <a href="/recommendations" aria-current={active === "recommendations" ? "page" : undefined}>AI recommendations</a>
          <a href="/library" aria-current={active === "library" ? "page" : undefined}>My library</a>
          <button className="nav-login nav-logout" type="button" onClick={handleSignOut}>Sign out</button>
        </nav>
      </header>
      {error ? <p className="signout-error" role="alert">{error}</p> : null}
    </>
  );
}
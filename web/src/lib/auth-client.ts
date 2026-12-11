"use client";

import type { AuthError } from "@supabase/supabase-js";

export async function getEmailRedirectTo(): Promise<string> {
  const response = await fetch("/api/auth/redirect-url", {
    cache: "no-store",
  });
  const body: unknown = await response.json();
  if (
    !response.ok ||
    typeof body !== "object" ||
    body === null ||
    !("emailRedirectTo" in body) ||
    typeof body.emailRedirectTo !== "string"
  ) {
    const message =
      typeof body === "object" &&
      body !== null &&
      "error" in body &&
      typeof body.error === "string"
        ? body.error
        : "Auth redirect configuration is unavailable.";
    throw new Error(message);
  }
  return body.emailRedirectTo;
}

export function isRateLimitError(error: AuthError): boolean {
  const code = error.code?.toLowerCase() ?? "";
  return error.status === 429 || code.includes("rate_limit");
}

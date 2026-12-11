import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function authStatus(error: { code?: string; status?: number }): string {
  const code = error.code?.toLowerCase() ?? "";
  if (error.status === 429 || code.includes("rate_limit")) return "rate-limited";
  if (code.includes("expired") || code.includes("otp_expired")) {
    return "expired-link";
  }
  if (code.includes("email_not_confirmed")) return "email-not-confirmed";
  return "invalid-link";
}

export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type");
  if (
    !tokenHash ||
    (type !== "email" && type !== "recovery")
  ) {
    return NextResponse.redirect(
      new URL("/sign-in?status=invalid-link", request.url),
    );
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.verifyOtp({
    token_hash: tokenHash,
    type,
  });

  if (error) {
    return NextResponse.redirect(
      new URL(`/sign-in?status=${authStatus(error)}`, request.url),
    );
  }

  const destination =
    type === "recovery"
      ? "/auth/update-password"
      : "/?status=email-confirmed";
  return NextResponse.redirect(new URL(destination, request.url));
}

import { connection, NextResponse } from "next/server";
import { authConfirmationUrl } from "@/lib/site-origin";

export async function GET() {
  await connection();
  try {
    return NextResponse.json(
      { emailRedirectTo: authConfirmationUrl() },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Auth redirect configuration is invalid.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

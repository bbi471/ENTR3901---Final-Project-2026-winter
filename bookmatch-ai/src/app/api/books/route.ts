import { NextRequest } from "next/server";
import { searchGoogleBooks, type BookSearchField } from "@/lib/google-books";

const validFields: BookSearchField[] = ["all", "title", "author", "subject"];

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  const requestedField = request.nextUrl.searchParams.get("field") ?? "all";

  if (!query) {
    return Response.json({ error: "Enter a title, author, or subject to search." }, { status: 400 });
  }

  if (query.length > 200 || !validFields.includes(requestedField as BookSearchField)) {
    return Response.json({ error: "The search request is invalid." }, { status: 400 });
  }

  try {
    const result = await searchGoogleBooks(query, requestedField as BookSearchField);
    return Response.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Google Books is unavailable right now. Please try again.";
    return Response.json({ error: message }, { status: 502 });
  }
}
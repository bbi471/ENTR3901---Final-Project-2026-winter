import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return Response.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  let userId: string;
  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) return Response.json({ error: "Sign in to save books." }, { status: 401 });
    userId = user.id;
  } catch {
    return Response.json({ error: "Supabase authentication is temporarily unavailable." }, { status: 503 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const record = payload && typeof payload === "object" && "book" in payload
    ? (payload as { book?: unknown; explanation?: unknown })
    : undefined;
  const book = record?.book;
  if (!book || typeof book !== "object" || Array.isArray(book)) {
    return Response.json({ error: "A valid Google Books record is required." }, { status: 400 });
  }

  const googleBook = book as Record<string, unknown>;
  if (typeof googleBook.id !== "string" || !googleBook.id.trim() || typeof googleBook.title !== "string" || !googleBook.title.trim()) {
    return Response.json({ error: "The book must include its Google Books ID and title." }, { status: 400 });
  }

  const bookData = {
    id: googleBook.id,
    title: googleBook.title,
    authors: googleBook.authors,
    description: googleBook.description,
    publishedDate: googleBook.publishedDate,
    categories: googleBook.categories,
    language: googleBook.language,
    averageRating: googleBook.averageRating,
    ratingsCount: googleBook.ratingsCount,
    pageCount: googleBook.pageCount,
    coverImage: googleBook.coverImage,
    score: googleBook.score,
    explanation: typeof record?.explanation === "string" ? record.explanation.slice(0, 500) : "",
  };

  const { error } = await supabase.from("saved_books").upsert({
    user_id: userId,
    google_books_id: googleBook.id,
    book_data: bookData,
  }, { onConflict: "user_id,google_books_id" });

  if (error) {
    return Response.json({ error: "Could not save this book. Check that the Supabase database migration has been applied." }, { status: 500 });
  }

  return Response.json({ saved: true });
}

export async function DELETE(request: Request) {
  let supabase;
  try {
    supabase = await createClient();
  } catch {
    return Response.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  let userId: string;
  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) return Response.json({ error: "Sign in to manage your library." }, { status: 401 });
    userId = user.id;
  } catch {
    return Response.json({ error: "Supabase authentication is temporarily unavailable." }, { status: 503 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return Response.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const rowId = payload && typeof payload === "object" && "rowId" in payload
    ? (payload as { rowId?: unknown }).rowId
    : undefined;
  if (typeof rowId !== "string" || !rowId.trim()) {
    return Response.json({ error: "A valid saved-book ID is required." }, { status: 400 });
  }

  const { error } = await supabase
    .from("saved_books")
    .delete()
    .eq("id", rowId)
    .eq("user_id", userId);

  if (error) {
    return Response.json({ error: "Could not remove this book." }, { status: 500 });
  }

  return Response.json({ removed: true });
}
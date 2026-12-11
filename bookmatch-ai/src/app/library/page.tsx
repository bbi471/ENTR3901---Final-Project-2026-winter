import AuthenticatedHeader from "@/components/auth/AuthenticatedHeader";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import LibraryList from "./LibraryList";

export const dynamic = "force-dynamic";

type SavedBook = {
  id: string;
  title: string;
  authors?: string[];
  coverImage?: string;
  averageRating?: number;
  explanation?: string;
};

function readSavedBook(value: unknown): SavedBook | null {
  if (!value || typeof value !== "object") return null;
  const book = value as Record<string, unknown>;
  if (typeof book.id !== "string" || typeof book.title !== "string") return null;
  return {
    id: book.id,
    title: book.title,
    authors: Array.isArray(book.authors) ? book.authors.filter((author): author is string => typeof author === "string") : undefined,
    coverImage: typeof book.coverImage === "string" ? book.coverImage : undefined,
    averageRating: typeof book.averageRating === "number" ? book.averageRating : undefined,
    explanation: typeof book.explanation === "string" ? book.explanation : undefined,
  };
}

export default async function LibraryPage() {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) redirect("/login?next=%2Flibrary");

  const { data, error } = await supabase
    .from("saved_books")
    .select("id, book_data, created_at")
    .order("created_at", { ascending: false });
  const savedBooks = (data ?? []).flatMap((row) => {
    const book = readSavedBook(row.book_data);
    return book ? [{ rowId: row.id as string, book }] : [];
  });

  return (
    <>
      <AuthenticatedHeader active="library" />
      <main className="home-main protected-page">
        <p className="eyebrow">Your collection</p>
        <h1>My library</h1>
        {error ? <p className="library-message" role="alert">Your library could not be loaded. Confirm the Supabase migration has been applied.</p> : null}
        {!error ? <LibraryList initialRows={savedBooks} /> : null}
      </main>
    </>
  );
}
export type BookSearchField = "all" | "title" | "author" | "subject";

export type BookSearchResult = {
  id: string;
  title: string;
  authors?: string[];
  description?: string;
  publishedDate?: string;
  categories?: string[];
  language?: string;
  averageRating?: number;
  ratingsCount?: number;
  pageCount?: number;
  coverImage?: string;
};

type GoogleBooksVolume = {
  id?: unknown;
  volumeInfo?: {
    title?: unknown;
    authors?: unknown;
    description?: unknown;
    publishedDate?: unknown;
    categories?: unknown;
    language?: unknown;
    averageRating?: unknown;
    ratingsCount?: unknown;
    pageCount?: unknown;
    imageLinks?: {
      thumbnail?: unknown;
      smallThumbnail?: unknown;
    };
  };
};

type GoogleBooksResponse = {
  totalItems?: unknown;
  items?: GoogleBooksVolume[];
};

const queryOperators: Record<Exclude<BookSearchField, "all">, string> = {
  title: "intitle:",
  author: "inauthor:",
  subject: "subject:",
};

function text(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function stringList(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const items = value.filter((item): item is string => typeof item === "string" && Boolean(item.trim())).map((item) => item.trim());
  return items.length ? items : undefined;
}

function finiteNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function normalizeVolume(volume: GoogleBooksVolume): BookSearchResult | undefined {
  const id = text(volume.id);
  const info = volume.volumeInfo;
  const title = text(info?.title);

  if (!id || !title) return undefined;

  const rawCover = text(info?.imageLinks?.thumbnail) ?? text(info?.imageLinks?.smallThumbnail);

  return {
    id,
    title,
    authors: stringList(info?.authors),
    description: text(info?.description)?.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim(),
    publishedDate: text(info?.publishedDate),
    categories: stringList(info?.categories),
    language: text(info?.language),
    averageRating: finiteNumber(info?.averageRating),
    ratingsCount: finiteNumber(info?.ratingsCount),
    pageCount: finiteNumber(info?.pageCount),
    coverImage: rawCover?.replace(/^http:\/\//i, "https://"),
  };
}

export async function searchGoogleBooks(
  query: string,
  field: BookSearchField = "all",
  maxResults = 18,
): Promise<{ books: BookSearchResult[]; totalItems: number }> {
  const trimmedQuery = query.trim();
  if (!trimmedQuery) return { books: [], totalItems: 0 };

  const scopedQuery = field === "all" ? trimmedQuery : `${queryOperators[field]}${trimmedQuery}`;
  const resultLimit = Math.max(1, Math.min(40, Math.floor(maxResults)));
  const params = new URLSearchParams({ q: scopedQuery, maxResults: String(resultLimit), printType: "books" });
  const apiKey = process.env.GOOGLE_BOOKS_API_KEY;
  if (apiKey) params.set("key", apiKey);

  let response: Response;
  try {
    response = await fetch(`https://www.googleapis.com/books/v1/volumes?${params.toString()}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    throw new Error("Google Books is unavailable right now. Please try again.");
  }

  if (!response.ok) {
    throw new Error("Google Books is unavailable right now. Please try again.");
  }

  let data: GoogleBooksResponse;
  try {
    data = (await response.json()) as GoogleBooksResponse;
  } catch {
    throw new Error("Google Books returned an unreadable response. Please try again.");
  }

  const books = Array.isArray(data.items)
    ? data.items.map(normalizeVolume).filter((book): book is BookSearchResult => Boolean(book))
    : [];

  return {
    books,
    totalItems: finiteNumber(data.totalItems) ?? books.length,
  };
}
"use client";

import { useState, type FormEvent } from "react";
import type { BookSearchField, BookSearchResult } from "@/lib/google-books";
import AuthenticatedHeader from "@/components/auth/AuthenticatedHeader";

type SearchResponse = {
  books?: BookSearchResult[];
  totalItems?: number;
  error?: string;
};

function BookCard({ book }: { book: BookSearchResult }) {
  return (
    <article className="book-card">
      <div className="book-card-cover">
        {book.coverImage ? (
          // Google Books cover URLs vary, so use a plain image rather than remote image optimization.
          <img src={book.coverImage} alt={`Cover of ${book.title}`} loading="lazy" />
        ) : (
          <div className="book-cover-missing" aria-label="Cover image unavailable">
            <span>Cover unavailable</span>
          </div>
        )}
      </div>
      <div className="book-card-content">
        {book.categories?.length ? <p className="book-category">{book.categories.join(" · ")}</p> : null}
        <h2>{book.title}</h2>
        <p className="book-authors">{book.authors?.length ? book.authors.join(", ") : "Author not listed"}</p>
        <p className="book-description">{book.description || "No description provided by Google Books."}</p>
        <dl className="book-metadata">
          {book.publishedDate ? <div><dt>Published</dt><dd>{book.publishedDate}</dd></div> : null}
          {book.pageCount !== undefined ? <div><dt>Pages</dt><dd>{book.pageCount}</dd></div> : null}
          {book.averageRating !== undefined ? <div><dt>Rating</dt><dd>{book.averageRating} / 5</dd></div> : null}
          {book.ratingsCount !== undefined ? <div><dt>Ratings</dt><dd>{book.ratingsCount.toLocaleString()}</dd></div> : null}
        </dl>
      </div>
    </article>
  );
}

export default function BookSearch() {
  const [query, setQuery] = useState("");
  const [field, setField] = useState<BookSearchField>("all");
  const [books, setBooks] = useState<BookSearchResult[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedQuery = query.trim();
    if (!trimmedQuery) return;

    setIsLoading(true);
    setHasSearched(true);
    setError("");
    setBooks([]);

    try {
      const params = new URLSearchParams({ q: trimmedQuery, field });
      const response = await fetch(`/api/books?${params.toString()}`);
      const payload = (await response.json()) as SearchResponse;

      if (!response.ok) {
        throw new Error(payload.error || "Google Books is unavailable right now. Please try again.");
      }

      setBooks(payload.books ?? []);
      setTotalItems(payload.totalItems ?? 0);
    } catch (searchError) {
      setError(searchError instanceof Error ? searchError.message : "Google Books is unavailable right now. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <AuthenticatedHeader active="discover" />

      <main className="home-main search-page">
        <section className="search-heading">
          <p className="eyebrow">A world of books, at your fingertips</p>
          <h1>Find your next read.</h1>
          <p>Search real titles, authors, or subjects from Google Books.</p>
        </section>

        <form className="book-search-form" onSubmit={handleSubmit}>
          <label className="search-input-wrap">
            <span className="visually-hidden">Search books</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Try a title, author, or subject"
              maxLength={200}
              required
            />
          </label>
          <label className="search-field-wrap">
            <span className="visually-hidden">Search within</span>
            <select value={field} onChange={(event) => setField(event.target.value as BookSearchField)}>
              <option value="all">All fields</option>
              <option value="title">Title</option>
              <option value="author">Author</option>
              <option value="subject">Subject</option>
            </select>
          </label>
          <button type="submit" disabled={isLoading || !query.trim()}>
            {isLoading ? "Searching..." : "Search books"}
          </button>
        </form>

        <section className="search-results" aria-live="polite" aria-busy={isLoading}>
          {isLoading ? <p className="search-message">Searching Google Books...</p> : null}
          {error ? <p className="search-error" role="alert">{error}</p> : null}
          {!isLoading && !error && hasSearched && books.length === 0 ? (
            <p className="search-message">No books found. Try a different title, author, or subject.</p>
          ) : null}
          {!isLoading && !error && books.length > 0 ? (
            <>
              <div className="results-heading">
                <h2>Search results</h2>
                <p>{totalItems.toLocaleString()} books found</p>
              </div>
              <div className="book-grid">
                {books.map((book) => <BookCard key={book.id} book={book} />)}
              </div>
            </>
          ) : null}
          {!hasSearched ? <p className="search-message search-prompt">Search by title, author, or subject to explore real book listings.</p> : null}
        </section>
      </main>
    </>
  );
}
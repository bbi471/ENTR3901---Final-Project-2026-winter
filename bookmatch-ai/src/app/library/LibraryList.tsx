"use client";

import { useState } from "react";

type SavedBook = {
  id: string;
  title: string;
  authors?: string[];
  coverImage?: string;
  averageRating?: number;
  explanation?: string;
};

type SavedBookRow = {
  rowId: string;
  book: SavedBook;
};

export default function LibraryList({ initialRows }: { initialRows: SavedBookRow[] }) {
  const [rows, setRows] = useState(initialRows);
  const [removingIds, setRemovingIds] = useState<string[]>([]);
  const [error, setError] = useState("");

  async function removeBook(rowId: string) {
    setError("");
    setRemovingIds((current) => [...current, rowId]);

    try {
      const response = await fetch("/api/library", {
        method: "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ rowId }),
      });
      const payload = await response.json() as { error?: string };
      if (!response.ok) throw new Error(payload.error || "This book could not be removed.");
      setRows((current) => current.filter((row) => row.rowId !== rowId));
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : "This book could not be removed.");
    } finally {
      setRemovingIds((current) => current.filter((id) => id !== rowId));
    }
  }

  return (
    <>
      {error ? <p className="library-message" role="alert">{error}</p> : null}
      {rows.length ? (
        <ul className="saved-book-list">
          {rows.map(({ rowId, book }) => (
            <li className="saved-book-row" key={rowId}>
              {book.coverImage ? (
                <img src={book.coverImage} alt={`Cover of ${book.title}`} loading="lazy" />
              ) : (
                <div className="saved-cover-empty">Cover unavailable</div>
              )}
              <div>
                <h2>{book.title}</h2>
                <p>{book.authors?.length ? book.authors.join(", ") : "Author not listed"}</p>
                <p>{book.averageRating === undefined ? "Not rated" : `${book.averageRating} / 5 on Google Books`}</p>
                {book.explanation ? <p className="saved-explanation">{book.explanation}</p> : null}
                <button
                  type="button"
                  onClick={() => removeBook(rowId)}
                  disabled={removingIds.includes(rowId)}
                >
                  {removingIds.includes(rowId) ? "Removing..." : "Remove"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="library-empty">
          <p>Your saved books will appear here.</p>
          <a href="/recommendations">Get recommendations</a>
        </div>
      )}
    </>
  );
}

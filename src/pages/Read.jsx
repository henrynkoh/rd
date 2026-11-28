import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useBible } from "../App.jsx";
import { Passage } from "../components/Verse.jsx";
import { OT_COUNT, bookIndex, chapterVerses, slugify } from "../lib/scripture.js";

export function Read() {
  const { books, error } = useBible();
  const { slug, chapter } = useParams();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const chNum = Math.max(1, Number(chapter) || 1);

  const page = useMemo(
    () => (books ? chapterVerses(books, slug, chNum) : null),
    [books, slug, chNum]
  );

  useEffect(() => {
    if (!page) return;
    document.title = `${page.book} ${page.chapter} · RightlyDividingKJV`;
    localStorage.setItem(
      "rd-place",
      JSON.stringify({ slug: page.slug, chapter: page.chapter })
    );
  }, [page]);

  useEffect(() => {
    function onKey(event) {
      if (!page) return;
      if (event.target.matches("input, textarea, select")) return;
      if (event.key === "ArrowRight" && page.chapter < page.count) {
        navigate(`/read/${page.slug}/${page.chapter + 1}`);
      }
      if (event.key === "ArrowLeft" && page.chapter > 1) {
        navigate(`/read/${page.slug}/${page.chapter - 1}`);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [page, navigate]);

  if (error) return <p className="warn">{error}</p>;
  if (!books) return <p className="quiet">Opening the King James text…</p>;

  const bi = bookIndex(books, slug);
  if (!page || bi < 0) {
    return (
      <p className="warn">
        That chapter is not in this book. <Link to="/read/genesis/1">Open Genesis 1</Link>.
      </p>
    );
  }

  const oldBooks = books.slice(0, OT_COUNT);
  const newBooks = books.slice(OT_COUNT);

  function jump(event) {
    event.preventDefault();
    const typed = query.trim();
    const match = typed.match(/^(.+?)\s+(\d+)$/);
    if (!match) return;
    const name = match[1];
    const found = books.findIndex(
      (b) => b.name.toLowerCase() === name.toLowerCase() || slugify(b.name) === slugify(name)
    );
    if (found >= 0) navigate(`/read/${slugify(books[found].name)}/${Number(match[2])}`);
  }

  return (
    <div className="read-layout">
      <aside className="books">
        <form onSubmit={jump} className="finder">
          <label htmlFor="place">Open a chapter</label>
          <input
            id="place"
            value={query}
            placeholder="John 3"
            onChange={(e) => setQuery(e.target.value)}
          />
        </form>
        <BookGroup title="Old Testament" books={oldBooks} current={page.book} />
        <BookGroup title="New Testament" books={newBooks} current={page.book} />
      </aside>
      <article className="sheet">
        <header className="sheet-head">
          <p className="kicker">{bi < OT_COUNT ? "Old Testament" : "New Testament"}</p>
          <h1>{page.book}</h1>
          <div className="chapter-bar">
            <button
              type="button"
              disabled={page.chapter <= 1}
              onClick={() => navigate(`/read/${page.slug}/${page.chapter - 1}`)}
            >
              Previous
            </button>
            <label>
              Chapter
              <select
                value={page.chapter}
                onChange={(e) => navigate(`/read/${page.slug}/${e.target.value}`)}
              >
                {Array.from({ length: page.count }, (_, i) => (
                  <option key={i + 1} value={i + 1}>
                    {i + 1}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              disabled={page.chapter >= page.count}
              onClick={() => navigate(`/read/${page.slug}/${page.chapter + 1}`)}
            >
              Next
            </button>
          </div>
        </header>
        <Passage
          verses={page.verses}
          onPick={(verse) => navigate(`/desk/${page.slug}/${page.chapter}/${verse}`)}
          onWord={(word) => {
            navigate(`/words?q=${encodeURIComponent(word)}&book=${page.slug}`);
          }}
        />
        <p className="quiet">
          Choose a verse number to set that line on the desk. Choose a word to see where else it is written.
        </p>
      </article>
    </div>
  );
}

function BookGroup({ title, books, current }) {
  return (
    <div>
      <h2>{title}</h2>
      <ul>
        {books.map((book) => {
          const slug = slugify(book.name);
          const on = book.name === current;
          return (
            <li key={book.name}>
              <Link to={`/read/${slug}/1`} aria-current={on ? "page" : undefined}>
                {book.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

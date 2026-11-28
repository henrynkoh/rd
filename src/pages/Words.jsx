import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useBible } from "../App.jsx";
import { collectPhrase, collectWord } from "../lib/scripture.js";

export function Words() {
  const { books, error } = useBible();
  const [params, setParams] = useSearchParams();
  const q = params.get("q") || "";
  const [draft, setDraft] = useState(q);
  const [limit, setLimit] = useState(40);

  const result = useMemo(() => {
    if (!books || q.trim().length < 2) return null;
    if (q.trim().includes(" ")) return { kind: "phrase", hits: collectPhrase(books, q) };
    const gathered = collectWord(books, q.trim());
    const count = Object.values(gathered.forms).reduce((a, b) => a + b, 0);
    return { kind: "word", hits: gathered.hits, forms: gathered.forms, count };
  }, [books, q]);

  if (error) return <p className="warn">{error}</p>;

  function search(event) {
    event.preventDefault();
    setLimit(40);
    setParams({ q: draft.trim() });
  }

  return (
    <section className="words">
      <p className="kicker">A word</p>
      <h1>Find the word as it is written.</h1>
      <p className="lede">
        Search the King James text. A single word opens every line that contains it. A phrase of
        two or more words opens the lines where those words stand together.
      </p>
      <form className="finder wide" onSubmit={search}>
        <label htmlFor="word">Word or phrase</label>
        <div className="finder-row">
          <input
            id="word"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="truth"
          />
          <button className="btn gold" type="submit">
            Find
          </button>
        </div>
      </form>
      {!books && <p className="quiet">Opening the King James text…</p>}
      {result && result.kind === "word" && (
        <>
          <h2>
            “{q.trim()}” is written {result.count} times, in {result.hits.length} lines
          </h2>
          <p className="forms static">
            {Object.entries(result.forms)
              .sort((a, b) => b[1] - a[1])
              .map(([spelling, count]) => (
                <span key={spelling}>
                  {spelling} · {count}
                </span>
              ))}
          </p>
        </>
      )}
      {result && result.kind === "phrase" && (
        <h2>
          “{q.trim()}” stands together in {result.hits.length} lines
        </h2>
      )}
      {result && (
        <ul className="hit-list">
          {result.hits.slice(0, limit).map((hit) => (
            <li key={`${hit.slug}-${hit.chapter}-${hit.verse}`}>
              <Link
                to={`/desk/${hit.slug}/${hit.chapter}/${hit.verse}${
                  result.kind === "word" ? `?word=${encodeURIComponent(q.trim())}` : ""
                }`}
              >
                <strong>
                  {hit.book} {hit.chapter}:{hit.verse}
                </strong>
                <span>{hit.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {result && result.hits.length > limit && (
        <button type="button" className="btn line" onClick={() => setLimit((n) => n + 40)}>
          Show more lines
        </button>
      )}
    </section>
  );
}

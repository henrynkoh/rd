import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useBible } from "../App.jsx";
import { Passage, VerseWords } from "../components/Verse.jsx";
import catalog from "../data/studies.json";
import {
  chapterVerses,
  collectWord,
  findRefs,
  hasExactForm,
  verseText,
} from "../lib/scripture.js";
import { videosForVerse, videoUrl } from "../lib/videos.js";

function noteKey(slug, chapter, verse) {
  return `${slug}:${chapter}:${verse}`;
}

function readNotes() {
  try {
    return JSON.parse(localStorage.getItem("rd-notes") || "{}");
  } catch {
    return {};
  }
}

function readPins() {
  try {
    return JSON.parse(localStorage.getItem("rd-pins") || "[]");
  } catch {
    return [];
  }
}

export function Desk() {
  const { books, error } = useBible();
  const { slug, chapter, verse } = useParams();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const chNum = Math.max(1, Number(chapter) || 1);
  const vNum = Math.max(1, Number(verse) || 1);
  const word = params.get("word") || "";
  const form = params.get("form") || "";
  const studyNo = Number(params.get("study") || 0);
  const study = catalog.studies.find((item) => item.n === studyNo);
  const [note, setNote] = useState("");
  const [pins, setPins] = useState([]);
  const [bookFilter, setBookFilter] = useState("");
  const [showAll, setShowAll] = useState(false);

  const page = books ? chapterVerses(books, slug, chNum) : null;
  const line = books ? verseText(books, slug, chNum, vNum) : null;
  const spoken = useMemo(() => videosForVerse(books, slug, chNum, vNum), [books, slug, chNum, vNum]);

  useEffect(() => {
    setPins(readPins());
  }, []);

  useEffect(() => {
    if (!line) return;
    document.title = `${line.book} ${line.chapter}:${line.verse} · The desk`;
    const notes = readNotes();
    setNote(notes[noteKey(line.slug, line.chapter, line.verse)] || "");
    setBookFilter(line.slug);
    setShowAll(false);
  }, [line?.slug, line?.chapter, line?.verse]);

  const gathered = useMemo(() => {
    if (!books || !word) return null;
    return collectWord(books, word);
  }, [books, word]);

  if (error) return <p className="warn">{error}</p>;
  if (!books) return <p className="quiet">Opening the King James text…</p>;
  if (!line || !page) {
    return (
      <p className="warn">
        That line is not in this book. <Link to="/desk/2-timothy/2/15">Open 2 Timothy 2:15</Link>.
      </p>
    );
  }

  const studyRefs = study ? findRefs(study.title, books) : [];
  const activeRef = studyRefs.find((ref) => ref.slug === line.slug && ref.chapter === line.chapter);
  const verseEnd = activeRef ? activeRef.verseEnd : vNum;
  const chapterEnd = activeRef ? activeRef.chapterEnd : line.chapter;

  const forms = gathered ? Object.entries(gathered.forms).sort((a, b) => b[1] - a[1]) : [];
  const filteredHits = gathered
    ? gathered.hits.filter((hit) => (form ? hasExactForm(hit.text, form) : true))
    : [];
  const byBook = [];
  for (const hit of filteredHits) {
    const last = byBook[byBook.length - 1];
    if (!last || last.slug !== hit.slug) byBook.push({ slug: hit.slug, book: hit.book, hits: [hit] });
    else last.hits.push(hit);
  }
  const shownBook = byBook.find((group) => group.slug === bookFilter) || byBook[0];
  const visibleHits = shownBook ? (showAll ? shownBook.hits : shownBook.hits.slice(0, 24)) : [];

  function chooseWord(next) {
    const nextParams = new URLSearchParams(params);
    nextParams.set("word", next);
    nextParams.delete("form");
    setParams(nextParams, { replace: true });
  }

  function saveNote(value) {
    setNote(value);
    const notes = readNotes();
    const key = noteKey(line.slug, line.chapter, line.verse);
    if (value.trim()) notes[key] = value;
    else delete notes[key];
    localStorage.setItem("rd-notes", JSON.stringify(notes));
  }

  function pinLine() {
    const next = readPins().filter(
      (item) => !(item.slug === line.slug && item.chapter === line.chapter && item.verse === line.verse)
    );
    next.unshift({
      slug: line.slug,
      book: line.book,
      chapter: line.chapter,
      verse: line.verse,
      text: line.text,
    });
    const kept = next.slice(0, 6);
    localStorage.setItem("rd-pins", JSON.stringify(kept));
    setPins(kept);
  }

  return (
    <div className="desk">
      <header className="desk-head">
        <p className="kicker">The desk</p>
        <h1>
          {line.book} {line.chapter}:{line.verse}
        </h1>
        <p className="quiet">
          Press a word in the line. The other places that word is written will open beside it.
          This desk adds no explanation.
        </p>
        {study && (
          <p className="study-caption">
            Channel study {study.n}: {study.title}. That is the channel’s name. The lines below are the text.
          </p>
        )}
      </header>

      <div className="desk-grid">
        <section className="sheet">
          <p className="scripture big current-line">
            <VerseWords text={line.text} active={word} onWord={chooseWord} />
          </p>
          <div className="row-actions">
            <Link to={`/read/${line.slug}/${line.chapter}`}>Read the whole chapter</Link>
            <button type="button" onClick={pinLine}>
              Lay this line beside others
            </button>
          </div>
          {spoken.length > 0 && (
            <p className="spoken">
              <span className="kicker">Spoken on the channel</span>
              {spoken.map((video) => (
                <a key={video.id} href={videoUrl(video.id)} target="_blank" rel="noopener noreferrer">
                  {video.title}
                </a>
              ))}
            </p>
          )}
          {chapterEnd > line.chapter && (
            <p className="quiet">
              This study names chapters {line.chapter}–{chapterEnd}.{" "}
              {Array.from({ length: chapterEnd - line.chapter + 1 }, (_, i) => line.chapter + i).map((n) => (
                <Link key={n} to={`/read/${line.slug}/${n}`}>
                  Chapter {n}{" "}
                </Link>
              ))}
            </p>
          )}
          <h2>The lines around it</h2>
          <Passage
            verses={page.verses}
            start={Math.max(1, vNum - 3)}
            end={Math.min(page.verses.length, Math.max(verseEnd, vNum) + 3)}
            activeVerse={vNum}
            activeWord={word}
            onPick={(n) =>
              navigate(
                `/desk/${line.slug}/${line.chapter}/${n}${word ? `?word=${encodeURIComponent(word)}` : ""}`
              )
            }
            onWord={chooseWord}
          />
          <label className="note-label" htmlFor="note">
            Your own words, kept apart from the text. Stored on this device only.
          </label>
          <textarea
            id="note"
            value={note}
            rows={4}
            placeholder="Write only what you saw in the words. This note is not added to the Bible."
            onChange={(e) => saveNote(e.target.value)}
          />
        </section>

        <aside className="occurrences">
          {!word && <p className="quiet">Choose a word in the line to see where else it is written.</p>}
          {word && gathered && (
            <>
              <h2>
                “{word}” is written {Object.values(gathered.forms).reduce((sum, n) => sum + n, 0)} times
              </h2>
              <div className="forms">
                <button
                  type="button"
                  className={form ? "" : "on"}
                  onClick={() => {
                    const next = new URLSearchParams(params);
                    next.delete("form");
                    setParams(next, { replace: true });
                  }}
                >
                  Every spelling
                </button>
                {forms.map(([spelling, count]) => (
                  <button
                    key={spelling}
                    type="button"
                    className={form === spelling ? "on" : ""}
                    onClick={() => {
                      const next = new URLSearchParams(params);
                      next.set("form", spelling);
                      setParams(next, { replace: true });
                    }}
                  >
                    {spelling} · {count}
                  </button>
                ))}
              </div>
              <div className="chips">
                {byBook.map((group) => (
                  <button
                    key={group.slug}
                    type="button"
                    className={shownBook && shownBook.slug === group.slug ? "on" : ""}
                    onClick={() => {
                      setBookFilter(group.slug);
                      setShowAll(false);
                    }}
                  >
                    {group.book} <em>{group.hits.length}</em>
                  </button>
                ))}
              </div>
              {shownBook && (
                <ul className="hit-list">
                  {visibleHits.map((hit) => (
                    <li key={`${hit.slug}-${hit.chapter}-${hit.verse}`}>
                      <Link to={`/desk/${hit.slug}/${hit.chapter}/${hit.verse}?word=${encodeURIComponent(word)}`}>
                        <strong>
                          {hit.book} {hit.chapter}:{hit.verse}
                        </strong>
                        <span>{hit.text}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              {shownBook && shownBook.hits.length > 24 && !showAll && (
                <button type="button" className="btn line" onClick={() => setShowAll(true)}>
                  Show all {shownBook.hits.length} lines in {shownBook.book}
                </button>
              )}
            </>
          )}
        </aside>
      </div>

      {pins.length > 0 && (
        <section className="pins">
          <h2>Lines laid side by side</h2>
          <div className="pin-grid">
            {pins.map((item) => (
              <article key={`${item.slug}-${item.chapter}-${item.verse}`}>
                <Link to={`/desk/${item.slug}/${item.chapter}/${item.verse}`}>
                  {item.book} {item.chapter}:{item.verse}
                </Link>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
          <button
            type="button"
            className="btn line"
            onClick={() => {
              localStorage.removeItem("rd-pins");
              setPins([]);
            }}
          >
            Clear the table
          </button>
        </section>
      )}
    </div>
  );
}

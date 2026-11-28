import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useBible } from "../App.jsx";
import catalog from "../data/studies.json";
import { findBookHeading, findRefs, youtubeSearch, LINKS } from "../lib/scripture.js";

export function Studies() {
  const { books } = useBible();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(1);
  const needle = q.trim().toLowerCase();

  const weeks = useMemo(() => {
    return catalog.weeks.map((week) => ({
      ...week,
      studies: catalog.studies.filter((study) => {
        if (study.week !== week.n) return false;
        if (!needle) return true;
        return study.title.toLowerCase().includes(needle) || String(study.n) === needle;
      }),
    }));
  }, [needle]);

  return (
    <section className="studies">
      <p className="kicker">344 channel studies</p>
      <h1>The studies, by the passages they name.</h1>
      <p className="lede">
        These names come from the Rightly Dividing the Word of Truth archive. A name is the
        channel’s title for a lesson. Opening a study sets the cited passage on the desk. The desk
        shows the King James words and does not answer the title for you.
      </p>
      <p className="quiet">
        <a href={LINKS.archive}>Full archive</a>
        {" · "}
        <a href={LINKS.channel}>YouTube channel</a>
        {" · "}
        <a href={LINKS.blog}>Blog</a>
      </p>
      <form className="finder wide" onSubmit={(e) => e.preventDefault()}>
        <label htmlFor="study-find">Find a study by name or number</label>
        <input
          id="study-find"
          value={q}
          placeholder="2 Timothy 2:15"
          onChange={(e) => setQ(e.target.value)}
        />
      </form>
      {weeks.map((week) => (
        <details
          key={week.n}
          open={Boolean(needle) || open === week.n}
          onToggle={(e) => {
            if (e.currentTarget.open) setOpen(week.n);
          }}
        >
          <summary>
            <span>Week {week.n}</span>
            {week.title}
            <em>{week.studies.length}</em>
          </summary>
          <ol>
            {week.studies.map((study) => {
              const refs = books
                ? findRefs(study.title, books).concat(
                    findRefs(study.title, books).length ? [] : findBookHeading(study.title, books)
                  )
                : [];
              const first = refs[0];
              const to = first
                ? `/desk/${first.slug}/${first.chapter}/${first.verse}?study=${study.n}`
                : `/desk/2-timothy/2/15?study=${study.n}`;
              return (
                <li key={study.n} value={study.n}>
                  <div>
                    <strong>{study.title}</strong>
                    <span className="quiet">
                      {first
                        ? refs.map((ref) => ref.label).join(" · ")
                        : "This title does not name a chapter and verse. The desk opens 2 Timothy 2:15."}
                    </span>
                  </div>
                  <div className="row-actions">
                    <Link to={to}>Open the words</Link>
                    <a href={youtubeSearch(study.title)}>Search the channel</a>
                  </div>
                </li>
              );
            })}
          </ol>
        </details>
      ))}
    </section>
  );
}

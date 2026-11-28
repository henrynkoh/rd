import { Link } from "react-router-dom";
import { useBible } from "../App.jsx";
import { Passage } from "../components/Verse.jsx";
import { chapterVerses } from "../lib/scripture.js";

const PASSAGES = [
  {
    title: "Take heed how you build",
    slug: "1-corinthians",
    chapter: 3,
    start: 10,
    end: 15,
  },
  {
    title: "Study, and rightly divide",
    slug: "2-timothy",
    chapter: 2,
    start: 15,
    end: 15,
  },
  {
    title: "All scripture",
    slug: "2-timothy",
    chapter: 3,
    start: 16,
    end: 17,
  },
  {
    title: "Add thou not unto his words",
    slug: "proverbs",
    chapter: 30,
    start: 5,
    end: 6,
  },
  {
    title: "No private interpretation",
    slug: "2-peter",
    chapter: 1,
    start: 20,
    end: 21,
  },
];

export function Heed() {
  const { books, error } = useBible();
  if (error) return <p className="warn">{error}</p>;
  if (!books) return <p className="quiet">Opening the King James text…</p>;

  return (
    <section className="heed">
      <p className="kicker">1 Corinthians 3:10</p>
      <h1>Take heed how you build upon the words.</h1>
      <p className="lede">
        The aim of this desk is the caution written in 1 Corinthians 3:10: another builds, and
        every person is told to take heed how. Here, taking heed means staying with the words that
        are written, and not laying a human explanation on top of them.
      </p>
      {PASSAGES.map((item) => {
        const page = chapterVerses(books, item.slug, item.chapter);
        if (!page) return null;
        return (
          <article key={item.title} className="sheet heed-sheet">
            <h2>{item.title}</h2>
            <Passage verses={page.verses} start={item.start} end={item.end} />
            <Link to={`/desk/${item.slug}/${item.chapter}/${item.start}`}>
              Set {page.book} {item.chapter}:{item.start} on the desk
            </Link>
          </article>
        );
      })}
      <article className="sheet">
        <h2>A way to work</h2>
        <ol className="work">
          <li>Open one line.</li>
          <li>Read the lines before it and after it before you decide what a word is doing.</li>
          <li>Press the word. Read the other lines where that same word, in that spelling, is written.</li>
          <li>If two lines seem to speak differently, lay them side by side and read both. Do not erase either line.</li>
          <li>When you write, write it as your note. Leave the Bible line unchanged.</li>
        </ol>
        <Link className="btn gold" to="/desk/1-corinthians/3/10">
          Begin at 1 Corinthians 3:10
        </Link>
      </article>
    </section>
  );
}

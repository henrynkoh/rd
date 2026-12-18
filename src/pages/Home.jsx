import { Link } from "react-router-dom";
import { useBible } from "../App.jsx";
import { VerseWords } from "../components/Verse.jsx";
import catalog from "../data/studies.json";
import {
  dayOfYear,
  findRefs,
  verseText,
  LINKS,
} from "../lib/scripture.js";
import { VIDEOS, videoUrl } from "../lib/videos.js";

const STEPS = [
  ["Read the line", "The words stand as they are written. Nothing is placed in front of them."],
  ["Read the lines beside it", "The verse before and the verse after are the nearest context the page gives."],
  ["Follow one word", "Choose a word. The desk lists every other line in the King James text where that word is written."],
  ["Keep your note apart", "If you write what you saw, it stays your note, on this device, separate from the text."],
];

export function Home() {
  const { books, error } = useBible();
  const study = catalog.studies[(dayOfYear() - 1) % catalog.studies.length];
  const refs = books ? findRefs(study.title, books) : [];
  const place = refs[0] || { slug: "2-timothy", chapter: 2, verse: 15, verseEnd: 15 };
  const line = books ? verseText(books, place.slug, place.chapter, place.verse) : null;
  const aim = books ? verseText(books, "1-corinthians", 3, 10) : null;
  const hero = `${import.meta.env.BASE_URL}hero.jpg`;

  return (
    <>
      <section className="hero-wrap">
        <img
          className="hero"
          src={hero}
          alt="A man at a wooden table holds an open Holy Bible, with the Seattle skyline, the Space Needle, and a snow-covered mountain behind him. A small white dog with a pink bow, a tabby cat, and a basket of flowers sit beside the book. The picture is lettered 2 Timothy 2:15 (KJV), Rightly Dividing the Word of Truth."
        />
      </section>

      <section className="promise">
        <p className="kicker">For a lay reader</p>
        <h1>The words, as written.</h1>
        <p className="lede">
          RightlyDividingKJV is a desk for the King James Bible. You set a line down, read the
          lines around it, and follow a word to the other places it is written. The desk does not
          add a teacher’s opinion, a denomination’s doctrine, or a scholar’s theory to the words.
        </p>
        {aim && (
          <blockquote className="aim">
            <VerseWords text={aim.text} />
            <cite>1 Corinthians 3:10</cite>
          </blockquote>
        )}
        <div className="actions">
          <Link className="btn gold" to={`/desk/${place.slug}/${place.chapter}/${place.verse}`}>
            Open today’s line
          </Link>
          <Link className="btn" to="/read/2-timothy/2">
            Read the book
          </Link>
          <Link className="btn line" to="/heed">
            Take heed how you build
          </Link>
        </div>
        {error && <p className="warn">{error}</p>}
      </section>

      <section className="panel today">
        <div className="panel-head">
          <p className="kicker">Today’s line</p>
          <h2>{line ? `${line.book} ${line.chapter}:${line.verse}` : "2 Timothy 2:15"}</h2>
        </div>
        {line ? (
          <p className="scripture big">
            <VerseWords
              text={line.text}
              onWord={(word) => {
                window.location.hash = `#/desk/${line.slug}/${line.chapter}/${line.verse}?word=${encodeURIComponent(word)}`;
              }}
            />
          </p>
        ) : (
          <p className="quiet">Opening the King James text…</p>
        )}
        <p className="quiet">
          {refs.length
            ? `Channel study ${study.n}: ${study.title}. The title is the channel’s name. The line above is the text it cites.`
            : `Channel study ${study.n}, “${study.title},” does not name a chapter and verse. The line above is 2 Timothy 2:15.`}
        </p>
      </section>

      <section className="steps">
        {STEPS.map(([title, body], i) => (
          <article key={title}>
            <span>0{i + 1}</span>
            <h3>{title}</h3>
            <p>{body}</p>
          </article>
        ))}
      </section>

      <section className="library">
        <p className="kicker">Where the lessons live</p>
        <h2>The channel, the archive, and this desk</h2>
        <p>
          The spoken lessons are on the YouTube channel. The 344 written study names are in the
          archive. This desk opens the passage a study names, and stops at the words.
        </p>
        <div className="link-grid">
          <a href={LINKS.channel}>YouTube · @rightlydividingkjv</a>
          <a href={LINKS.blog}>Rightly Dividing KJV blog</a>
          <a href={LINKS.archive}>Complete 344-study archive</a>
          <a href={LINKS.hub}>Study hub</a>
          <a href={LINKS.master}>Master hub</a>
          <a href={LINKS.dashboard}>Mission control</a>
          <a href={LINKS.activity}>Daily activity</a>
          <Link to="/studies">Open the 344 studies here</Link>
        </div>

        <div className="latest">
          <p className="kicker">Latest from the channel</p>
          <ul>
            {VIDEOS.slice(0, 5).map((video) => (
              <li key={video.id}>
                <a href={videoUrl(video.id)} target="_blank" rel="noopener noreferrer">
                  {video.title}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="sns-section">
          <div className="sns-header">
            <p className="kicker">SNS & Communication Networks</p>
            <span className="sns-sub">Naver Blog, Band communities, and TikTok</span>
          </div>
          <div className="sns-grid">
            <a
              href={LINKS.naverBlog}
              target="_blank"
              rel="noopener noreferrer"
              className="sns-card"
            >
              <div className="sns-icon naver">N</div>
              <div className="sns-info">
                <span className="sns-name">Naver Blog</span>
                <span className="sns-url">blog.naver.com/henrynkoh</span>
              </div>
              <span className="sns-arrow">↗</span>
            </a>

            <a
              href={LINKS.bandPage}
              target="_blank"
              rel="noopener noreferrer"
              className="sns-card"
            >
              <div className="sns-icon band">BAND</div>
              <div className="sns-info">
                <span className="sns-name">Band Page</span>
                <span className="sns-url">band.us/page/104740228</span>
              </div>
              <span className="sns-arrow">↗</span>
            </a>

            <a
              href={LINKS.bandGroup}
              target="_blank"
              rel="noopener noreferrer"
              className="sns-card"
            >
              <div className="sns-icon band">BAND</div>
              <div className="sns-info">
                <span className="sns-name">Band Community</span>
                <span className="sns-url">band.us/band/82687669/post</span>
              </div>
              <span className="sns-arrow">↗</span>
            </a>

            <a
              href={LINKS.bandMyPost}
              target="_blank"
              rel="noopener noreferrer"
              className="sns-card"
            >
              <div className="sns-icon band">BAND</div>
              <div className="sns-info">
                <span className="sns-name">My Band Posts</span>
                <span className="sns-url">band.us/my/post</span>
              </div>
              <span className="sns-arrow">↗</span>
            </a>

            <a
              href={LINKS.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              className="sns-card"
            >
              <div className="sns-icon tiktok">TikTok</div>
              <div className="sns-info">
                <span className="sns-name">TikTok Channel</span>
                <span className="sns-url">@rightlydividingkjv</span>
              </div>
              <span className="sns-arrow">↗</span>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

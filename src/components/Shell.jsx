import { NavLink } from "react-router-dom";
import { LINKS } from "../lib/scripture.js";

const NAV = [
  ["The book", "/read/genesis/1"],
  ["The desk", "/desk/2-timothy/2/15"],
  ["A word", "/words"],
  ["Studies", "/studies"],
  ["Take heed", "/heed"],
];

export function Shell({ children }) {
  return (
    <div className="shell">
      <a className="skip" href="#content">
        Skip to the text
      </a>
      <header className="topbar">
        <NavLink to="/" className="brand">
          <span className="brand-kicker">King James · as written</span>
          RightlyDividingKJV
        </NavLink>
        <nav className="nav" aria-label="Study">
          {NAV.map(([label, to]) => (
            <NavLink key={to} to={to}>
              {label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main id="content">{children}</main>
      <footer className="foot">
        <p>
          The lines on this desk are the King James text. Notes you write stay on this device.
          This desk does not add a meaning.
        </p>
        <p className="foot-links">
          <a href={LINKS.channel}>YouTube channel</a>
          <a href={LINKS.blog}>Blog</a>
          <a href={LINKS.hub}>Study hub</a>
          <a href={LINKS.archive}>344-study archive</a>
          <a href={LINKS.master}>Master hub</a>
          <a href={LINKS.activity}>Daily activity</a>
          <a href={LINKS.soundcare}>SoundCare affiliate</a>
          <a href={LINKS.naverBlog} target="_blank" rel="noopener noreferrer">Naver Blog</a>
          <a href={LINKS.bandPage} target="_blank" rel="noopener noreferrer">Band Page</a>
          <a href={LINKS.bandGroup} target="_blank" rel="noopener noreferrer">Band Community</a>
          <a href={LINKS.bandMyPost} target="_blank" rel="noopener noreferrer">My Band</a>
          <a href={LINKS.tiktok} target="_blank" rel="noopener noreferrer">TikTok</a>
        </p>
        <p className="fine">
          RightlyDividingKJV is an affiliate site of{" "}
          <a href={LINKS.soundcare}>SoundCare</a>. The King James Bible is in the public domain.
        </p>
      </footer>
    </div>
  );
}

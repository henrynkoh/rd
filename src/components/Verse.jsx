import { splitWords } from "../lib/scripture.js";

export function VerseWords({ text, active = "", onWord }) {
  const parts = splitWords(text);
  return parts.map((part, i) => {
    if (!/^[A-Za-z]/.test(part)) {
      return <span key={i}>{part}</span>;
    }
    const on = active && part.toLowerCase() === active.toLowerCase();
    return (
      <button
        key={i}
        type="button"
        className={on ? "word on" : "word"}
        onClick={() => onWord?.(part)}
      >
        {part}
      </button>
    );
  });
}

export function Passage({ verses, start = 1, end, activeVerse, onPick, onWord, activeWord }) {
  const last = end || verses.length;
  return (
    <div className="passage">
      {verses.slice(start - 1, last).map((text, i) => {
        const n = start + i;
        return (
          <p key={n} className={n === activeVerse ? "line current" : "line"} id={`v${n}`}>
            <button type="button" className="verse-no" onClick={() => onPick?.(n)}>
              {n}
            </button>
            <VerseWords text={text} active={n === activeVerse ? activeWord : ""} onWord={onWord} />
          </p>
        );
      })}
    </div>
  );
}

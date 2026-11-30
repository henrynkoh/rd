const EXTRA = [
  ["Psalm", "Psalms"],
  ["Song of Songs", "Song of Solomon"],
  ["Canticles", "Song of Solomon"],
  ["1 Cor", "1 Corinthians"],
  ["2 Cor", "2 Corinthians"],
  ["1 Thess", "1 Thessalonians"],
  ["2 Thess", "2 Thessalonians"],
  ["1 Tim", "1 Timothy"],
  ["2 Tim", "2 Timothy"],
  ["1 Pet", "1 Peter"],
  ["2 Pet", "2 Peter"],
  ["1 Jn", "1 John"],
  ["2 Jn", "2 John"],
  ["3 Jn", "3 John"],
  ["1 Sam", "1 Samuel"],
  ["2 Sam", "2 Samuel"],
  ["1 Kgs", "1 Kings"],
  ["2 Kgs", "2 Kings"],
  ["1 Chr", "1 Chronicles"],
  ["2 Chr", "2 Chronicles"],
  ["Eph", "Ephesians"],
  ["Rom", "Romans"],
  ["Matt", "Matthew"],
  ["Gen", "Genesis"],
  ["Exod", "Exodus"],
  ["Lev", "Leviticus"],
  ["Num", "Numbers"],
  ["Deut", "Deuteronomy"],
  ["Josh", "Joshua"],
  ["Judg", "Judges"],
  ["Ps", "Psalms"],
  ["Prov", "Proverbs"],
  ["Eccl", "Ecclesiastes"],
  ["Isa", "Isaiah"],
  ["Jer", "Jeremiah"],
  ["Lam", "Lamentations"],
  ["Ezek", "Ezekiel"],
  ["Dan", "Daniel"],
  ["Hos", "Hosea"],
  ["Joel", "Joel"],
  ["Amos", "Amos"],
  ["Obad", "Obadiah"],
  ["Jonah", "Jonah"],
  ["Mic", "Micah"],
  ["Nah", "Nahum"],
  ["Hab", "Habakkuk"],
  ["Zeph", "Zephaniah"],
  ["Hag", "Haggai"],
  ["Zech", "Zechariah"],
  ["Mal", "Malachi"],
  ["Col", "Colossians"],
  ["Phil", "Philippians"],
  ["Gal", "Galatians"],
  ["Heb", "Hebrews"],
  ["Rev", "Revelation"],
  ["Philem", "Philemon"],
  ["Tit", "Titus"],
  ["Jas", "James"],
  ["Mk", "Mark"],
  ["Lk", "Luke"],
  ["Jn", "John"],
];

const wordCache = new Map();

export function slugify(name) {
  return name.toLowerCase().replace(/\s+/g, "-");
}

export function bookIndex(books, slugOrName) {
  if (!books) return -1;
  const key = String(slugOrName).toLowerCase();
  return books.findIndex(
    (b) => slugify(b.name) === key || b.name.toLowerCase() === key
  );
}

export function findBookHeading(text, books) {
  if (!text || !books) return [];
  const names = books.map((b) => b.name).sort((a, b) => b.length - a.length);
  const found = [];
  const through = text.match(/([1-3]?\s?[A-Za-z]+(?:\s+[A-Za-z]+){0,3})\s+through\s+([1-3]?\s?[A-Za-z]+(?:\s+[A-Za-z]+){0,3})/i);
  const candidates = [];
  for (const name of names) {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
    const re = new RegExp(`(?:^|[^A-Za-z0-9])${escaped}\\s*[–—:-]`, "i");
    if (re.test(text)) candidates.push(name);
  }
  if (through) {
    for (const part of [through[1], through[2]]) {
      const hit = names.find((name) => part.trim().toLowerCase() === name.toLowerCase());
      if (hit) candidates.push(hit);
    }
  }
  const seen = new Set();
  for (const name of candidates) {
    if (seen.has(name)) continue;
    seen.add(name);
    found.push({
      book: name,
      slug: slugify(name),
      chapter: 1,
      verse: 1,
      verseEnd: 1,
      chapterEnd: 1,
      label: `${name} 1`,
    });
  }
  return found;
}

export function findRefs(text, books) {
  if (!text || !books) return [];
  const names = books.map((b) => ({ label: b.name, name: b.name }));
  for (const [alias, canon] of EXTRA) {
    if (books.some((b) => b.name === canon)) names.push({ label: alias, name: canon });
  }
  names.sort((a, b) => b.label.length - a.label.length);
  const lower = text.toLowerCase();
  const found = [];
  let i = 0;
  while (i < text.length) {
    let hit = null;
    for (const entry of names) {
      const lab = entry.label.toLowerCase();
      if (!lower.startsWith(lab, i)) continue;
      const before = i > 0 ? text[i - 1] : " ";
      if (/[A-Za-z0-9]/.test(before)) continue;
      const after = text.slice(i + entry.label.length);
      const m = after.match(/^\s+(\d+)(?::(\d+))?(?:\s*[–-]\s*(\d+))?/);
      if (!m) continue;
      const chapter = Number(m[1]);
      const hasVerse = Boolean(m[2]);
      const verse = hasVerse ? Number(m[2]) : 1;
      let verseEnd = verse;
      let chapterEnd = chapter;
      if (m[3]) {
        if (hasVerse) verseEnd = Number(m[3]);
        else chapterEnd = Number(m[3]);
      }
      hit = {
        book: entry.name,
        slug: slugify(entry.name),
        chapter,
        verse,
        verseEnd,
        chapterEnd,
        label: `${entry.name} ${chapter}${hasVerse ? `:${verse}${verseEnd !== verse ? `-${verseEnd}` : ""}` : chapterEnd !== chapter ? `-${chapterEnd}` : ""}`,
        consumed: entry.label.length + m[0].length,
      };
      break;
    }
    if (hit) {
      found.push(hit);
      i += Math.max(hit.consumed, 1);
    } else {
      i += 1;
    }
  }
  return found;
}

export function verseText(books, slug, chapter, verse) {
  const bi = bookIndex(books, slug);
  if (bi < 0) return null;
  const book = books[bi];
  const ch = book.chapters[chapter - 1];
  if (!ch) return null;
  const text = ch[verse - 1];
  if (text == null) return null;
  return { book: book.name, slug: slugify(book.name), chapter, verse, text, bi };
}

export function chapterVerses(books, slug, chapter) {
  const bi = bookIndex(books, slug);
  if (bi < 0) return null;
  const book = books[bi];
  const ch = book.chapters[chapter - 1];
  if (!ch) return null;
  return {
    book: book.name,
    slug: slugify(book.name),
    chapter,
    count: book.chapters.length,
    verses: ch,
  };
}

export function splitWords(text) {
  return text.split(/([A-Za-z]+(?:'[A-Za-z]+)*)/).filter((part) => part !== "");
}

export function collectWord(books, word) {
  const key = word.toLowerCase();
  if (wordCache.has(key)) return wordCache.get(key);
  const forms = {};
  const hits = [];
  books.forEach((book, bi) => {
    book.chapters.forEach((ch, ci) => {
      ch.forEach((text, vi) => {
        const tokens = text.match(/[A-Za-z]+(?:'[A-Za-z]+)*/g);
        if (!tokens) return;
        let found = false;
        for (const token of tokens) {
          if (token.toLowerCase() === key) {
            found = true;
            forms[token] = (forms[token] || 0) + 1;
          }
        }
        if (found) {
          hits.push({
            bi,
            book: book.name,
            slug: slugify(book.name),
            chapter: ci + 1,
            verse: vi + 1,
            text,
          });
        }
      });
    });
  });
  const result = { word: key, forms, hits };
  wordCache.set(key, result);
  return result;
}

export function collectPhrase(books, phrase) {
  const q = phrase.trim().toLowerCase();
  const hits = [];
  if (q.length < 2) return hits;
  books.forEach((book) => {
    book.chapters.forEach((ch, ci) => {
      ch.forEach((text, vi) => {
        if (text.toLowerCase().includes(q)) {
          hits.push({
            book: book.name,
            slug: slugify(book.name),
            chapter: ci + 1,
            verse: vi + 1,
            text,
          });
        }
      });
    });
  });
  return hits;
}

export function hasExactForm(text, form) {
  const tokens = text.match(/[A-Za-z]+(?:'[A-Za-z]+)*/g) || [];
  return tokens.some((token) => token === form);
}

export function refLabel(book, chapter, verse) {
  return `${book} ${chapter}:${verse}`;
}

export const OT_COUNT = 39;

export const LINKS = {
  channel: "https://www.youtube.com/@rightlydividingkjv",
  blog: "https://rightlydividingkjv.blogspot.com",
  hub: "https://henrynkoh.github.io/rightlydividingkjv/index.html",
  archive: "https://henrynkoh.github.io/rightlydividingkjv/archive-index.html",
  master: "https://henrynkoh.github.io/rightlydividingkjv/master_hub.html",
  dashboard: "https://henrynkoh.github.io/rightlydividingkjv/dashboard.html",
  activity: "https://henrynkoh.github.io/rightlydividingkjv/activity.html",
  pages: "https://henrynkoh.github.io/rightlydividingkjv/",
  soundcare: "https://soundcarewa.com/",
  naverBlog: "https://blog.naver.com/henrynkoh",
  bandPage: "https://www.band.us/page/104740228",
  bandGroup: "https://www.band.us/band/82687669/post",
  bandMyPost: "https://www.band.us/my/post",
  tiktok: "https://www.tiktok.com/@rightlydividingkjv",
};

export function youtubeSearch(title) {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(
    `${title} Rightly Dividing KJV`
  )}`;
}

export function dayOfYear(date = new Date()) {
  const start = new Date(date.getFullYear(), 0, 0);
  return Math.floor((date - start) / 86400000);
}

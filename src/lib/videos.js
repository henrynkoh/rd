import data from "../data/videos.json";
import { findRefs } from "./scripture.js";

export const VIDEOS = data.videos;

export function videoUrl(id) {
  return `https://www.youtube.com/watch?v=${id}`;
}

// Lessons whose title names a passage that contains this verse.
export function videosForVerse(books, slug, chapter, verse) {
  if (!books) return [];
  return VIDEOS.filter((video) =>
    findRefs(video.title, books).some(
      (ref) =>
        ref.slug === slug &&
        chapter >= ref.chapter &&
        chapter <= ref.chapterEnd &&
        (ref.chapter !== ref.chapterEnd || (verse >= ref.verse && verse <= ref.verseEnd))
    )
  );
}

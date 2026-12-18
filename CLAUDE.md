# RightlyDividingKJV site — instructions for AI assistants

Read this before changing anything in this repo. Codex reads AGENTS.md, which points here.

## What this is
A King James Bible study desk (React 19 + Vite 6, react-router 7), served by GitHub Pages
at https://henrynkoh.github.io/rd/ from `main` (workflow `.github/workflows/pages.yml`).

## Commands
- `npm install` then `npm run dev` → http://localhost:5173/rd/
- `npm run build` must pass before any pull request.

## Rules
1. The site shows KJV text only. Never add explanation, commentary or summaries of a verse.
   Links to the channel's lessons are fine; the lesson title stays the channel's own wording.
2. Scripture comes only from `public/kjv.json`. Never type a verse by hand.
3. `src/data/studies.json` is the 344-study curriculum (12 weeks). Do not reword titles.
4. Outside links live in `LINKS` in `src/lib/scripture.js`; change them there only.
5. Change only what was asked. Check `git diff` before committing: nothing else may change.
6. "Done" means checked: run `npm run build`, open the page you changed, and confirm it renders.
7. Work on a branch and open a pull request. Never push to `main`; henry merges.

## Lessons learned (one line per correction, newest first)
- (none yet)

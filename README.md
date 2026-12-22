# RecallCards — Study Flashcards

**Palto, yaad karo, pakka karo.** A free, mobile-first flashcard app that runs
entirely in the browser — no account, no backend.

Live: https://siddhesh3586.github.io/study-flashcards/

## Features
- 3 starter decks (sample content): JavaScript, English Words, India GK — 10 cards each
- 3D flip cards (tap / Space), keyboard navigation (←/→), mark cards
  **Pakka yaad hai** ✅ or **Abhi kachcha hai** 😬 (keys 2 / 1)
- Progress bar, mastered %, streak counter, shuffle, “sirf kachche cards” filter
- ⚡ Quiz mode: 8 multiple-choice questions generated from the deck, best score saved
- ✍️ Add your own cards to “Mera Deck”, search/browse all cards, delete custom cards
- Everything (progress, custom cards, streak, best score) is saved in
  `localStorage` — data never leaves the browser

## Tech
Plain HTML + CSS + vanilla JavaScript. No frameworks, no build step.
Spring easing, staggered entrances, count-ups, sheen progress bars,
`prefers-reduced-motion` support, SEO meta + inline SVG favicon.

## Run locally
Open `index.html` in any browser, or serve the folder with any static server.

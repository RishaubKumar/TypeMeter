# TypeMeter - Typing Speed Tester

A simple single-page typing speed tester built with plain HTML, CSS, and JavaScript.

## How to run
- Download or clone this folder.
- Open `index.html` in any modern browser (no build tools needed).

## Features
- Random text passages (8+ samples) rendered as per-character spans.
- Timer options: 30s / 60s / 120s; starts on first keystroke.
- Live metrics: WPM, accuracy, time left, typed chars, correct chars.
- Per-character highlighting (green = correct, red = incorrect), backspace fixes.
- Ends on timeout or when the passage is completed.
- Best WPM per duration saved in localStorage.
- Progress bar, responsive layout, accessible focus states.
- Congratulatory message when you beat your best score.

## Controls
- Time buttons: choose 30/60/120 seconds (resets test).
- Restart: resets stats and keeps the same passage.
- New passage: loads a different random passage and resets.

Tip: Click anywhere in the test card to focus, then start typing. Backspace to correct.

## Files
- `index.html` — page structure and UI
- `styles.css` — minimal, responsive styles
- `script.js` — typing logic, timer, metrics, storage

## Notes
- No external libraries or network calls.
- Easy to extend: add more texts in `SAMPLE_TEXTS` inside `script.js`.

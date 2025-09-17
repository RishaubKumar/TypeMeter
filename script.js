// Typing Speed Tester - Vanilla JS
// Core logic: render text, capture keystrokes, update highlights & metrics, handle timer & results.

// ------------------------ Sample Texts ------------------------
// Add or edit texts below. Keep them short to medium for variety.
const SAMPLE_TEXTS = [
  "The quick brown fox jumps over the lazy dog.",
  "Simplicity is the soul of efficiency. Write little, do much.",
  "In the middle of difficulty lies opportunity.",
  "JavaScript powers the interactive web. Small functions build big ideas.",
  "Measure twice, cut once. Plan your code, then type with confidence.",
  "Typing speed is useful, but accuracy makes speed meaningful.",
  "When in doubt, leave it out. Clarity beats cleverness every time.",
  "Stay curious. A small improvement today compounds into mastery tomorrow."
];

// ------------------------ DOM Refs ------------------------
const passageEl = document.getElementById('passage');
const hiddenInput = document.getElementById('hidden-input');
const timeButtons = Array.from(document.querySelectorAll('.time-btn'));
const bestDurationEl = document.getElementById('best-duration');
const bestWpmEl = document.getElementById('best-wpm');
const progressBar = document.getElementById('progress-bar');

// Live metrics
const timeLeftEl = document.getElementById('time-left');
const wpmEl = document.getElementById('wpm');
const accuracyEl = document.getElementById('accuracy');
const typedEl = document.getElementById('typed');
const correctEl = document.getElementById('correct');

// Controls and results
const restartBtn = document.getElementById('restart-btn');
const newBtn = document.getElementById('new-btn');
const resultsCard = document.getElementById('results');
const finalWpmEl = document.getElementById('final-wpm');
const finalAccuracyEl = document.getElementById('final-accuracy');
const finalCorrectEl = document.getElementById('final-correct');
const finalTypedEl = document.getElementById('final-typed');
const congratsEl = document.getElementById('congrats');

// ------------------------ State ------------------------
let targetText = '';
let currentIndex = 0; // next expected character index in targetText
let totalTyped = 0;   // total keypresses that are character inputs
let correctChars = 0; // correct characters typed so far
let started = false;
let finished = false;

let durationSec = 60; // default duration
let timeLeft = durationSec;
let tickInterval = null; // setInterval id
let startTimestamp = null; // ms

// ------------------------ Utils ------------------------
function randomText() {
  return SAMPLE_TEXTS[Math.floor(Math.random() * SAMPLE_TEXTS.length)];
}

function saveBest(duration, wpm) {
  const key = `bestWpm_${duration}`;
  const current = Number(localStorage.getItem(key) || 0);
  if (wpm > current) localStorage.setItem(key, String(Math.floor(wpm)));
}

function getBest(duration) {
  const key = `bestWpm_${duration}`;
  return Number(localStorage.getItem(key) || 0);
}

function minutesSinceStart() {
  if (!startTimestamp) return 0;
  const elapsedMs = Date.now() - startTimestamp;
  return elapsedMs / 60000;
}

// ------------------------ Rendering ------------------------
// Render the targetText into per-character spans so we can color them.
function renderText(text) {
  passageEl.innerHTML = '';
  const frag = document.createDocumentFragment();
  for (let i = 0; i < text.length; i++) {
    const span = document.createElement('span');
    span.textContent = text[i];
    span.className = 'char';
    if (i === 0) span.classList.add('current');
    frag.appendChild(span);
  }
  passageEl.appendChild(frag);
}

function setCurrentCursor(index) {
  const spans = passageEl.children;
  for (let i = 0; i < spans.length; i++) spans[i].classList.remove('current');
  if (spans[index]) spans[index].classList.add('current');
}

// ------------------------ Metrics ------------------------
// Update WPM, Accuracy, Typed counts, and progress bar every second.
function updateMetrics() {
  const elapsedMin = Math.max(minutesSinceStart(), 1 / 60000); // avoid divide by zero
  const wpm = ((correctChars / 5) / elapsedMin);
  const accuracy = totalTyped > 0 ? (correctChars / totalTyped) * 100 : 100;

  wpmEl.textContent = String(Math.floor(wpm));
  accuracyEl.textContent = `${accuracy.toFixed(1)}%`;
  typedEl.textContent = String(totalTyped);
  correctEl.textContent = String(correctChars);

  const progressed = 100 * (1 - (timeLeft / durationSec));
  progressBar.style.width = `${Math.min(100, Math.max(0, progressed))}%`;
}

// ------------------------ Test Lifecycle ------------------------
function startTest() {
  if (started) return;
  started = true;
  startTimestamp = Date.now();
  // Timer tick every 1s
  tickInterval = setInterval(() => {
    if (finished) return clearInterval(tickInterval);
    timeLeft -= 1;
    timeLeftEl.textContent = String(timeLeft);
    updateMetrics();
    if (timeLeft <= 0) finishTest();
  }, 1000);
}

function finishTest() {
  if (finished) return;
  finished = true;
  clearInterval(tickInterval);
  setCurrentCursor(-1);
  hiddenInput.blur();

  // Final metrics
  const elapsedMin = Math.max(minutesSinceStart(), durationSec / 60); // ensure full duration when timer ends
  const finalWpm = ((correctChars / 5) / elapsedMin);
  const finalAcc = totalTyped > 0 ? (correctChars / totalTyped) * 100 : 100;

  finalWpmEl.textContent = String(Math.floor(finalWpm));
  finalAccuracyEl.textContent = `${finalAcc.toFixed(1)}%`;
  finalCorrectEl.textContent = String(correctChars);
  finalTypedEl.textContent = String(totalTyped);

  // Persistence and congrats
  const prevBest = getBest(durationSec);
  const beatBest = Math.floor(finalWpm) > prevBest;
  saveBest(durationSec, finalWpm);
  bestWpmEl.textContent = String(getBest(durationSec));
  congratsEl.classList.toggle('hidden', !beatBest);

  resultsCard.classList.remove('hidden');
}

function resetTest({ newRandomText = false } = {}) {
  // Reset state
  started = false;
  finished = false;
  currentIndex = 0;
  totalTyped = 0;
  correctChars = 0;
  timeLeft = durationSec;
  startTimestamp = null;
  clearInterval(tickInterval);

  // Pick text
  if (newRandomText || !targetText) targetText = randomText();
  renderText(targetText);
  setCurrentCursor(0);

  // Reset UI
  timeLeftEl.textContent = String(timeLeft);
  wpmEl.textContent = '0';
  accuracyEl.textContent = '100.0%';
  typedEl.textContent = '0';
  correctEl.textContent = '0';
  progressBar.style.width = '0%';
  resultsCard.classList.add('hidden');
  congratsEl.classList.add('hidden');

  // Ensure focus capture
  hiddenInput.value = '';
  hiddenInput.focus();

  // Load best for duration
  bestDurationEl.textContent = String(durationSec);
  bestWpmEl.textContent = String(getBest(durationSec));
}

// ------------------------ Input Handling ------------------------
// We capture keydown, filter for visible characters and backspace, and apply classes.
function handleKeydown(event) {
  if (finished) return;

  const key = event.key;

  // Start timer on first keystroke
  if (!started) startTest();

  // Backspace: move index back, adjust counts
  if (key === 'Backspace') {
    if (currentIndex === 0) return;
    event.preventDefault();
    // Remove correctness for the last char
    const span = passageEl.children[currentIndex - 1];
    if (!span) return;
    if (span.classList.contains('correct')) {
      correctChars = Math.max(0, correctChars - 1);
    }
    // Reduce totalTyped if that keystroke previously counted
    totalTyped = Math.max(0, totalTyped - 1);
    span.classList.remove('correct', 'wrong');
    currentIndex -= 1;
    setCurrentCursor(currentIndex);
    updateMetrics();
    return;
  }

  // Ignore control keys (Shift, Ctrl, etc.)
  if (key.length !== 1) return;

  // Keep hidden input synced minimally (not used for logic)
  hiddenInput.value += key;

  const expected = targetText[currentIndex];
  const span = passageEl.children[currentIndex];
  if (!span) return;

  totalTyped += 1;
  if (key === expected) {
    span.classList.add('correct');
    correctChars += 1;
  } else {
    span.classList.add('wrong');
  }
  currentIndex += 1;
  setCurrentCursor(currentIndex);
  updateMetrics();

  // Completed passage
  if (currentIndex >= targetText.length) finishTest();
}

// ------------------------ Controls ------------------------
function selectDuration(seconds) {
  durationSec = seconds;
  timeButtons.forEach(btn => {
    const isActive = Number(btn.dataset.seconds) === seconds;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  });
  resetTest({ newRandomText: false });
}

function wireControls() {
  // Clicking anywhere on test card focuses hidden input
  document.querySelector('.test-area').addEventListener('click', () => hiddenInput.focus());

  // Time buttons
  timeButtons.forEach(btn => {
    btn.addEventListener('click', () => selectDuration(Number(btn.dataset.seconds)));
  });

  // Restart: same text
  restartBtn.addEventListener('click', () => resetTest({ newRandomText: false }));

  // New passage: different text
  newBtn.addEventListener('click', () => resetTest({ newRandomText: true }));

  // Keystrokes
  window.addEventListener('keydown', handleKeydown);
}

// ------------------------ Init ------------------------
function init() {
  targetText = randomText();
  renderText(targetText);
  bestDurationEl.textContent = String(durationSec);
  bestWpmEl.textContent = String(getBest(durationSec));
  timeLeftEl.textContent = String(durationSec);
  setCurrentCursor(0);
  wireControls();
  // Autofocus for convenience
  setTimeout(() => hiddenInput.focus(), 0);
}

init();



const $ = id => document.getElementById(id);
const input = $("input"), wordEl = $("word"), field = $("field");

const BASE_SECONDS = 7;      // fall time at level 0, plus time per letter
const SECONDS_PER_LETTER = 0.6;
const SPEED_UP = 1.07;        // speed multiplier per level
const WORDS_PER_LEVEL = 3;
const MAX_SPEED = 2.2;
const WORDS_PER_TIER = 8;     // words caught before harder words appear
const COMBO_FROM = 5;

// Strip diacritics and tatweel only. Hamza forms and ه/ة stay distinct.
const clean = s => s.normalize("NFC").replace(/[\u064B-\u0652\u0670\u0640]/g, "");

const text = $("text");
let state = null, bags = [], last = 0;

function nextWord() {
  const tier = Math.min(Math.floor(state.caught / WORDS_PER_TIER), window.WORDS.length - 1);
  if (!bags[tier]?.length) {
    const bag = bags[tier] = [...window.WORDS[tier]];
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
  }
  state.word = clean(bags[tier].pop());
  state.dirty = false;  // true after any wrong character in this word
  state.progress = 0;   // 0 = top, 1 = landed
  input.value = state.prev = "";
  draw();
  wordEl.style.top = "0px";
}

// Colour the correct prefix. Spans split Arabic letter joining in some browsers,
// so a gradient over one text node is used instead.
function draw() {
  const typed = clean(input.value);
  let n = 0;
  while (n < typed.length && typed[n] === state.word[n]) n++;
  text.textContent = state.word;
  const pct = (n / state.word.length) * 100;
  const wrong = typed.length > n;
  wordEl.classList.toggle("wrong", wrong);
  text.style.backgroundImage = `linear-gradient(to left, #5b21b6 ${pct}%, #8b93b8 ${pct}%)`;
}

function hud() {
  $("score").textContent = state.score;
  $("streak").textContent = state.streak;
  $("combo").hidden = state.streak < COMBO_FROM;
  $("combo").textContent = `كومبو ×${state.streak}`;
  $("lives").textContent = "●".repeat(state.lives) + "○".repeat(3 - state.lives);
}

function start() {
  state = { score: 0, streak: 0, lives: 3, caught: 0 };
  bags = [];
  $("panel").hidden = true;
  wordEl.hidden = false;
  input.disabled = false;
  input.focus();
  hud();
  nextWord();
  last = performance.now();
  requestAnimationFrame(tick);
}

function end() {
  input.disabled = true;
  wordEl.hidden = true;
  $("combo").hidden = true;
  $("title").textContent = "انتهت اللعبة";
  $("message").textContent = `نقاطك ${state.score}، وكتبت ${state.caught} كلمة.`;
  $("start").textContent = "العب مرة ثانية";
  $("panel").hidden = false;
  state = null;
}

function tick(now) {
  if (!state) return;
  const dt = Math.min((now - last) / 1000, 0.1); // no jumps after a hidden tab
  last = now;
  const level = Math.floor(state.caught / WORDS_PER_LEVEL);
  const speed = Math.min(SPEED_UP ** level, MAX_SPEED);
  state.progress += dt * speed / (BASE_SECONDS + SECONDS_PER_LETTER * state.word.length);
  wordEl.style.top = Math.min(state.progress, 1) * (field.clientHeight - wordEl.offsetHeight) + "px";
  if (state.progress >= 1) {
    state.lives--;
    state.streak = 0;
    hud();
    if (!state.lives) return end();
    nextWord();
  }
  requestAnimationFrame(tick);
}

input.addEventListener("input", () => {
  if (!state) return;
  const typed = clean(input.value);
  // New characters are those after the unchanged prefix (step 2 will log these).
  let same = 0;
  while (same < state.prev.length && state.prev[same] === typed[same]) same++;
  for (let i = same; i < typed.length; i++) {
    if (typed[i] !== state.word[i]) { state.streak = 0; state.dirty = true; }
  }
  state.prev = typed;
  draw();
  if (typed === state.word) {
    state.caught++;
    state.streak = state.dirty ? 0 : state.streak + 1;
    state.score += state.word.length * 10 + state.streak;
    nextWord();
  }
  hud();
});
["paste", "drop"].forEach(e => input.addEventListener(e, ev => ev.preventDefault()));
$("start").addEventListener("click", start);

// Keep the game above the phone keyboard.
const fit = () => { $("app").style.height = visualViewport.height + "px"; scrollTo(0, 0); };
if (window.visualViewport) visualViewport.addEventListener("resize", fit);

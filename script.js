const SUBJECTS = [
  { key: "yo", label: "yo", en: "I" },
  { key: "tu", label: "tú", en: "you" },
  { key: "el", label: "él/ella/usted", en: "he/she/you" },
  { key: "nosotros", label: "nosotros", en: "we" },
  { key: "ellos", label: "ellos/ustedes", en: "they/you all" },
];

const FORMS = {
  imperfect: { label: "Imperfect", meaning: "used to do it", icon: "👶", era: "past" },
  past_continuous: { label: "Past continuous", meaning: "was doing it", icon: "🔄", era: "past" },
  preterite: { label: "Preterite", meaning: "did it", icon: "✅", era: "past" },
  present: { label: "Present", meaning: "do it", icon: "✔️", era: "present" },
  near_future: { label: "Near future", meaning: "am going to do it", icon: "👣➡️", era: "future" },
  simple_future: { label: "Simple future", meaning: "will do it", icon: "🤝", era: "future" },
};

const STARTER_VERBS = ["hablar", "comer", "vivir", "tener", "venir"];
const TENSE_KEYS = Object.keys(FORMS);
const MOLE_ROUND_SIZE = 10;
const MOLE_SECONDS = 10;
const MOLE_HIT_POINTS = 10;
const MOLE_STREAK_BONUS = 2;
const MOLE_MAX_SCORE = MOLE_ROUND_SIZE * (MOLE_HIT_POINTS + MOLE_SECONDS)
  + MOLE_STREAK_BONUS * MOLE_ROUND_SIZE * (MOLE_ROUND_SIZE - 1) / 2;

const IR_PRESENT = {
  yo: "voy",
  tu: "vas",
  el: "va",
  nosotros: "vamos",
  ellos: "van",
};

const ESTAR_IMPERFECT = {
  yo: "estaba",
  tu: "estabas",
  el: "estaba",
  nosotros: "estábamos",
  ellos: "estaban",
};

const VERBS = {
  hablar: {
    infinitive: "hablar",
    gerund: "hablando",
    imperfect: { yo: "hablaba", tu: "hablabas", el: "hablaba", nosotros: "hablábamos", ellos: "hablaban" },
    preterite: { yo: "hablé", tu: "hablaste", el: "habló", nosotros: "hablamos", ellos: "hablaron" },
    present: { yo: "hablo", tu: "hablas", el: "habla", nosotros: "hablamos", ellos: "hablan" },
    simple_future: { yo: "hablaré", tu: "hablarás", el: "hablará", nosotros: "hablaremos", ellos: "hablarán" },
  },
  comer: {
    infinitive: "comer",
    gerund: "comiendo",
    imperfect: { yo: "comía", tu: "comías", el: "comía", nosotros: "comíamos", ellos: "comían" },
    preterite: { yo: "comí", tu: "comiste", el: "comió", nosotros: "comimos", ellos: "comieron" },
    present: { yo: "como", tu: "comes", el: "come", nosotros: "comemos", ellos: "comen" },
    simple_future: { yo: "comeré", tu: "comerás", el: "comerá", nosotros: "comeremos", ellos: "comerán" },
  },
  vivir: {
    infinitive: "vivir",
    gerund: "viviendo",
    imperfect: { yo: "vivía", tu: "vivías", el: "vivía", nosotros: "vivíamos", ellos: "vivían" },
    preterite: { yo: "viví", tu: "viviste", el: "vivió", nosotros: "vivimos", ellos: "vivieron" },
    present: { yo: "vivo", tu: "vives", el: "vive", nosotros: "vivimos", ellos: "viven" },
    simple_future: { yo: "viviré", tu: "vivirás", el: "vivirá", nosotros: "viviremos", ellos: "vivirán" },
  },
  tener: {
    infinitive: "tener",
    gerund: "teniendo",
    imperfect: { yo: "tenía", tu: "tenías", el: "tenía", nosotros: "teníamos", ellos: "tenían" },
    preterite: { yo: "tuve", tu: "tuviste", el: "tuvo", nosotros: "tuvimos", ellos: "tuvieron" },
    present: { yo: "tengo", tu: "tienes", el: "tiene", nosotros: "tenemos", ellos: "tienen" },
    simple_future: { yo: "tendré", tu: "tendrás", el: "tendrá", nosotros: "tendremos", ellos: "tendrán" },
  },
  venir: {
    infinitive: "venir",
    gerund: "viniendo",
    imperfect: { yo: "venía", tu: "venías", el: "venía", nosotros: "veníamos", ellos: "venían" },
    preterite: { yo: "vine", tu: "viniste", el: "vino", nosotros: "vinimos", ellos: "vinieron" },
    present: { yo: "vengo", tu: "vienes", el: "viene", nosotros: "venimos", ellos: "vienen" },
    simple_future: { yo: "vendré", tu: "vendrás", el: "vendrá", nosotros: "vendremos", ellos: "vendrán" },
  },
};

const TIME_CUES = {
  imperfect: "Antes, todos los días",
  past_continuous: "Justo en ese momento, ayer",
  preterite: "Ayer, una sola vez",
  present: "Hoy en día",
  near_future: "Dentro de un rato",
  simple_future: "Algún día, te lo prometo",
};

const state = {
  score: 0,
  moleResults: Array(MOLE_ROUND_SIZE).fill("pending"),
  streak: 0,
  queue: [],
  decks: new Map(),
  current: null,
  practicedVerbs: new Set(),
  missedKeys: new Set(),
  timerId: null,
  autoNextId: null,
  timeLeft: MOLE_SECONDS,
  showMissedReview: false,
};

const el = {
  tabPlay: document.getElementById("tab-play"),
  tabTimeline: document.getElementById("tab-timeline"),
  viewPlay: document.getElementById("view-play"),
  viewTimeline: document.getElementById("view-timeline"),
  startBtn: document.getElementById("start-btn"),
  verbFilter: document.getElementById("verb-filter"),
  verbSelect: document.getElementById("verb-select"),
  score: document.getElementById("score"),
  streak: document.getElementById("streak"),
  promptType: document.getElementById("prompt-type"),
  moleBoard: document.getElementById("mole-board"),
  moleResults: document.getElementById("mole-results"),
  answerTemplate: document.getElementById("answer-template"),
  feedback: document.getElementById("feedback"),
  timelineRoot: document.getElementById("timeline-root"),
};

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function clearTimers() {
  if (state.timerId) clearInterval(state.timerId);
  if (state.autoNextId) clearTimeout(state.autoNextId);
  state.timerId = null;
  state.autoNextId = null;
}

function subjectByKey(key) {
  return SUBJECTS.find((s) => s.key === key);
}

function trackOfVerb(verb) {
  const ending = `-${verb.slice(-2)}`;
  return ["tener", "venir"].includes(verb) ? `${ending} · irregular` : ending;
}

function composeForm(verb, tense, subject) {
  const v = VERBS[verb];
  if (tense === "past_continuous") return `${ESTAR_IMPERFECT[subject]} ${v.gerund}`;
  if (tense === "near_future") return `${IR_PRESENT[subject]} a ${v.infinitive}`;
  return v[tense][subject];
}

function missKey(verb, subject, tense) {
  return `${verb}|${subject}|${tense}`;
}

function createMoleRoundCards(selection) {
  let deck = state.decks.get(selection);
  if (!deck?.length) {
    const verbs = selection === "all" ? STARTER_VERBS : [selection];
    deck = shuffle(verbs.flatMap((verb) =>
      TENSE_KEYS.flatMap((target) =>
        SUBJECTS.map(({ key: subject }) => ({
          verb,
          target,
          subject,
          expected: composeForm(verb, target, subject),
        }))
      )
    ));
    state.decks.set(selection, deck);
  }

  return deck.splice(0, MOLE_ROUND_SIZE).map((card, slot) => ({ ...card, slot, retryCount: 0 }));
}

function norm(s) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[¿?¡!.,;:]/g, "")
    .replace(/\s+/g, " ");
}

function deaccent(s) {
  return s.normalize("NFD").replace(/\p{M}/gu, "");
}

function stripLeadingPronoun(s, subject) {
  const map = {
    yo: /^(yo)\s+/,
    tu: /^(tú|tu)\s+/,
    el: /^(él|el|ella|usted|ud)\s+/,
    nosotros: /^(nosotros|nosotras)\s+/,
    ellos: /^(ellos|ellas|ustedes|uds)\s+/,
  };
  return s.replace(map[subject] || /$^/, "");
}

function switchView(view) {
  const play = view === "play";
  el.viewPlay.classList.toggle("hidden", !play);
  el.viewTimeline.classList.toggle("hidden", play);
  el.tabPlay.classList.toggle("active", play);
  el.tabTimeline.classList.toggle("active", !play);
}

function updateStats() {
  el.score.textContent = `${state.score} / ${MOLE_MAX_SCORE}`;
  el.streak.textContent = String(state.streak);
  renderMoleResults(el.moleResults);
}

function renderMoleResults(container) {
  const labels = {
    pending: ["·", "Waiting"],
    whacked: ["✓", "Whacked"],
    escaped: ["↓", "Escaped"],
    recovered: ["↓✓", "Escaped, then whacked"],
  };
  const list = document.createElement("ol");
  list.className = "mole-results";
  list.setAttribute("aria-label", "Mole results");
  state.moleResults.forEach((result, slot) => {
    const [symbol, label] = labels[result];
    const item = document.createElement("li");
    item.className = `mole-result-token ${result}`;
    item.title = `Mole ${slot + 1}: ${label}`;
    item.innerHTML = `<span class="mole-token-number">${slot + 1}</span> <span aria-hidden="true">${symbol}</span><span class="visually-hidden">: ${label}</span>`;
    list.appendChild(item);
  });
  const legend = document.createElement("p");
  legend.className = "mole-legend";
  legend.textContent = "✓ Whacked · ↓ Escaped · ↓✓ Caught on rematch";
  container.replaceChildren(list, legend);
}

function renderCurrent() {
  const { slot, retryCount, target, verb, subject } = state.current;
  el.promptType.textContent = `Mole ${slot + 1} of ${MOLE_ROUND_SIZE}${retryCount ? " (rematch)" : ""}`;
  const board = renderVerbTimeline(verb, state.current);
  const row = board.querySelector(".target-hole");
  const controls = el.answerTemplate.content.firstElementChild.cloneNode(true);
  const answer = controls.querySelector("input");
  answer.setAttribute("aria-label", `Missing ${FORMS[target].label} form of ${verb} for ${subjectByKey(subject).label}`);
  controls.addEventListener("submit", (event) => {
    event.preventDefault();
    submitAnswer(answer.value);
  });
  row.insertBefore(controls, row.querySelector(".mole-result"));
  el.moleBoard.replaceChildren(board);
  el.feedback.textContent = "";
  focusMole();
  state.timeLeft = MOLE_SECONDS;
  resumeMoleTimer();
}

function focusMole() {
  const row = el.moleBoard.querySelector(".target-hole");
  row.scrollIntoView({ block: "nearest" });
  row.querySelector("input").focus({ preventScroll: true });
}

function finishRound() {
  clearTimers();
  state.showMissedReview = true;
  state.current = null;
  el.promptType.textContent = "Round complete";
  el.startBtn.textContent = "Play again";
  el.startBtn.hidden = false;
  el.verbFilter.hidden = false;
  renderTimeline();
  switchView("timeline");
  el.timelineRoot.querySelector("button").focus();
}

function nextCard() {
  clearTimers();
  if (!state.queue.length) {
    finishRound();
    return;
  }
  state.current = state.queue.shift();
  state.practicedVerbs.add(state.current.verb);
  renderCurrent();
}

function queueRetry(card) {
  if (card.retryCount < 1) {
    state.queue.push({ ...card, retryCount: card.retryCount + 1 });
  }
}

function markMiss(card) {
  const key = missKey(card.verb, card.subject, card.target);
  state.missedKeys.add(key);
}

function scheduleAutoNext(ms = 1200) {
  clearTimers();
  state.autoNextId = setTimeout(() => {
    state.autoNextId = null;
    nextCard();
  }, ms);
}

function resumeMoleTimer() {
  clearTimers();
  const timer = el.moleBoard.querySelector(".timer");
  timer.textContent = `${state.timeLeft}s`;

  state.timerId = setInterval(() => {
    state.timeLeft -= 1;
    timer.textContent = `${state.timeLeft}s`;
    if (state.timeLeft <= 0) {
      clearInterval(state.timerId);
      state.timerId = null;
      resolveMole(false, true);
    }
  }, 1000);
}

function submitAnswer(input) {
  if (!input.trim()) return;
  const { subject, expected } = state.current;
  const answer = stripLeadingPronoun(norm(input), subject);
  resolveMole(deaccent(answer) === deaccent(expected));
}

function resolveMole(hit, timedOut = false) {
  const { expected } = state.current;
  let points = 0;
  if (hit) {
    points = MOLE_HIT_POINTS + state.timeLeft + MOLE_STREAK_BONUS * state.streak;
    state.score += points;
    state.streak += 1;
    el.feedback.textContent = `Hit! +${points} points. Correct spelling: ${expected}`;
  } else {
    state.streak = 0;
    markMiss(state.current);
    queueRetry(state.current);
    el.feedback.textContent = `${timedOut ? "Time up. " : ""}The mole escaped. Correct answer: ${expected}`;
  }
  revealMoleAnswer(points);
  updateStats();
  scheduleAutoNext(timedOut ? 1300 : 1200);
}

function startRound() {
  clearTimers();
  state.showMissedReview = false;
  state.queue = createMoleRoundCards(el.verbSelect.value);
  state.streak = 0;
  state.score = 0;
  state.moleResults.fill("pending");
  state.practicedVerbs = new Set();
  state.missedKeys = new Set();
  el.startBtn.hidden = true;
  el.verbFilter.hidden = true;
  switchView("play");
  updateStats();
  nextCard();
}

function renderTimeline() {
  const verbs = state.showMissedReview ? [...state.practicedVerbs] : STARTER_VERBS;
  const root = document.createElement("div");
  root.className = "timeline-wrap";

  if (state.showMissedReview) {
    const summary = document.createElement("section");
    summary.className = "panel round-summary";
    renderMoleResults(summary);
    const score = document.createElement("h3");
    score.textContent = `Round score: ${state.score} / ${MOLE_MAX_SCORE}`;
    summary.prepend(score);
    const again = document.createElement("button");
    again.className = "primary";
    again.textContent = "Play again";
    again.addEventListener("click", startRound);
    summary.appendChild(again);
    root.appendChild(summary);
  }
  verbs.forEach((verb) => root.appendChild(renderVerbTimeline(verb)));
  el.timelineRoot.replaceChildren(root);
}

function renderVerbTimeline(verb, mole = null) {
  const block = document.createElement("article");
  block.className = "verb-block";
  block.innerHTML = `<h3>${verb} <span class="chip">Track: ${trackOfVerb(verb)}</span></h3>`;
  const grid = document.createElement("div");
  grid.className = "timeline-grid";

  const lanes = [
    ["past", "Past"],
    ["present", "Present (Now)"],
    ["future", "Future"],
  ];
  lanes.forEach(([era, label]) => {
    const lane = document.createElement("section");
    lane.className = `lane lane-${era}`;
    lane.innerHTML = `<h4>${label}</h4>`;
    TENSE_KEYS.filter((tense) => FORMS[tense].era === era).forEach((tense) => {
      lane.appendChild(renderFormCard(verb, tense, mole));
    });
    grid.appendChild(lane);
  });

  block.appendChild(grid);
  return block;
}

function renderFormCard(verb, tense, mole) {
  const card = document.createElement("div");
  card.className = "form-card";
  card.innerHTML = `<p class="form-title">${FORMS[tense].icon} ${FORMS[tense].label} (${FORMS[tense].meaning})</p>`;

  SUBJECTS.forEach((subject) => {
    const key = missKey(verb, subject.key, tense);
    const isHole = mole?.subject === subject.key && mole.target === tense;
    const row = document.createElement(isHole ? "div" : "p");
    const missed = !mole && state.showMissedReview && state.missedKeys.has(key);
    row.className = "example";
    row.classList.toggle("missed", missed);
    if (isHole) {
      row.classList.add("target-hole");
      row.innerHTML = `
        <span class="mole-subject">${subject.label}<span class="timer"></span></span>
        <span class="time-cue" lang="es">${TIME_CUES[tense]}</span>
        <span class="mole-perch" aria-hidden="true">
          <img src="mole.svg" alt="" width="44" height="39">
          <span class="mole-hammer">🔨</span>
        </span>
        <span class="mole-result" hidden><strong class="mole-form" lang="es"></strong><span class="mole-points"></span></span>
      `;
    } else {
      row.textContent = `${subject.label} ${composeForm(verb, tense, subject.key)}`;
    }
    card.appendChild(row);
  });

  return card;
}

function revealMoleAnswer(points = 0) {
  const { slot, retryCount } = state.current;
  state.moleResults[slot] = points ? (retryCount ? "recovered" : "whacked") : "escaped";
  const row = el.moleBoard.querySelector(".target-hole");
  row.querySelector("form").remove();
  row.querySelector(".mole-form").textContent = state.current.expected;
  row.querySelector(".mole-points").textContent = points ? `+${points}` : "↓ Escaped";
  row.querySelector(".mole-result").hidden = false;
  row.classList.add(points ? "mole-hit" : "mole-miss");
}

el.tabPlay.addEventListener("click", () => {
  const returning = el.viewPlay.classList.contains("hidden");
  switchView("play");
  if (returning && state.current) {
    if (el.moleBoard.querySelector("form")) {
      focusMole();
      resumeMoleTimer();
    } else {
      scheduleAutoNext();
    }
  }
});
el.tabTimeline.addEventListener("click", () => {
  clearTimers();
  renderTimeline();
  switchView("timeline");
});

el.startBtn.addEventListener("click", startRound);
STARTER_VERBS.forEach((verb) => el.verbSelect.add(new Option(verb, verb)));
el.verbSelect.addEventListener("change", () => {
  const verb = el.verbSelect.value === "all" ? STARTER_VERBS[0] : el.verbSelect.value;
  el.moleBoard.replaceChildren(renderVerbTimeline(verb));
});
el.moleBoard.replaceChildren(renderVerbTimeline("hablar"));
updateStats();

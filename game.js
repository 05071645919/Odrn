// Words of Wonders tarzı basit Word Realms prototipi
// - Çark altta, bulmaca üstte
// - Parmağınla harfler üzerinde çizerek kelime oluşturma
// - Doğru kelimeler yukarıdaki kutuları dolduruyor
// - Birkaç basit Türkçe bölüm

// ---- LEVEL TANIMLARI ----
// Sadece yatay (soldan sağa) kelimeler kullanıyorum (WOW hissi için yeterli)
// İstersen sonra dikey / çarpraz da eklenebilir.

const LEVELS = [
  {
    id: 1,
    rows: 5,
    cols: 5,
    words: [
      { text: "EV", row: 0, col: 1 }, //  . E V . .
      { text: "YOL", row: 2, col: 0 }, // Y O L . .
      { text: "EL", row: 4, col: 2 }, //  . . E L .
    ],
  },
  {
    id: 2,
    rows: 6,
    cols: 6,
    words: [
      { text: "KAR", row: 1, col: 1 },
      { text: "KART", row: 3, col: 0 },
      { text: "ART", row: 4, col: 2 },
    ],
  },
  {
    id: 3,
    rows: 6,
    cols: 6,
    words: [
      { text: "DENIZ", row: 1, col: 0 },
      { text: "KUM", row: 3, col: 2 },
      { text: "GEMI", row: 4, col: 1 },
    ],
  },
];

let currentLevelIndex = 0;
let foundWords = [];
let selection = {
  letters: [],
  buttons: [],
};
let dragging = false;

// DOM kısayolları
const $ = (id) => document.getElementById(id);

// ---- YARDIMCI FONKSİYONLAR ----

function getCurrentLevel() {
  return LEVELS[currentLevelIndex];
}

function getUniqueLetters(level) {
  const set = new Set();
  level.words.forEach((w) => {
    w.text.split("").forEach((ch) => set.add(ch.toUpperCase()));
  });
  return Array.from(set);
}

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function resetSelection() {
  selection.buttons.forEach((btn) =>
    btn.classList.remove("letter-btn--active")
  );
  selection.buttons = [];
  selection.letters = [];
  updateCurrentWord();
}

function addLetterButton(btn) {
  if (!btn || !btn.dataset.letter) return;
  if (selection.buttons.includes(btn)) return;

  selection.buttons.push(btn);
  selection.letters.push(btn.dataset.letter);
  btn.classList.add("letter-btn--active");
  updateCurrentWord();
}

function updateCurrentWord() {
  const cw = $("current-word");
  cw.textContent = selection.letters.join("");
}

function wordIsFoundAlready(word) {
  return foundWords.includes(word);
}

// ---- TAHTA OLUŞTURMA ----

function buildBoard(level) {
  const board = $("board");
  board.innerHTML = "";
  board.style.gridTemplateColumns = `repeat(${level.cols}, 1fr)`;

  // Hangi hücrede hangi harf var matrisi
  const grid = Array.from({ length: level.rows }, () =>
    Array(level.cols).fill(null)
  );

  level.words.forEach((w) => {
    for (let i = 0; i < w.text.length; i++) {
      const r = w.row;
      const c = w.col + i;
      const ch = w.text[i].toUpperCase();
      if (grid[r][c] && grid[r][c] !== ch) {
        console.warn("Çakışan harf:", level.id, w.text);
      }
      grid[r][c] = ch;
    }
  });

  for (let r = 0; r < level.rows; r++) {
    for (let c = 0; c < level.cols; c++) {
      const cell = document.createElement("div");
      cell.className = "board-cell";
      cell.dataset.row = r;
      cell.dataset.col = c;

      const inner = document.createElement("div");
      inner.className = "board-cell-inner";
      cell.appendChild(inner);

      if (grid[r][c]) {
        cell.classList.add("board-cell--slot");
        cell.dataset.letter = grid[r][c];
      } else {
        cell.classList.add("board-cell--empty");
      }

      board.appendChild(cell);
    }
  }
}

// Kelime bulunduğunda tahtaya yaz
function revealWord(level, wordObj) {
  const text = wordObj.text.toUpperCase();
  for (let i = 0; i < text.length; i++) {
    const r = wordObj.row;
    const c = wordObj.col + i;
    const cell = document.querySelector(
      `.board-cell[data-row="${r}"][data-col="${c}"]`
    );
    if (!cell) continue;
    const inner = cell.querySelector(".board-cell-inner");
    if (!inner) continue;
    inner.textContent = text[i];
    cell.classList.add("board-cell--filled");
  }
}

// ---- ÇARK OLUŞTURMA ----

function buildWheel(level) {
  const wheel = $("letter-wheel");
  const shuffleBtn = $("shuffle-button");

  // Çarkı temizle, shuffle butonunu tekrar ekle
  while (wheel.firstChild) wheel.removeChild(wheel.firstChild);
  wheel.appendChild(shuffleBtn);

  const letters = shuffleArray(getUniqueLetters(level));
  const cx = 120;
  const cy = 120;
  const radius = 80;
  const count = letters.length;

  letters.forEach((ch, index) => {
    const angle = (2 * Math.PI * index) / count - Math.PI / 2;
    const x = cx + radius * Math.cos(angle);
    const y = cy + radius * Math.sin(angle);

    const btn = document.createElement("button");
    btn.className = "letter-btn";
    btn.dataset.letter = ch.toUpperCase();
    btn.textContent = ch.toUpperCase();
    btn.style.left = `${x - 30}px`;
    btn.style.top = `${y - 30}px`;

    wheel.appendChild(btn);
  });
}

// ---- BULUNAN KELİMELER ----

function updateFoundWordsUI() {
  const box = $("found-words");
  box.innerHTML = "";
  foundWords.forEach((w) => {
    const span = document.createElement("span");
    span.textContent = w;
    box.appendChild(span);
  });
}

// ---- KELİME TAMAMLAMA ----

function finalizeWord() {
  if (!selection.letters.length) return;

  const candidate = selection.letters.join("").toUpperCase();
  const level = getCurrentLevel();

  const match = level.words.find(
    (w) => w.text.toUpperCase() === candidate.toUpperCase()
  );

  if (!match) {
    resetSelection();
    return;
  }

  if (wordIsFoundAlready(match.text)) {
    resetSelection();
    return;
  }

  // Kelime bulundu
  foundWords.push(match.text.toUpperCase());
  revealWord(level, match);
  updateFoundWordsUI();
  resetSelection();

  // Tüm kelimeler bulundu mu?
  if (foundWords.length === level.words.length) {
    showLevelComplete();
  }
}

// ---- LEVEL TAMAMLAMA ----

function showLevelComplete() {
  const overlay = $("level-complete");
  const textEl = $("level-complete-text");
  const msgs = ["Harikasın!", "Süpersin!", "Mükemmel!", "Tebrikler!"];
  textEl.textContent = msgs[Math.floor(Math.random() * msgs.length)];

  overlay.classList.remove("hidden");

  setTimeout(() => {
    overlay.classList.add("hidden");
    goToNextLevel();
  }, 1200);
}

function goToNextLevel() {
  if (currentLevelIndex < LEVELS.length - 1) {
    currentLevelIndex += 1;
  } else {
    // Son bölümdü → tekrar başa dön
    currentLevelIndex = 0;
  }
  startLevel();
}

// ---- DRAG / POINTER LOGİĞİ ----

function setupPointerLogic() {
  const wheel = $("letter-wheel");

  wheel.addEventListener("pointerdown", (e) => {
    dragging = true;
    resetSelection();
    wheel.setPointerCapture(e.pointerId);

    const target = e.target;
    if (target instanceof HTMLElement && target.classList.contains("letter-btn")) {
      addLetterButton(target);
    }
  });

  wheel.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    if (!el || !(el instanceof HTMLElement)) return;
    if (el.classList.contains("letter-btn")) {
      addLetterButton(el);
    }
  });

  wheel.addEventListener("pointerup", (e) => {
    if (!dragging) return;
    dragging = false;
    wheel.releasePointerCapture(e.pointerId);
    finalizeWord();
  });

  // Ekranın başka yerinde bırakırsa güvenlik için
  window.addEventListener("pointerup", () => {
    if (!dragging) return;
    dragging = false;
    finalizeWord();
    resetSelection();
  });

  // Karıştır butonu
  $("shuffle-button").addEventListener("click", () => {
    const level = getCurrentLevel();
    buildWheel(level);
    resetSelection();
  });
}

// ---- LEVEL BAŞLAT ----

function startLevel() {
  const level = getCurrentLevel();
  foundWords = [];
  resetSelection();
  updateFoundWordsUI();

  const levelNumberEl = $("level-number");
  levelNumberEl.textContent = level.id;

  buildBoard(level);
  buildWheel(level);
}

// ---- INIT ----

document.addEventListener("DOMContentLoaded", () => {
  setupPointerLogic();
  startLevel();
});
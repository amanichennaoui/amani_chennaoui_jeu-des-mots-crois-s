

const WORDS = [
  {
    word:      "MAROC",
    row: 0,    col: 0,    direction: "H",    number: 1,
    clue:      "Pays d'Afrique du Nord, capitale Rabat"
  },
  {
    word:      "BEIROUTH",
    row: 2,    col: 2,    direction: "H",    number: 2,
    clue:      "Capitale du Liban"
  },
  {
    word:      "TEEHRAN",
    row: 4,    col: 2,    direction: "H",    number: 3,
    clue:      "Capitale de l'Iran"
  },
  {
    word:      "ANKARA",
    row: 6,    col: 1,    direction: "H",    number: 4,
    clue:      "Capitale de la Turquie"
  },
  {
    word:      "ROME",
    row: 9,    col: 2,    direction: "H",    number: 5,
    clue:      "Capitale de l'Italie"
  },

  {
    word:      "RABAT",
    col: 2,    row: 0,    direction: "V",    number: 6,
    clue:      "Capitale du Maroc"
  },
  {
    word:      "CAIRE",
    col: 4,    row: 0,    direction: "V",    number: 7,
    clue:      "Capitale de l'Égypte (Le ...)"
  },
  {
    word:      "TUNIS",
    col: 8,    row: 2,    direction: "V",    number: 8,
    clue:      "Capitale de la Tunisie"
  },
  {
    word:      "NAIROBI",
    col: 2,    row: 6,    direction: "V",    number: 9,
    clue:      "Capitale du Kenya"
  },
];

const ROWS = 13;
const COLS = 10;

const gridAnswer = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
const gridCells  = Array.from({ length: ROWS }, () => Array(COLS).fill(null));


function buildAnswerMap() {
  WORDS.forEach(w => {
    for (let i = 0; i < w.word.length; i++) {
      const r = w.direction === "H" ? w.row       : w.row + i;
      const c = w.direction === "H" ? w.col + i   : w.col;
      if (r < ROWS && c < COLS) {
        if (gridAnswer[r][c] !== null && gridAnswer[r][c] !== w.word[i]) {
          console.error(
            `⚠ CONFLIT r${r}c${c}: attendu "${gridAnswer[r][c]}", reçu "${w.word[i]}" (${w.word})`
          );
        }
        gridAnswer[r][c] = w.word[i];
      }
    }
  });
}

function generateGrid() {
  const container = document.getElementById("crossword-grid");
  container.style.gridTemplateColumns = `repeat(${COLS}, var(--cell-size))`;
  container.style.gridTemplateRows    = `repeat(${ROWS}, var(--cell-size))`;

  const numberedCells = {};
  WORDS.forEach(w => {
    const key = `${w.row}-${w.col}`;
    if (!numberedCells[key]) numberedCells[key] = w.number;
  });

  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const cell = document.createElement("div");
      cell.classList.add("cell");
      cell.dataset.row = r;
      cell.dataset.col = c;

      if (gridAnswer[r][c] !== null) {
        cell.classList.add("active");

        const key = `${r}-${c}`;
        if (numberedCells[key] !== undefined) {
          const num = document.createElement("span");
          num.classList.add("cell-number");
          num.textContent = numberedCells[key];
          cell.appendChild(num);
        }

        const input = document.createElement("input");
        input.type           = "text";
        input.maxLength      = 1;
        input.dataset.row    = r;
        input.dataset.col    = c;
        input.autocomplete   = "off";
        input.autocorrect    = "off";
        input.autocapitalize = "characters";
        input.spellcheck     = false;

        input.addEventListener("input", e => {
          e.target.value = e.target.value.toUpperCase().replace(/[^A-Z]/g, "").slice(-1);
          checkLetterRealTime(r, c);
        });
        input.addEventListener("keydown", e => handleKeyNavigation(e, r, c));
        input.addEventListener("focus",   ()  => highlightWord(r, c));

        cell.appendChild(input);
      } else {
        cell.classList.add("blocked");
      }

      gridCells[r][c] = cell;
      container.appendChild(cell);
    }
  }
}


function handleKeyNavigation(e, r, c) {
  const moves = {
    ArrowRight: [0,  1],
    ArrowLeft:  [0, -1],
    ArrowDown:  [1,  0],
    ArrowUp:    [-1, 0],
  };

  if (moves[e.key]) {
    e.preventDefault();
    const [dr, dc] = moves[e.key];
    let nr = r + dr, nc = c + dc;
    while (
      nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS &&
      gridAnswer[nr][nc] === null
    ) { nr += dr; nc += dc; }
    if (
      nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS &&
      gridAnswer[nr][nc] !== null
    ) {
      gridCells[nr][nc]?.querySelector("input")?.focus();
    }
  }

  if (e.key === "Tab") {
    e.preventDefault();
    const cur = WORDS.find(w => {
      for (let i = 0; i < w.word.length; i++) {
        const wr = w.direction === "H" ? w.row : w.row + i;
        const wc = w.direction === "H" ? w.col + i : w.col;
        if (wr === r && wc === c) return true;
      }
      return false;
    });
    if (cur) {
      const next = WORDS[(WORDS.indexOf(cur) + 1) % WORDS.length];
      gridCells[next.row][next.col]?.querySelector("input")?.focus();
    }
  }

  if (e.key === "Backspace") {
    const inp = gridCells[r][c]?.querySelector("input");
    if (inp && inp.value === "") {
      const wH = WORDS.find(w => w.direction === "H" && w.row === r &&
        c > w.col && c <= w.col + w.word.length - 1);
      const wV = WORDS.find(w => w.direction === "V" && w.col === c &&
        r > w.row && r <= w.row + w.word.length - 1);
      if (wH) gridCells[r]?.[c - 1]?.querySelector("input")?.focus();
      else if (wV) gridCells[r - 1]?.[c]?.querySelector("input")?.focus();
    }
  }
}


function highlightWord(r, c) {
  document.querySelectorAll(".cell.highlighted").forEach(el =>
    el.classList.remove("highlighted")
  );
  WORDS.forEach(w => {
    for (let i = 0; i < w.word.length; i++) {
      const wr = w.direction === "H" ? w.row : w.row + i;
      const wc = w.direction === "H" ? w.col + i : w.col;
      if (wr === r && wc === c) {
        for (let j = 0; j < w.word.length; j++) {
          const hr = w.direction === "H" ? w.row : w.row + j;
          const hc = w.direction === "H" ? w.col + j : w.col;
          gridCells[hr][hc]?.classList.add("highlighted");
        }
        return;
      }
    }
  });
}

function checkLetterRealTime(r, c) {
  const cell  = gridCells[r][c];
  const input = cell?.querySelector("input");
  if (!input) return;

  const typed   = input.value.toUpperCase();
  const correct = gridAnswer[r][c];

  cell.classList.remove("correct", "error");
  if (typed === "") return;

  if (typed === correct) {
    cell.classList.add("correct");
    autoAdvance(r, c);
  } else {
    cell.classList.add("error");
  }

  updateScore();
}

function autoAdvance(r, c) {
  for (const w of WORDS) {
    for (let i = 0; i < w.word.length; i++) {
      const wr = w.direction === "H" ? w.row : w.row + i;
      const wc = w.direction === "H" ? w.col + i : w.col;
      if (wr === r && wc === c) {
        const nr = w.direction === "H" ? r     : r + 1;
        const nc = w.direction === "H" ? c + 1 : c;
        if (nr < ROWS && nc < COLS && gridAnswer[nr]?.[nc] !== null) {
          gridCells[nr][nc]?.querySelector("input")?.focus();
        }
        return;
      }
    }
  }
}


function updateScore() {
  let found = 0;

  WORDS.forEach(w => {
    const allOk = w.word.split("").every((letter, i) => {
      const r = w.direction === "H" ? w.row       : w.row + i;
      const c = w.direction === "H" ? w.col + i   : w.col;
      const inp = gridCells[r][c]?.querySelector("input");
      return inp && inp.value.toUpperCase() === letter;
    });
    if (allOk) {
      found++;
      markClueAsSolved(w.direction, w.number);
    }
  });

  const total = WORDS.length;
  const pct   = Math.round((found / total) * 100);

  document.getElementById("found-count").textContent   = found;
  document.getElementById("total-count").textContent   = total;
  document.getElementById("percentage").textContent    = pct + "%";
  document.getElementById("progress-fill").style.width = pct + "%";

  if (found === total) showVictory();
}

function markClueAsSolved(direction, number) {
  const id = direction === "H" ? "clues-horizontal" : "clues-vertical";
  document.querySelectorAll(`#${id} li`).forEach(li => {
    if (parseInt(li.dataset.number) === number) li.classList.add("clue-solved");
  });
}

function buildClues() {
  const hList = document.getElementById("clues-horizontal");
  const vList = document.getElementById("clues-vertical");

  WORDS.forEach(w => {
    const li = document.createElement("li");
    li.dataset.number = w.number;
    li.title = `${w.word.length} lettres`;
    li.innerHTML = `<span class="clue-num">${w.number}.</span> ${w.clue} <span style="color:#9ca3af;font-size:.8em">(${w.word.length} lettres)</span>`;
    li.addEventListener("click", () =>
      gridCells[w.row][w.col]?.querySelector("input")?.focus()
    );
    (w.direction === "H" ? hList : vList).appendChild(li);
  });
}


function verifyAll() {
  for (let r = 0; r < ROWS; r++)
    for (let c = 0; c < COLS; c++)
      if (gridAnswer[r][c] !== null) checkLetterRealTime(r, c);
}

function resetGame() {
  document.querySelectorAll(".cell input").forEach(i => (i.value = ""));
  document.querySelectorAll(".cell").forEach(el =>
    el.classList.remove("correct", "error", "highlighted")
  );
  document.querySelectorAll(".clue-solved").forEach(li =>
    li.classList.remove("clue-solved")
  );
  document.getElementById("found-count").textContent   = "0";
  document.getElementById("percentage").textContent    = "0%";
  document.getElementById("progress-fill").style.width = "0%";
  document.getElementById("result-message").classList.add("hidden");
}

function revealAll() {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (gridAnswer[r][c] !== null) {
        const inp = gridCells[r][c]?.querySelector("input");
        if (inp) {
          inp.value = gridAnswer[r][c];
          gridCells[r][c].classList.remove("error");
          gridCells[r][c].classList.add("correct");
        }
      }
    }
  }
  updateScore();
}

function showVictory() {
  const msg = document.getElementById("result-message");
  msg.textContent = "🎉 Bravo ! Toutes les capitales trouvées !";
  msg.classList.remove("hidden");
}


function init() {
  buildAnswerMap();
  generateGrid();
  buildClues();
  document.getElementById("btn-verify").addEventListener("click", verifyAll);
  document.getElementById("btn-reset").addEventListener("click",  resetGame);
  document.getElementById("btn-reveal").addEventListener("click", revealAll);
  document.getElementById("total-count").textContent = WORDS.length;
}

document.addEventListener("DOMContentLoaded", init);
// Minimal MVP dataset. You can expand this list anytime.
const PLAYERS = [
    "Joe Root",
    "Ben Stokes",
    "James Anderson",
    "Alastair Cook",
    "Stuart Broad",
    "Andrew Flintoff",
    "Kevin Pietersen",
    "Geoffrey Boycott",
    "Ian Botham",
    "Michael Vaughan",
    "Eoin Morgan",          // (played Tests early in career)
    "Ollie Pope",
    "Zak Crawley",
    "Chris Woakes",
    "Jonny Bairstow",
    "Mark Wood",
    "Graham Gooch",
    "Nasser Hussain",
    "Alec Stewart",
    "Marcus Trescothick",
    "Nick Compton",
    "Jonathan Trott",
    "Monty Panesar",
    "Moeen Ali",
    "Jofra Archer",
    "Harry Brook"
  ];
  
  // Game settings
  const MAX_WICKETS = 10;
  
  // State
  let answerOriginal = "";
  let answerUpper = "";
  let revealed = [];            // array of chars: either revealed letter or "_" placeholder
  let guessed = new Set();      // uppercase letters guessed
  let wickets = MAX_WICKETS;
  let gameOver = false;
  
  // DOM
  const nameBoardEl = document.getElementById("nameBoard");
  const wicketsLeftEl = document.getElementById("wicketsLeft");
  const guessedLettersEl = document.getElementById("guessedLetters");
  const msgEl = document.getElementById("message");
  const formEl = document.getElementById("guessForm");
  const inputEl = document.getElementById("letterInput");
  const guessBtnEl = document.getElementById("guessBtn");
  const newGameBtnEl = document.getElementById("newGameBtn");
  const revealBtnEl = document.getElementById("revealBtn");
  
  // Helpers
  function pickRandomPlayer() {
    return PLAYERS[Math.floor(Math.random() * PLAYERS.length)];
  }
  
  // Treat hyphen as automatically shown. Spaces are shown. Letters are guessable.
  function initRevealedForAnswer(ansUpper) {
    return Array.from(ansUpper).map(ch => {
      if (ch === " ") return " ";
      if (ch === "-") return "-";
      return "_";
    });
  }
  
  function isAlphaLetter(ch) {
    return /^[A-Z]$/.test(ch);
  }
  
  function setMessage(text, kind = "") {
    msgEl.textContent = text;
    msgEl.className = "message" + (kind ? ` ${kind}` : "");
  }
  
  function render() {
    // Board tiles
    nameBoardEl.innerHTML = "";
    for (let i = 0; i < revealed.length; i++) {
      const ch = revealed[i];
      const tile = document.createElement("div");
      tile.classList.add("tile");
  
      if (ch === " ") {
        tile.classList.add("space");
        tile.textContent = "";
      } else if (ch === "-") {
        tile.classList.add("hyphen");
        tile.textContent = "-";
      } else if (ch === "_") {
        tile.classList.add("blank");
        tile.textContent = ""; // blanks look like Wheel of Fortune underline
      } else {
        tile.textContent = ch;
      }
  
      nameBoardEl.appendChild(tile);
    }
  
    // Status
    wicketsLeftEl.textContent = String(wickets);
  
    const guessedArr = Array.from(guessed).sort();
    guessedLettersEl.textContent = guessedArr.length ? guessedArr.join(", ") : "—";
  
    // Controls
    inputEl.disabled = gameOver;
    guessBtnEl.disabled = gameOver;
  }
  
  function checkWin() {
    return !revealed.includes("_");
  }
  
  function endGame(win) {
    gameOver = true;
    if (win) {
      setMessage(`🎉 You got it! The answer was: ${answerOriginal}`, "ok");
    } else {
      setMessage(`💥 All out! The answer was: ${answerOriginal}`, "bad");
    }
    render();
  }
  
  function startNewGame() {
    answerOriginal = pickRandomPlayer();
    answerUpper = answerOriginal.toUpperCase();
    revealed = initRevealedForAnswer(answerUpper);
    guessed = new Set();
    wickets = MAX_WICKETS;
    gameOver = false;
  
    setMessage("New game started. Guess a letter!");
    inputEl.value = "";
    inputEl.focus();
    render();
  }
  
  function applyGuess(letterUpper) {
    if (gameOver) return;
  
    // Repeated guesses are blocked, no wicket lost.
    if (guessed.has(letterUpper)) {
      setMessage(`You already guessed "${letterUpper}". Try a new letter.`, "");
      return;
    }
  
    guessed.add(letterUpper);
  
    // Reveal any matches
    let hit = false;
    for (let i = 0; i < answerUpper.length; i++) {
      if (answerUpper[i] === letterUpper) {
        revealed[i] = letterUpper;
        hit = true;
      }
    }
  
    if (hit) {
      setMessage(`✅ Nice! "${letterUpper}" is in the name.`, "ok");
      render();
      if (checkWin()) endGame(true);
    } else {
      wickets -= 1;
      if (wickets <= 0) {
        wickets = 0;
        render();
        endGame(false);
      } else {
        setMessage(`❌ Nope. "${letterUpper}" is not in the name. -1 wicket.`, "bad");
        render();
      }
    }
  }
  
  // Events
  formEl.addEventListener("submit", (e) => {
    e.preventDefault();
  
    const raw = (inputEl.value || "").trim().toUpperCase();
    inputEl.value = "";
    inputEl.focus();
  
    if (!raw) {
      setMessage("Type a letter (A–Z).");
      return;
    }
  
    const letter = raw[0];
    if (!isAlphaLetter(letter)) {
      setMessage("Letters only (A–Z). Hyphens/spaces are already shown.");
      return;
    }
  
    applyGuess(letter);
  });
  
  newGameBtnEl.addEventListener("click", startNewGame);
  
  revealBtnEl.addEventListener("click", () => {
    if (gameOver) return;
    revealed = Array.from(answerUpper); // show all, includes spaces/hyphens
    setMessage(`Answer revealed: ${answerOriginal}`, "");
    gameOver = true;
    render();
  });
  
  // Start
  startNewGame();
  
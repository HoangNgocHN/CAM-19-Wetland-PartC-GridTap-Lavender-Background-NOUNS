/* ============================================
   AUDIO GRID TAP - Game Logic
   ============================================ */

(function () {
  // --- DOM Elements ---
  const wordGrid = document.getElementById("wordGrid");
  const playBtn = document.getElementById("playBtn");
  const audioPlayer = document.getElementById("audioPlayer");
  const scoreDisplay = document.getElementById("scoreDisplay");
  const mistakesDisplay = document.getElementById("mistakesDisplay");
  const timerDisplay = document.getElementById("timerDisplay");
  const progressFill = document.getElementById("progressFill");
  const hintText = document.getElementById("hintText");
  const toast = document.getElementById("toast");
  const startScreen = document.getElementById("startScreen");
  const endScreen = document.getElementById("endScreen");
  const startBtn = document.getElementById("startBtn");
  const replayBtn = document.getElementById("replayBtn");
  const finalMistakes = document.getElementById("finalMistakes");
  const finalTime = document.getElementById("finalTime");

  // --- Game State ---
  let score = 0;
  let mistakes = 0;
  let timerInterval = null;
  let elapsedSeconds = 0;
  let playOrder = [];        // shuffled order of noun indices to play
  let currentIndex = 0;      // pointer into playOrder
  let currentTarget = null;  // the noun object currently being asked
  let isLocked = false;      // prevent clicks during animations
  let hintTimeout = null;

  // --- Utility: Shuffle Array (Fisher-Yates) ---
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // --- Utility: Format seconds to M:SS ---
  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return m + ":" + String(s).padStart(2, "0");
  }

  // --- Toast Notification ---
  function showToast(message, duration) {
    duration = duration || 1500;
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(function () {
      toast.classList.remove("show");
    }, duration);
  }

  // --- Timer ---
  function startTimer() {
    elapsedSeconds = 0;
    timerDisplay.textContent = "0:00";
    timerInterval = setInterval(function () {
      elapsedSeconds++;
      timerDisplay.textContent = formatTime(elapsedSeconds);
    }, 1000);
  }

  function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
  }

  // --- Update Score Display ---
  function updateScore() {
    scoreDisplay.textContent = score + "/16";
    progressFill.style.width = (score / 16) * 100 + "%";
  }

  // --- Update Mistakes Display ---
  function updateMistakes() {
    mistakesDisplay.textContent = mistakes;
  }

  // --- Build the Grid ---
  function buildGrid() {
    wordGrid.innerHTML = "";
    var gridOrder = shuffle(NOUNS_DATA.map(function (_, i) { return i; }));

    gridOrder.forEach(function (dataIndex) {
      var cell = document.createElement("div");
      cell.className = "word-cell";
      cell.dataset.word = NOUNS_DATA[dataIndex].word;
      cell.textContent = NOUNS_DATA[dataIndex].word;
      cell.addEventListener("click", function () {
        handleCellClick(cell);
      });
      wordGrid.appendChild(cell);
    });
  }

  // --- Show Hint (definition) after delay ---
  function showHint() {
    clearTimeout(hintTimeout);
    hintText.classList.remove("visible");
    hintText.textContent = "";

    if (!currentTarget) return;

    hintTimeout = setTimeout(function () {
      if (!currentTarget) return;
      hintText.textContent = "Hint: " + currentTarget.definition;
      hintText.classList.add("visible");
    }, 8000);
  }

  // --- Play Current Audio ---
  function playCurrentAudio() {
    if (!currentTarget) return;
    audioPlayer.src = currentTarget.audioFile;
    audioPlayer.play().catch(function () {
      showToast("Audio could not play. Tap Play again.");
    });
  }

  // --- Advance to Next Word ---
  function nextWord() {
    if (currentIndex >= playOrder.length) {
      // Game complete
      endGame();
      return;
    }

    currentTarget = NOUNS_DATA[playOrder[currentIndex]];
    isLocked = false;
    playBtn.disabled = false;

    // Auto-play audio for the new word
    setTimeout(function () {
      playCurrentAudio();
      showHint();
    }, 800);
  }

  // --- Handle Cell Click ---
  function handleCellClick(cell) {
    if (isLocked) return;
    if (cell.classList.contains("hidden")) return;
    if (!currentTarget) return;

    var tappedWord = cell.dataset.word;

    if (tappedWord === currentTarget.word) {
      // Correct!
      isLocked = true;
      cell.classList.add("correct");
      score++;
      updateScore();

      // Clear hint
      clearTimeout(hintTimeout);
      hintText.classList.remove("visible");

      // Remove cell after animation
      setTimeout(function () {
        cell.classList.add("hidden");
        currentIndex++;
        nextWord();
      }, 650);

    } else {
      // Wrong!
      mistakes++;
      updateMistakes();
      cell.classList.add("wrong");

      // Remove shake class after animation ends
      setTimeout(function () {
        cell.classList.remove("wrong");
      }, 500);
    }
  }

  // --- End Game ---
  function endGame() {
    stopTimer();
    currentTarget = null;
    playBtn.disabled = true;

    clearTimeout(hintTimeout);
    hintText.classList.remove("visible");

    finalMistakes.textContent = mistakes;
    finalTime.textContent = formatTime(elapsedSeconds);

    setTimeout(function () {
      endScreen.classList.add("active");
    }, 400);
  }

  // --- Start / Reset Game ---
  function startGame() {
    // Reset state
    score = 0;
    mistakes = 0;
    currentIndex = 0;
    isLocked = false;
    updateScore();
    updateMistakes();

    clearTimeout(hintTimeout);
    hintText.classList.remove("visible");
    hintText.textContent = "";

    // Hide overlays
    startScreen.classList.remove("active");
    endScreen.classList.remove("active");

    // Build grid and shuffle play order
    buildGrid();
    playOrder = shuffle(NOUNS_DATA.map(function (_, i) { return i; }));

    // Start timer and first word
    startTimer();
    playBtn.disabled = false;
    nextWord();
  }

  // --- Event Listeners ---
  playBtn.addEventListener("click", function () {
    playCurrentAudio();
    showHint();
  });

  startBtn.addEventListener("click", startGame);
  replayBtn.addEventListener("click", startGame);
})();

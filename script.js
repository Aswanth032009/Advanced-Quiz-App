// Question Bank (Easily expandable or replaceable with an external JSON/API)
const QUESTION_BANK = [
  {
    id: 1,
    category: "JavaScript",
    difficulty: "easy",
    question: "Which array method creates a new array populated with the results of calling a provided function on every element?",
    options: ["forEach()", "map()", "filter()", "reduce()"],
    answer: 1,
    explanation: "map() transforms every element in an array and returns a new array of the same length, whereas forEach() returns undefined."
  },
  {
    id: 2,
    category: "JavaScript",
    difficulty: "medium",
    question: "What is the output of `typeof null` in JavaScript?",
    options: ["'null'", "'undefined'", "'object'", "'number'"],
    answer: 2,
    explanation: "Due to a legacy bug in the first implementation of JavaScript, typeof null evaluates to 'object'."
  },
  {
    id: 3,
    category: "JavaScript",
    difficulty: "hard",
    question: "Which mechanism allows JavaScript to perform non-blocking I/O operations despite being single-threaded?",
    options: ["Thread Pooling", "The Event Loop", "Garbage Collection", "Shadow DOM"],
    answer: 1,
    explanation: "The Event Loop offloads operations to the system kernel whenever possible and executes callbacks from the task/microtask queues."
  },
  {
    id: 4,
    category: "Web Architecture",
    difficulty: "easy",
    question: "Which HTTP status code indicates that a resource was successfully created?",
    options: ["200 OK", "201 Created", "204 No Content", "301 Moved Permanently"],
    answer: 1,
    explanation: "201 Created indicates that the request succeeded and a new resource was created as a result (commonly returned after POST requests)."
  },
  {
    id: 5,
    category: "Web Architecture",
    difficulty: "medium",
    question: "What is the primary purpose of CORS (Cross-Origin Resource Sharing)?",
    options: [
      "To encrypt data in transit",
      "To allow servers to specify which origins can access their resources",
      "To cache static assets on a CDN",
      "To compress HTTP payloads"
    ],
    answer: 1,
    explanation: "CORS is an HTTP-header-based mechanism that allows a server to indicate any origins other than its own from which a browser should permit loading resources."
  },
  {
    id: 6,
    category: "Computer Science",
    difficulty: "medium",
    question: "What is the average time complexity of searching for an element in a balanced Binary Search Tree (BST)?",
    options: ["O(1)", "O(n)", "O(log n)", "O(n log n)"],
    answer: 2,
    explanation: "Each comparison eliminates roughly half of the remaining tree, resulting in logarithmic O(log n) time complexity."
  },
  {
    id: 7,
    category: "Computer Science",
    difficulty: "hard",
    question: "Which data structure uses LIFO (Last-In, First-Out) ordering?",
    options: ["Queue", "Stack", "Linked List", "Hash Table"],
    answer: 1,
    explanation: "A Stack follows Last-In, First-Out (LIFO), where the most recently added element is the first one removed."
  }
];

// Application State
const state = {
  playerName: "",
  questions: [],
  currentIndex: 0,
  score: 0,
  timer: null,
  timeLeft: 15,
  userAnswers: [] // Stores { questionObj, selectedIndex, isCorrect }
};

const TIME_PER_QUESTION = 15;

// DOM Elements
const screens = {
  start: document.getElementById("start-screen"),
  quiz: document.getElementById("quiz-screen"),
  result: document.getElementById("result-screen"),
  leaderboard: document.getElementById("leaderboard-screen")
};

// Navigation Helper
function showScreen(screenName) {
  Object.values(screens).forEach(screen => screen.classList.remove("active"));
  screens[screenName].classList.add("active");
}

// Shuffle Helper (Fisher-Yates Algorithm)
function shuffleArray(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Start Quiz
document.getElementById("start-btn").addEventListener("click", () => {
  const nameInput = document.getElementById("username").value.trim();
  const category = document.getElementById("category-select").value;
  const difficulty = document.getElementById("difficulty-select").value;

  state.playerName = nameInput || "Anonymous Dev";

  // Filter questions
  let filtered = QUESTION_BANK.filter(q => {
    const matchCat = category === "all" || q.category === category;
    const matchDiff = difficulty === "all" || q.difficulty === difficulty;
    return matchCat && matchDiff;
  });

  if (filtered.length === 0) {
    alert("No questions found for that combination. Try broadening your filters!");
    return;
  }

  state.questions = shuffleArray(filtered);
  state.currentIndex = 0;
  state.score = 0;
  state.userAnswers = [];

  showScreen("quiz");
  loadQuestion();
});

// Load Current Question
function loadQuestion() {
  clearInterval(state.timer);
  const currentQ = state.questions[state.currentIndex];

  document.getElementById("question-tracker").textContent = 
    `Question ${state.currentIndex + 1} of ${state.questions.length}`;
  document.getElementById("category-badge").textContent = 
    `${currentQ.category} • ${currentQ.difficulty.toUpperCase()}`;
  document.getElementById("question-text").textContent = currentQ.question;
  
  const nextBtn = document.getElementById("next-btn");
  nextBtn.disabled = true;
  nextBtn.textContent = state.currentIndex === state.questions.length - 1 ? "Finish Quiz" : "Next Question";

  const optionsContainer = document.getElementById("options-container");
  optionsContainer.innerHTML = "";

  currentQ.options.forEach((optionText, index) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.textContent = optionText;
    btn.addEventListener("click", () => handleAnswer(index, btn));
    optionsContainer.appendChild(btn);
  });

  startTimer();
}

// Timer Logic
function startTimer() {
  state.timeLeft = TIME_PER_QUESTION;
  const timerDisplay = document.getElementById("timer-display");
  const timerBar = document.getElementById("timer-bar");

  timerDisplay.textContent = `⏱️ ${state.timeLeft}s`;
  timerBar.style.transition = "none";
  timerBar.style.width = "100%";

  // Force reflow to restart CSS transition cleanly
  void timerBar.offsetWidth;
  timerBar.style.transition = `width ${TIME_PER_QUESTION}s linear`;
  timerBar.style.width = "0%";

  state.timer = setInterval(() => {
    state.timeLeft--;
    timerDisplay.textContent = `⏱️ ${state.timeLeft}s`;

    if (state.timeLeft <= 0) {
      clearInterval(state.timer);
      handleTimeOut();
    }
  }, 1000);
}

function handleTimeOut() {
  const currentQ = state.questions[state.currentIndex];
  const optionButtons = document.querySelectorAll(".option-btn");

  optionButtons.forEach((btn, idx) => {
    btn.disabled = true;
    if (idx === currentQ.answer) {
      btn.classList.add("correct");
    }
  });

  state.userAnswers.push({
    questionObj: currentQ,
    selectedIndex: null,
    isCorrect: false
  });

  document.getElementById("next-btn").disabled = false;
}

// Handle User Answer Selection
function handleAnswer(selectedIndex, selectedBtn) {
  clearInterval(state.timer);
  const currentQ = state.questions[state.currentIndex];
  const isCorrect = selectedIndex === currentQ.answer;
  const optionButtons = document.querySelectorAll(".option-btn");

  // Freeze timer bar at current width
  const timerBar = document.getElementById("timer-bar");
  const computedWidth = window.getComputedStyle(timerBar).width;
  timerBar.style.transition = "none";
  timerBar.style.width = computedWidth;

  optionButtons.forEach((btn, idx) => {
    btn.disabled = true;
    if (idx === currentQ.answer) {
      btn.classList.add("correct");
    } else if (idx === selectedIndex && !isCorrect) {
      btn.classList.add("wrong");
    }
  });

  if (isCorrect) {
    state.score++;
  }

  state.userAnswers.push({
    questionObj: currentQ,
    selectedIndex,
    isCorrect
  });

  document.getElementById("next-btn").disabled = false;
}

// Next Question / Finish
document.getElementById("next-btn").addEventListener("click", () => {
  state.currentIndex++;
  if (state.currentIndex < state.questions.length) {
    loadQuestion();
  } else {
    endQuiz();
  }
});

// End Quiz & Save Score
function endQuiz() {
  showScreen("result");
  const total = state.questions.length;
  const percentage = Math.round((state.score / total) * 100);

  document.getElementById("final-score").textContent = `${state.score}/${total}`;
  document.getElementById("score-percentage").textContent = `${percentage}%`;

  let msg = "Good effort! Review your answers below to sharpen your skills.";
  if (percentage === 100) msg = "Flawless victory! You nailed every single question.";
  else if (percentage >= 70) msg = "Great job! You have a strong grasp of these concepts.";
  document.getElementById("result-message").textContent = `${state.playerName}, ${msg}`;

  document.getElementById("review-container").classList.add("hidden");
  saveScore(state.playerName, state.score, total, percentage);
}

// Detailed Review Generator
document.getElementById("review-btn").addEventListener("click", () => {
  const reviewContainer = document.getElementById("review-container");
  const reviewItems = document.getElementById("review-items");
  reviewItems.innerHTML = "";

  state.userAnswers.forEach((entry, index) => {
    const { questionObj, selectedIndex, isCorrect } = entry;
    const userChoiceText = selectedIndex !== null 
      ? questionObj.options[selectedIndex] 
      : "Time Expired (No Answer)";
    const correctChoiceText = questionObj.options[questionObj.answer];

    const div = document.createElement("div");
    div.className = `review-item ${isCorrect ? "is-correct" : "is-wrong"}`;
    div.innerHTML = `
      <strong>Q${index + 1}: ${questionObj.question}</strong>
      <p>Your Answer: <span>${userChoiceText}</span></p>
      ${!isCorrect ? `<p>Correct Answer: <strong>${correctChoiceText}</strong></p>` : ""}
      <p><em>Explanation: ${questionObj.explanation}</em></p>
    `;
    reviewItems.appendChild(div);
  });

  reviewContainer.classList.toggle("hidden");
});

// LocalStorage Leaderboard Management
function saveScore(name, score, total, percentage) {
  const highScores = JSON.parse(localStorage.getItem("devQuizScores")) || [];
  highScores.push({
    name,
    score: `${score}/${total}`,
    percentage,
    date: new Date().toLocaleDateString()
  });

  // Sort by highest percentage and keep top 10
  highScores.sort((a, b) => b.percentage - a.percentage);
  localStorage.setItem("devQuizScores", JSON.stringify(highScores.slice(0, 10)));
}

function renderLeaderboard() {
  const list = document.getElementById("leaderboard-list");
  const highScores = JSON.parse(localStorage.getItem("devQuizScores")) || [];

  if (highScores.length === 0) {
    list.innerHTML = `<li><span>No scores recorded yet. Take a quiz!</span></li>`;
    return;
  }

  list.innerHTML = highScores
    .map((item, idx) => `
      <li>
        <span><strong>#${idx + 1} ${item.name}</strong> <small>(${item.date})</small></span>
        <span>${item.score} (${item.percentage}%)</span>
      </li>
    `)
    .join("");
}

// Event Listeners for Navigation & Leaderboard
document.getElementById("view-leaderboard-btn").addEventListener("click", () => {
  clearInterval(state.timer);
  renderLeaderboard();
  showScreen("leaderboard");
});

document.getElementById("back-home-btn").addEventListener("click", () => showScreen("start"));
document.getElementById("restart-btn").addEventListener("click", () => showScreen("start"));

document.getElementById("clear-scores-btn").addEventListener("click", () => {
  localStorage.removeItem("devQuizScores");
  renderLeaderboard();
});
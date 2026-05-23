/* ============================================================
   HABIT BUILDER — script.js
   Educational Vanilla JS project covering:
   - DOM Manipulation
   - localStorage & sessionStorage
   - Fetch API (motivational quotes)
   - Event Handling
   - Data Validation
   - Dynamic CSS changes
============================================================ */

/* ──────────────────────────────────────────────────────────
   1. DOM ELEMENT REFERENCES
   We grab all the elements we need once at the top.
────────────────────────────────────────────────────────── */
const habitForm       = document.getElementById('habitForm');
const habitInput      = document.getElementById('habitInput');
const habitCategory   = document.getElementById('habitCategory');
const submitBtn       = document.getElementById('submitBtn');
const editingIdField  = document.getElementById('editingId');
const formTitle       = document.getElementById('formTitle');
const errorMsg        = document.getElementById('errorMsg');

const habitsList      = document.getElementById('habitsList');
const emptyMsg        = document.getElementById('emptyMsg');
const suggestionsList = document.getElementById('suggestionsList'); // suggestions panel

const totalCount      = document.getElementById('totalCount');
const completedCount  = document.getElementById('completedCount');
const pendingCount    = document.getElementById('pendingCount');
const streakCount     = document.getElementById('streakCount');

const progressBar     = document.getElementById('progressBar');
const progressPercent = document.getElementById('progressPercent');
const progressMessage = document.getElementById('progressMessage');

const quoteText       = document.getElementById('quoteText');
const quoteAuthor     = document.getElementById('quoteAuthor');
const refreshQuoteBtn = document.getElementById('refreshQuoteBtn');

const themeToggleBtn  = document.getElementById('themeToggleBtn');
const filterButtons   = document.querySelectorAll('.btn-filter');

/* ──────────────────────────────────────────────────────────
   2. APPLICATION STATE
   habits  → array of habit objects stored in localStorage
   filter  → current filter: 'all' | 'pending' | 'completed'
────────────────────────────────────────────────────────── */
let habits = [];          // main data array
let currentFilter = 'all'; // active filter

/* ──────────────────────────────────────────────────────────
   3. TOP 30 LIFE HABIT SUGGESTIONS
   Each suggestion has a name, category, and emoji.
   Clicking a chip fills the form instantly.
────────────────────────────────────────────────────────── */
const HABIT_SUGGESTIONS = [
  // ── Health ──────────────────────────────────────────────
  { name: 'Drink 8 Glasses of Water',      category: 'health',       emoji: '💧' },
  { name: 'Exercise for 30 Minutes',        category: 'health',       emoji: '🏃' },
  { name: 'Sleep 8 Hours',                  category: 'health',       emoji: '😴' },
  { name: 'Eat a Healthy Breakfast',        category: 'health',       emoji: '🥗' },
  { name: 'Take a 10-Minute Walk',          category: 'health',       emoji: '🚶' },
  { name: 'No Junk Food Today',             category: 'health',       emoji: '🚫🍔' },
  { name: 'Stretch for 5 Minutes',          category: 'health',       emoji: '🧘' },
  { name: 'Take Vitamins',                  category: 'health',       emoji: '💊' },

  // ── Mind ────────────────────────────────────────────────
  { name: 'Read for 20 Minutes',            category: 'mind',         emoji: '📖' },
  { name: 'Meditate for 10 Minutes',        category: 'mind',         emoji: '🧠' },
  { name: 'Write in a Journal',             category: 'mind',         emoji: '📓' },
  { name: 'Learn Something New',            category: 'mind',         emoji: '🎓' },
  { name: 'Practice Gratitude',             category: 'mind',         emoji: '🙏' },
  { name: 'No Social Media Before Noon',    category: 'mind',         emoji: '📵' },
  { name: 'Solve a Puzzle or Brain Game',   category: 'mind',         emoji: '🧩' },

  // ── Productivity ────────────────────────────────────────
  { name: 'Plan Your Day Every Morning',    category: 'productivity', emoji: '📋' },
  { name: 'Study Programming',              category: 'productivity', emoji: '💻' },
  { name: 'Complete Your Top 3 Tasks',      category: 'productivity', emoji: '✅' },
  { name: 'Review Your Goals',              category: 'productivity', emoji: '🎯' },
  { name: 'Inbox Zero — Clear Emails',      category: 'productivity', emoji: '📧' },
  { name: 'No Phone for First 30 Minutes',  category: 'productivity', emoji: '🔕' },
  { name: 'Deep Work Session (1 Hour)',      category: 'productivity', emoji: '⚡' },
  { name: 'Learn a New Skill for 15 Min',   category: 'productivity', emoji: '🚀' },

  // ── Lifestyle ───────────────────────────────────────────
  { name: 'Wake Up Early (Before 7 AM)',    category: 'lifestyle',    emoji: '🌅' },
  { name: 'Cold Shower',                    category: 'lifestyle',    emoji: '🚿' },
  { name: 'Spend Time in Nature',           category: 'lifestyle',    emoji: '🌳' },
  { name: 'Call a Friend or Family Member', category: 'lifestyle',    emoji: '📞' },
  { name: 'Keep Room / Desk Clean',         category: 'lifestyle',    emoji: '🧹' },
  { name: 'Practice a Hobby',               category: 'lifestyle',    emoji: '🎨' },
  { name: 'No Screen 1 Hour Before Bed',    category: 'lifestyle',    emoji: '🌙' },
];

/**
 * Render the suggestion chips below the form.
 * Chips that are already in the habits list are dimmed.
 */
function renderSuggestions() {
  // Clear existing chips
  suggestionsList.innerHTML = '';

  HABIT_SUGGESTIONS.forEach(function (suggestion) {
    // Check if this suggestion is already added as a habit
    const alreadyAdded = habits.some(
      h => h.name.toLowerCase() === suggestion.name.toLowerCase()
    );

    // Create the chip element
    const chip = document.createElement('button');
    chip.type = 'button'; // prevent form submission
    chip.classList.add('suggestion-chip');
    if (alreadyAdded) chip.classList.add('already-added');

    chip.textContent = suggestion.emoji + ' ' + suggestion.name;
    chip.title = alreadyAdded ? 'Already in your list' : 'Click to add this habit';

    // Click event: fill the form with this suggestion
    chip.addEventListener('click', function () {
      if (alreadyAdded) return; // safety guard

      // Fill the input and select the matching category
      habitInput.value      = suggestion.name;
      habitCategory.value   = suggestion.category;

      // Clear any existing error
      clearError();

      // Scroll the form into view and focus the input
      habitInput.focus();
      habitInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    suggestionsList.appendChild(chip);
  });
}

/* ──────────────────────────────────────────────────────────
   3. LOCALSTORAGE HELPERS
   We save and load habits from localStorage so data
   persists even after the page is refreshed.
────────────────────────────────────────────────────────── */

/**
 * Save the habits array to localStorage as a JSON string.
 */
function saveHabitsToStorage() {
  localStorage.setItem('habits', JSON.stringify(habits));
}

/**
 * Load habits from localStorage.
 * Returns an empty array if nothing is saved yet.
 */
function loadHabitsFromStorage() {
  const stored = localStorage.getItem('habits');
  return stored ? JSON.parse(stored) : [];
}

/**
 * Save the selected theme ('dark' or 'light') to localStorage.
 */
function saveThemeToStorage(theme) {
  localStorage.setItem('theme', theme);
}

/**
 * Load the saved theme from localStorage.
 */
function loadThemeFromStorage() {
  return localStorage.getItem('theme') || 'light';
}

/* ──────────────────────────────────────────────────────────
   4. SESSIONSTORAGE HELPERS
   sessionStorage is cleared when the browser tab is closed.
   We use it to track stats for the current session only.
────────────────────────────────────────────────────────── */

/**
 * Increment the "habits added this session" counter.
 */
function incrementSessionAdded() {
  const current = parseInt(sessionStorage.getItem('sessionAdded') || '0');
  sessionStorage.setItem('sessionAdded', current + 1);
}

/**
 * Get how many habits were added in this session.
 */
function getSessionAdded() {
  return sessionStorage.getItem('sessionAdded') || '0';
}

/* ──────────────────────────────────────────────────────────
   5. VALIDATION
   Check that the habit name is not empty and not a duplicate.
────────────────────────────────────────────────────────── */

/**
 * Validate the habit name input.
 * @param {string} name - The habit name to validate.
 * @param {string} editingId - ID of habit being edited (to allow same name).
 * @returns {string} - Error message, or empty string if valid.
 */
function validateHabit(name, editingId) {
  // Rule 1: must not be empty
  if (!name || name.trim() === '') {
    return '⚠️ Habit name cannot be empty.';
  }

  // Rule 2: must be at least 3 characters
  if (name.trim().length < 3) {
    return '⚠️ Habit name must be at least 3 characters.';
  }

  // Rule 3: no duplicate names (case-insensitive), skip the one being edited
  const duplicate = habits.find(
    h => h.name.toLowerCase() === name.trim().toLowerCase() && h.id !== editingId
  );
  if (duplicate) {
    return '⚠️ This habit already exists.';
  }

  return ''; // no error
}

/**
 * Show an error message in the DOM.
 * @param {string} message - The error text to display.
 */
function showError(message) {
  errorMsg.textContent = message;
  // Re-trigger animation by removing and re-adding the element's animation
  errorMsg.style.animation = 'none';
  // Force reflow so the animation restarts
  void errorMsg.offsetWidth;
  errorMsg.style.animation = '';
}

/**
 * Clear the error message.
 */
function clearError() {
  errorMsg.textContent = '';
}

/* ──────────────────────────────────────────────────────────
   6. HABIT CRUD OPERATIONS
────────────────────────────────────────────────────────── */

/**
 * Add a new habit to the array and save it.
 * @param {string} name - Habit name.
 * @param {string} category - Habit category.
 */
function addHabit(name, category) {
  // Create a new habit object
  const newHabit = {
    id:        Date.now().toString(), // unique ID based on timestamp
    name:      name.trim(),
    category:  category,
    completed: false,
    createdAt: new Date().toLocaleDateString() // e.g. "5/22/2025"
  };

  habits.push(newHabit);           // add to array
  saveHabitsToStorage();           // persist to localStorage
  incrementSessionAdded();         // track session stat
}

/**
 * Delete a habit by its ID.
 * @param {string} id - The habit's unique ID.
 */
function deleteHabit(id) {
  // Filter out the habit with the matching ID
  habits = habits.filter(h => h.id !== id);
  saveHabitsToStorage();
}

/**
 * Toggle the completed status of a habit.
 * @param {string} id - The habit's unique ID.
 */
function toggleHabit(id) {
  const habit = habits.find(h => h.id === id);
  if (habit) {
    habit.completed = !habit.completed;
    saveHabitsToStorage();
    updateStreak(); // recalculate streak after toggle
  }
}

/**
 * Update an existing habit's name and category.
 * @param {string} id - The habit's unique ID.
 * @param {string} newName - New name.
 * @param {string} newCategory - New category.
 */
function updateHabit(id, newName, newCategory) {
  const habit = habits.find(h => h.id === id);
  if (habit) {
    habit.name     = newName.trim();
    habit.category = newCategory;
    saveHabitsToStorage();
  }
}

/* ──────────────────────────────────────────────────────────
   7. STREAK CALCULATION
   A "streak" counts how many consecutive days the user
   completed ALL habits. We store streak in localStorage.
────────────────────────────────────────────────────────── */

/**
 * Update the streak counter.
 * If all habits are completed today, increment streak.
 * Otherwise reset to 0.
 */
function updateStreak() {
  if (habits.length === 0) {
    localStorage.setItem('streak', '0');
    return;
  }

  const allDone = habits.every(h => h.completed);
  const today   = new Date().toDateString(); // e.g. "Fri May 22 2025"
  const lastDay = localStorage.getItem('streakDate');
  let   streak  = parseInt(localStorage.getItem('streak') || '0');

  if (allDone) {
    if (lastDay !== today) {
      // New day with all habits done → increment streak
      streak += 1;
      localStorage.setItem('streakDate', today);
      localStorage.setItem('streak', streak.toString());
    }
    // Same day, already counted → do nothing
  } else {
    // Not all done → reset streak
    streak = 0;
    localStorage.setItem('streak', '0');
  }

  streakCount.textContent = streak;
}

/* ──────────────────────────────────────────────────────────
   8. PROGRESS BAR & STATS UPDATE
   Called every time habits change.
────────────────────────────────────────────────────────── */

/**
 * Recalculate and update all dashboard statistics and the progress bar.
 */
function updateStats() {
  const total     = habits.length;
  const completed = habits.filter(h => h.completed).length;
  const pending   = total - completed;
  const percent   = total === 0 ? 0 : Math.round((completed / total) * 100);

  // Update stat numbers in the DOM
  totalCount.textContent     = total;
  completedCount.textContent = completed;
  pendingCount.textContent   = pending;

  // Update streak from localStorage
  streakCount.textContent = localStorage.getItem('streak') || '0';

  // Update progress bar width (CSS transition animates it)
  progressBar.style.width = percent + '%';
  progressPercent.textContent = percent + '%';

  // Change progress bar color based on percentage
  if (percent === 0) {
    progressBar.style.backgroundColor = 'var(--progress-low)';
  } else if (percent < 50) {
    progressBar.style.backgroundColor = 'var(--progress-mid)';
  } else if (percent < 100) {
    progressBar.style.backgroundColor = 'var(--progress-high)';
  } else {
    progressBar.style.backgroundColor = 'var(--progress-full)';
  }

  // Update motivational progress message
  if (total === 0) {
    progressMessage.textContent = 'Add some habits to get started! 🚀';
  } else if (percent === 0) {
    progressMessage.textContent = "Let's go! Start completing your habits 💪";
  } else if (percent < 50) {
    progressMessage.textContent = 'Good start! Keep going 🔥';
  } else if (percent < 100) {
    progressMessage.textContent = "You're more than halfway there! 🌟";
  } else {
    progressMessage.textContent = '🎉 Amazing! All habits completed today!';
  }

  // Save progress percentage to localStorage
  localStorage.setItem('progressPercent', percent.toString());

  // Save session stats to sessionStorage
  sessionStorage.setItem('sessionTotal',     total.toString());
  sessionStorage.setItem('sessionCompleted', completed.toString());
}

/* ──────────────────────────────────────────────────────────
   9. DOM RENDERING — HABIT CARDS
   We build each habit card using createElement() and
   appendChild() — no innerHTML for the card structure.
────────────────────────────────────────────────────────── */

/**
 * Get the emoji icon for a category.
 * @param {string} category
 * @returns {string} emoji
 */
function getCategoryEmoji(category) {
  const icons = {
    health:       '💪',
    mind:         '📚',
    productivity: '⚡',
    lifestyle:    '🌿'
  };
  return icons[category] || '📌';
}

/**
 * Create a single habit card element using DOM methods.
 * @param {Object} habit - The habit object.
 * @returns {HTMLElement} - The card element.
 */
function createHabitCard(habit) {
  // ── Outer card div ──
  const card = document.createElement('div');
  card.classList.add('habit-card');
  card.setAttribute('data-id', habit.id);
  if (habit.completed) card.classList.add('completed');

  // ── Checkbox ──
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.classList.add('habit-checkbox');
  checkbox.checked = habit.completed;
  checkbox.setAttribute('aria-label', 'Mark ' + habit.name + ' as completed');

  // Listen for checkbox change event
  checkbox.addEventListener('change', function () {
    toggleHabit(habit.id);
    renderHabits();   // re-render the list
    updateStats();    // update dashboard
  });

  // ── Habit info container ──
  const info = document.createElement('div');
  info.classList.add('habit-info');

  // Habit name
  const nameEl = document.createElement('p');
  nameEl.classList.add('habit-name');
  nameEl.textContent = habit.name;

  // Habit meta (date added)
  const metaEl = document.createElement('p');
  metaEl.classList.add('habit-meta');
  metaEl.textContent = 'Added: ' + habit.createdAt;

  info.appendChild(nameEl);
  info.appendChild(metaEl);

  // ── Category badge ──
  const badge = document.createElement('span');
  badge.classList.add('habit-badge', 'badge-' + habit.category);
  badge.textContent = getCategoryEmoji(habit.category) + ' ' + habit.category;

  // ── Action buttons container ──
  const actions = document.createElement('div');
  actions.classList.add('habit-actions');

  // Edit button
  const editBtn = document.createElement('button');
  editBtn.classList.add('btn', 'btn-edit');
  editBtn.textContent = '✏️ Edit';
  editBtn.setAttribute('aria-label', 'Edit ' + habit.name);

  editBtn.addEventListener('click', function () {
    startEditing(habit);
  });

  // Delete button
  const deleteBtn = document.createElement('button');
  deleteBtn.classList.add('btn', 'btn-delete');
  deleteBtn.textContent = '🗑️ Delete';
  deleteBtn.setAttribute('aria-label', 'Delete ' + habit.name);

  deleteBtn.addEventListener('click', function () {
    deleteHabit(habit.id);
    renderHabits();
    updateStats();
    renderSuggestions(); // un-dim the chip when habit is deleted
  });

  actions.appendChild(editBtn);
  actions.appendChild(deleteBtn);

  // ── Assemble the card ──
  card.appendChild(checkbox);
  card.appendChild(info);
  card.appendChild(badge);
  card.appendChild(actions);

  return card;
}

/**
 * Render the habits list based on the current filter.
 * Clears the list and rebuilds it from the habits array.
 */
function renderHabits() {
  // Clear the current list
  habitsList.innerHTML = '';

  // Filter habits based on currentFilter
  let filtered = habits;
  if (currentFilter === 'completed') {
    filtered = habits.filter(h => h.completed);
  } else if (currentFilter === 'pending') {
    filtered = habits.filter(h => !h.completed);
  }

  // Show empty message if no habits match the filter
  if (filtered.length === 0) {
    emptyMsg.style.display = 'block';
  } else {
    emptyMsg.style.display = 'none';
    // Create and append a card for each habit
    filtered.forEach(function (habit) {
      const card = createHabitCard(habit);
      habitsList.appendChild(card);
    });
  }
}

/* ──────────────────────────────────────────────────────────
   10. EDIT MODE
   When the user clicks Edit, we populate the form with
   the habit's current data and switch to "edit mode".
────────────────────────────────────────────────────────── */

/**
 * Enter edit mode for a habit.
 * @param {Object} habit - The habit to edit.
 */
function startEditing(habit) {
  habitInput.value        = habit.name;
  habitCategory.value     = habit.category;
  editingIdField.value    = habit.id;       // store the ID being edited
  formTitle.textContent   = '✏️ Edit Habit';
  submitBtn.textContent   = 'Save Changes';
  habitInput.focus();
}

/**
 * Exit edit mode and reset the form.
 */
function cancelEditing() {
  habitInput.value      = '';
  habitCategory.value   = 'health';
  editingIdField.value  = '';
  formTitle.textContent = '➕ Add New Habit';
  submitBtn.textContent = 'Add Habit';
  clearError();
}

/* ──────────────────────────────────────────────────────────
   11. FORM SUBMIT EVENT
   Handles both adding a new habit and saving an edit.
────────────────────────────────────────────────────────── */
habitForm.addEventListener('submit', function (event) {
  // Prevent the default browser form submission (page reload)
  event.preventDefault();

  const name      = habitInput.value;
  const category  = habitCategory.value;
  const editingId = editingIdField.value; // empty string if not editing

  // Validate input
  const error = validateHabit(name, editingId);
  if (error) {
    showError(error);
    return; // stop here if invalid
  }

  clearError();

  if (editingId) {
    // We are in edit mode → update existing habit
    updateHabit(editingId, name, category);
    cancelEditing();
  } else {
    // We are adding a new habit
    addHabit(name, category);
    habitInput.value = ''; // clear the input
  }

  renderHabits();
  updateStats();
  renderSuggestions(); // refresh chips so the new habit is dimmed
});

/* ──────────────────────────────────────────────────────────
   12. KEYBOARD EVENT — Press Escape to cancel editing
────────────────────────────────────────────────────────── */
document.addEventListener('keydown', function (event) {
  if (event.key === 'Escape' && editingIdField.value) {
    cancelEditing();
    renderHabits();
  }
});

/* ──────────────────────────────────────────────────────────
   13. FILTER BUTTONS — click events
────────────────────────────────────────────────────────── */
filterButtons.forEach(function (btn) {
  btn.addEventListener('click', function () {
    // Remove 'active' class from all filter buttons
    filterButtons.forEach(b => b.classList.remove('active'));
    // Add 'active' to the clicked button
    btn.classList.add('active');
    // Update the current filter
    currentFilter = btn.getAttribute('data-filter');
    renderHabits();
  });
});

/* ──────────────────────────────────────────────────────────
   14. THEME TOGGLE — Dark Mode / Light Mode
   We add/remove the 'dark' class on <body> and save
   the preference to localStorage.
────────────────────────────────────────────────────────── */
themeToggleBtn.addEventListener('click', function () {
  const isDark = document.body.classList.toggle('dark');
  // Update button icon
  themeToggleBtn.textContent = isDark ? '☀️' : '🌙';
  // Save theme preference to localStorage
  saveThemeToStorage(isDark ? 'dark' : 'light');
  // Add a quick pulse animation to the button
  themeToggleBtn.classList.add('pulse');
  setTimeout(() => themeToggleBtn.classList.remove('pulse'), 400);
});

/**
 * Apply the saved theme on page load.
 */
function applyStoredTheme() {
  const theme = loadThemeFromStorage();
  if (theme === 'dark') {
    document.body.classList.add('dark');
    themeToggleBtn.textContent = '☀️';
  } else {
    document.body.classList.remove('dark');
    themeToggleBtn.textContent = '🌙';
  }
}

/* ──────────────────────────────────────────────────────────
   15. FETCH API — Motivational Quotes
   We use the free quotable.io API to get random quotes.
   async/await makes the code easy to read.
────────────────────────────────────────────────────────── */

/**
 * Fetch a random motivational quote from the API.
 * Uses async/await and try/catch for error handling.
 */
async function fetchQuote() {
  // Show loading state
  quoteText.textContent   = '⏳ Loading quote...';
  quoteAuthor.textContent = '';
  refreshQuoteBtn.disabled = true;

  try {
    // Make the HTTP request using fetch()
    const response = await fetch('https://api.quotable.io/random?tags=motivational,inspirational');

    // Check if the response was successful
    if (!response.ok) {
      throw new Error('Network response was not OK: ' + response.status);
    }

    // Parse the JSON data
    const data = await response.json();

    // Update the DOM with the quote
    quoteText.textContent   = '"' + data.content + '"';
    quoteAuthor.textContent = '— ' + data.author;

  } catch (error) {
    // If anything goes wrong, show a fallback message
    console.error('Quote fetch error:', error);
    quoteText.textContent   = '"Believe you can and you\'re halfway there."';
    quoteAuthor.textContent = '— Theodore Roosevelt (offline fallback)';
  } finally {
    // Always re-enable the button, whether success or error
    refreshQuoteBtn.disabled = false;
  }
}

// Refresh quote button click event
refreshQuoteBtn.addEventListener('click', function () {
  fetchQuote();
});

/* ──────────────────────────────────────────────────────────
   16. REAL-TIME INPUT VALIDATION
   Clear the error as soon as the user starts typing.
────────────────────────────────────────────────────────── */
habitInput.addEventListener('input', function () {
  if (errorMsg.textContent) {
    clearError();
  }
});

/* ──────────────────────────────────────────────────────────
   17. INITIALISATION
   This runs when the page first loads.
   We restore all saved data from localStorage.
────────────────────────────────────────────────────────── */

/**
 * Initialise the application.
 * Loads saved data and renders the UI.
 */
function init() {
  // 1. Load habits from localStorage
  habits = loadHabitsFromStorage();

  // 2. Apply saved theme
  applyStoredTheme();

  // 3. Render the habits list
  renderHabits();

  // 4. Update dashboard stats
  updateStats();

  // 5. Render suggestion chips
  renderSuggestions();

  // 6. Fetch a motivational quote on load
  fetchQuote();

  // 6. Log session info to console (useful for debugging / presentation)
  console.log('✅ Habit Builder loaded!');
  console.log('📦 Habits in localStorage:', habits.length);
  console.log('📊 Session habits added:', getSessionAdded());
}

// Run init when the DOM is fully loaded
document.addEventListener('DOMContentLoaded', init);

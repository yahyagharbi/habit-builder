# 🌱 Habit Builder

A productivity web application to create and track your daily habits.  
Built with **HTML**, **CSS**, and **Vanilla JavaScript** — no frameworks.

---

## 📋 Features

- ➕ Add, ✏️ Edit, and 🗑️ Delete habits
- ✅ Mark habits as completed with a checkbox
- 🔍 Filter habits: **All / Pending / Completed**
- 📊 Live dashboard: Total, Completed, Pending, 🔥 Streak Days
- 📈 Animated progress bar with color changes
- 💬 Motivational quotes fetched from a live API
- 🌙 Dark Mode / Light Mode toggle (saved to localStorage)
- 💾 All data persists after page refresh (localStorage)
- 📦 Session statistics tracked with sessionStorage

---

## 🛠️ Technologies Used

| Technology       | Purpose                              |
|------------------|--------------------------------------|
| HTML5            | Page structure and semantic markup   |
| CSS3             | Styling, animations, CSS variables   |
| Vanilla JS (ES6) | All logic, DOM manipulation, events  |
| localStorage     | Persistent data storage              |
| sessionStorage   | Temporary session statistics         |
| Fetch API        | Loading motivational quotes          |

---

## 📁 Project Structure

```
HabitBuilder/
├── index.html   → Page structure (header, form, stats, list)
├── style.css    → All styles including dark mode & animations
├── script.js    → All JavaScript logic
└── README.md    → This file
```

---

## 💾 How localStorage Is Used

localStorage keeps data even after the browser is closed.

```js
// Save habits array as a JSON string
localStorage.setItem('habits', JSON.stringify(habits));

// Load habits back (parse JSON string → array)
const habits = JSON.parse(localStorage.getItem('habits'));

// Save the selected theme
localStorage.setItem('theme', 'dark');

// Save progress percentage
localStorage.setItem('progressPercent', '75');
```

**What is saved:**
- `habits` — the full array of habit objects
- `theme` — `'dark'` or `'light'`
- `streak` — number of consecutive completion days
- `streakDate` — the last date streak was updated
- `progressPercent` — last calculated completion %

---

## 📦 How sessionStorage Is Used

sessionStorage is cleared when the browser tab is closed.

```js
// Track how many habits were added this session
sessionStorage.setItem('sessionAdded', count);

// Track session totals
sessionStorage.setItem('sessionTotal', total);
sessionStorage.setItem('sessionCompleted', completed);
```

---

## 🌐 How the Fetch API Is Used

We use `fetch()` with `async/await` to get a random quote:

```js
async function fetchQuote() {
  try {
    const response = await fetch('https://api.quotable.io/random?tags=motivational');
    const data = await response.json();
    quoteText.textContent = '"' + data.content + '"';
  } catch (error) {
    // Show a fallback quote if the API fails
    quoteText.textContent = '"Believe you can and you\'re halfway there."';
  }
}
```

**API used:** [quotable.io](https://api.quotable.io) — free, no key required.

---

## 🧩 How DOM Manipulation Works

Habit cards are built entirely with JavaScript — no HTML templates:

```js
// Create elements
const card     = document.createElement('div');
const nameEl   = document.createElement('p');
const checkbox = document.createElement('input');

// Set content and attributes
card.classList.add('habit-card');
nameEl.textContent = habit.name;
checkbox.type = 'checkbox';

// Build the tree
card.appendChild(checkbox);
card.appendChild(nameEl);

// Add to the page
habitsList.appendChild(card);
```

---

## ⚡ Event Handling Summary

| Event    | Element          | Action                        |
|----------|------------------|-------------------------------|
| submit   | Habit form       | Add or save edited habit      |
| click    | Delete button    | Remove habit from list        |
| click    | Edit button      | Populate form for editing     |
| change   | Checkbox         | Toggle completed status       |
| click    | Filter buttons   | Filter the habits list        |
| click    | Theme button     | Toggle dark/light mode        |
| click    | Refresh quote    | Fetch a new motivational quote|
| keydown  | Escape key       | Cancel editing mode           |
| input    | Text input       | Clear validation error        |

---

## ✅ Validation Rules

- Habit name **cannot be empty**
- Habit name must be **at least 3 characters**
- **Duplicate habit names** are not allowed (case-insensitive)
- Error messages are shown dynamically in the DOM

---

*Built for a university JavaScript course — 2025*

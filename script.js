
// ======================================
// TASKFLOW - GAMIFIED TO-DO APPLICATION
// ======================================

// Load saved data
let tasks = JSON.parse(localStorage.getItem("taskflowTasks")) || [];
let xp = Number(localStorage.getItem("taskflowXP")) || 0;
let completedLifetime = Number(localStorage.getItem("completedLifetime")) || 0;
let completionDays = JSON.parse(localStorage.getItem("completionDays")) || [];

let currentFilter = "all";

// Save everything
function saveData() {
    localStorage.setItem("taskflowTasks", JSON.stringify(tasks));
    localStorage.setItem("taskflowXP", xp);
    localStorage.setItem("completedLifetime", completedLifetime);
    localStorage.setItem("completionDays", JSON.stringify(completionDays));
}


// ======================================
// DATE AND STREAK
// ======================================

function getToday() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function calculateStreak() {
    const days = [...new Set(completionDays)].sort().reverse();

    let streak = 0;
    let checkDate = new Date();

    // If no task was completed today, allow yesterday's streak
    if (!days.includes(getToday())) {
        checkDate.setDate(checkDate.getDate() - 1);
    }

    while (true) {
        const year = checkDate.getFullYear();
        const month = String(checkDate.getMonth() + 1).padStart(2, "0");
        const day = String(checkDate.getDate()).padStart(2, "0");

        const dateString = `${year}-${month}-${day}`;

        if (days.includes(dateString)) {
            streak++;
            checkDate.setDate(checkDate.getDate() - 1);
        } else {
            break;
        }
    }

    return streak;
}


// ======================================
// ADD NEW MISSION
// ======================================

const taskForm = document.getElementById("taskForm");

taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("taskInput").value.trim();
    const category = document.getElementById("category").value;
    const priority = document.getElementById("priority").value;
    const dueDate = document.getElementById("dueDate").value;

    if (!name) return;

    const newTask = {
        id: Date.now(),
        name: name,
        category: category,
        priority: priority,
        dueDate: dueDate,
        completed: false,
        rewardClaimed: false
    };

    tasks.unshift(newTask);

    saveData();
    renderTasks();

    taskForm.reset();
    document.getElementById("priority").value = "Medium";
});


// ======================================
// COMPLETE / UNCOMPLETE MISSION
// ======================================

function toggleTask(id) {
    const task = tasks.find(item => item.id === id);

    if (!task) return;

    task.completed = !task.completed;

    if (task.completed && !task.rewardClaimed) {
        xp += 10;
        completedLifetime++;

        task.rewardClaimed = true;

        const today = getToday();

        if (!completionDays.includes(today)) {
            completionDays.push(today);
        }

        showCelebration();
        alert("🎉 Mission completed! You earned 10 XP!");
    }

    saveData();
    renderTasks();
}


// ======================================
// DELETE MISSION
// ======================================

function deleteTask(id) {
    const confirmDelete = confirm("Are you sure you want to delete this mission?");

    if (!confirmDelete) return;

    tasks = tasks.filter(task => task.id !== id);

    saveData();
    renderTasks();
}


// ======================================
// EDIT MISSION
// ======================================

function editTask(id) {
    const task = tasks.find(item => item.id === id);

    if (!task) return;

    const newName = prompt("Edit your mission:", task.name);

    if (newName === null) return;

    if (newName.trim() === "") {
        alert("Mission name cannot be empty.");
        return;
    }

    task.name = newName.trim();

    saveData();
    renderTasks();
}


// ======================================
// DISPLAY TASKS
// ======================================

function renderTasks() {
    const taskList = document.getElementById("taskList");
    const emptyMessage = document.getElementById("emptyMessage");

    taskList.innerHTML = "";

    const searchValue = document.getElementById("searchInput").value.toLowerCase();
    const categoryValue = document.getElementById("categoryFilter").value;

    let filteredTasks = tasks.filter(task => {

        const matchesSearch = task.name.toLowerCase().includes(searchValue);

        const matchesCategory =
            categoryValue === "All" || task.category === categoryValue;

        let matchesStatus = true;

        if (currentFilter === "pending") {
            matchesStatus = !task.completed;
        }

        if (currentFilter === "completed") {
            matchesStatus = task.completed;
        }

        return matchesSearch && matchesCategory && matchesStatus;
    });

    if (filteredTasks.length === 0) {
        emptyMessage.style.display = "block";
    } else {
        emptyMessage.style.display = "none";
    }

    filteredTasks.forEach(task => {

        const taskItem = document.createElement("div");
        taskItem.className = "task-item";

        if (task.completed) {
            taskItem.classList.add("completed");
        }

        // Checkbox
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "task-check";
        checkbox.checked = task.completed;

        checkbox.addEventListener("change", () => {
            toggleTask(task.id);
        });

        // Task information
        const info = document.createElement("div");
        info.className = "task-info";

        const title = document.createElement("h4");
        title.textContent = task.name;

        const details = document.createElement("div");
        details.className = "task-tags";

        const categoryTag = document.createElement("span");
        categoryTag.className = "tag";
        categoryTag.textContent = task.category;

        const priorityTag = document.createElement("span");
        priorityTag.className = `tag priority-${task.priority.toLowerCase()}`;
        priorityTag.textContent = task.priority + " Priority";

        details.appendChild(categoryTag);
        details.appendChild(priorityTag);

        info.appendChild(title);
        info.appendChild(details);

        if (task.dueDate) {
            const dateText = document.createElement("p");
            dateText.textContent = "📅 Due: " + task.dueDate;
            info.appendChild(dateText);
        }

        // Action buttons
        const actions = document.createElement("div");
        actions.className = "task-actions";

        const editButton = document.createElement("button");
        editButton.textContent = "✏️";
        editButton.title = "Edit mission";
        editButton.addEventListener("click", () => editTask(task.id));

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "🗑️";
        deleteButton.title = "Delete mission";
        deleteButton.addEventListener("click", () => deleteTask(task.id));

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        taskItem.appendChild(checkbox);
        taskItem.appendChild(info);
        taskItem.appendChild(actions);

        taskList.appendChild(taskItem);
    });

    updateDashboard();
}


// ======================================
// DASHBOARD STATISTICS
// ======================================

function updateDashboard() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("totalCount").textContent = total;
    document.getElementById("pendingCount").textContent = pending;
    document.getElementById("completedCount").textContent = completed;
    document.getElementById("completionRate").textContent = percentage + "%";

    document.getElementById("topXP").textContent = xp;
    document.getElementById("streak").textContent = calculateStreak();

    updateLevel();
    updateAchievements();
}


// ======================================
// LEVEL AND XP SYSTEM
// ======================================

function updateLevel() {
    const level = Math.floor(xp / 100) + 1;
    const currentXP = xp % 100;

    document.getElementById("levelNumber").textContent =
        "LEVEL " + level;

    document.getElementById("levelName").textContent =
        "Level " + level + " " + getLevelTitle(level);

    document.getElementById("xpBar").style.width =
        currentXP + "%";

    document.getElementById("xpText").textContent =
        currentXP + " / 100 XP to next level";

    const messages = [
        "Keep completing missions to level up!",
        "You're making great progress!",
        "You're becoming a productivity champion!",
        "Nothing can stop you now!"
    ];

    document.getElementById("levelMessage").textContent =
        messages[Math.min(level - 1, messages.length - 1)];
}

function getLevelTitle(level) {
    if (level >= 10) return "Legend";
    if (level >= 7) return "Champion";
    if (level >= 4) return "Warrior";
    if (level >= 2) return "Adventurer";

    return "Explorer";
}


// ======================================
// ACHIEVEMENTS
// ======================================

function unlockBadge(id, condition) {
    const badge = document.getElementById(id);

    if (condition) {
        badge.classList.add("unlocked");
        badge.querySelector(".locked").textContent = "🏆";
    }
}

function updateAchievements() {
    const streak = calculateStreak();

    unlockBadge("badgeFirst", completedLifetime >= 1);
    unlockBadge("badgeFive", completedLifetime >= 5);
    unlockBadge("badgeTen", completedLifetime >= 10);
    unlockBadge("badgeStreak", streak >= 3);
}


// ======================================
// CELEBRATION EFFECT
// ======================================

function showCelebration() {
    const container = document.getElementById("celebration");

    const emojis = ["🎉", "⭐", "✨", "🎊", "🏆"];

    for (let i = 0; i < 35; i++) {
        const piece = document.createElement("span");

        piece.className = "confetti";
        piece.textContent = emojis[Math.floor(Math.random() * emojis.length)];

        piece.style.left = Math.random() * 100 + "vw";
        piece.style.animationDelay = Math.random() * 0.8 + "s";

        container.appendChild(piece);

        setTimeout(() => piece.remove(), 3000);
    }
}


// ======================================
// FILTER BUTTONS
// ======================================

document.querySelectorAll(".nav-btn").forEach(button => {

    button.addEventListener("click", function() {

        document.querySelectorAll(".nav-btn").forEach(btn => {
            btn.classList.remove("active");
        });

        this.classList.add("active");

        currentFilter = this.dataset.filter;

        renderTasks();
    });
});


// ======================================
// SEARCH AND CATEGORY FILTER
// ======================================

document.getElementById("searchInput").addEventListener("input", renderTasks);

document.getElementById("categoryFilter").addEventListener("change", renderTasks);


// ======================================
// DARK / LIGHT THEME
// ======================================

const themeBtn = document.getElementById("themeBtn");

if (localStorage.getItem("taskflowTheme") === "light") {
    document.body.classList.add("light-theme");
    themeBtn.textContent = "🌙 Dark Theme";
}

themeBtn.addEventListener("click", function() {

    document.body.classList.toggle("light-theme");

    const isLight = document.body.classList.contains("light-theme");

    localStorage.setItem("taskflowTheme", isLight ? "light" : "dark");

    themeBtn.textContent = isLight
        ? "🌙 Dark Theme"
        : "☀️ Light Theme";
});


// ======================================
// MOTIVATIONAL QUOTES
// ======================================

const quotes = [
    "Small steps every day lead to big results.",
    "Don't stop when you're tired. Stop when you're done.",
    "Your future is created by what you do today.",
    "Success starts with a single step.",
    "Focus on progress, not perfection.",
    "Dream big. Start small. Act now.",
    "Make yourself proud today.",
    "Discipline is the bridge between goals and success."
];

document.getElementById("newQuote").addEventListener("click", function() {

    const randomIndex = Math.floor(Math.random() * quotes.length);

    document.getElementById("quoteText").textContent =
        quotes[randomIndex];
});


// ======================================
// POMODORO FOCUS TIMER
// ======================================

let timerSeconds = 25 * 60;
let timerInterval = null;

const timerDisplay = document.getElementById("timerDisplay");

function updateTimerDisplay() {
    const minutes = Math.floor(timerSeconds / 60);
    const seconds = timerSeconds % 60;

    timerDisplay.textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
}

document.getElementById("startTimer").addEventListener("click", function() {

    if (timerInterval !== null || timerSeconds <= 0) return;

    timerInterval = setInterval(() => {

        timerSeconds--;

        updateTimerDisplay();

        if (timerSeconds <= 0) {
            clearInterval(timerInterval);
            timerInterval = null;

            alert("🎉 Focus session completed! Take a short break.");
            timerSeconds = 25 * 60;
            updateTimerDisplay();
        }

    }, 1000);
});

document.getElementById("pauseTimer").addEventListener("click", function() {

    clearInterval(timerInterval);
    timerInterval = null;
});

document.getElementById("resetTimer").addEventListener("click", function() {

    clearInterval(timerInterval);
    timerInterval = null;

    timerSeconds = 25 * 60;
    updateTimerDisplay();
});


// ======================================
// TODAY'S DATE
// ======================================

document.getElementById("todayDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    });


// ======================================
// INITIAL LOAD
// ======================================

updateTimerDisplay();
renderTasks();

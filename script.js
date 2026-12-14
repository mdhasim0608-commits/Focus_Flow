
// ==========================================
// FOCUSFLOW - PRODUCTIVITY APPLICATION
// ==========================================

// DOM ELEMENTS
const navItems = document.querySelectorAll(".nav-item");
const pages = document.querySelectorAll(".page");
const pageTitle = document.getElementById("pageTitle");

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskPriority = document.getElementById("taskPriority");
const taskDueDate = document.getElementById("taskDueDate");

const fullTaskList = document.getElementById("fullTaskList");
const dashboardTaskList = document.getElementById("dashboardTaskList");

const themeToggle = document.getElementById("themeToggle");
const menuToggle = document.getElementById("menuToggle");
const sidebar = document.getElementById("sidebar");

// ==========================================
// PAGE NAVIGATION
// ==========================================

function showPage(pageName) {
    pages.forEach(page => page.classList.remove("active"));

    const selectedPage = document.getElementById(pageName + "Page");

    if (selectedPage) {
        selectedPage.classList.add("active");
    }

    navItems.forEach(item => {
        item.classList.toggle(
            "active",
            item.dataset.page === pageName
        );
    });

    const titles = {
    dashboard: "Dashboard",
    tasks: "My Tasks",
    timer: "Focus Timer",
    progress: "Progress",
    calendar: "Calendar"
};

    pageTitle.textContent = titles[pageName] || "Dashboard";

    sidebar.classList.remove("open");
}

navItems.forEach(item => {
    item.addEventListener("click", () => {
        showPage(item.dataset.page);
    });
});

document.querySelectorAll("[data-go]").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.go);
    });
});

menuToggle.addEventListener("click", () => {
    sidebar.classList.toggle("open");
});

// ==========================================
// TASK MANAGEMENT
// ==========================================

let tasks = [];

try {
    const savedTasks = JSON.parse(localStorage.getItem("focusflowTasks"));
    tasks = Array.isArray(savedTasks)
        ? savedTasks.filter(task =>
            task &&
            typeof task.id === "string" &&
            typeof task.text === "string" &&
            typeof task.completed === "boolean" &&
            ["Low", "Medium", "High"].includes(task.priority)
        )
        : [];
} catch (error) {
    tasks = [];
}

let currentFilter = "all";

function saveTasks() {
    localStorage.setItem("focusflowTasks", JSON.stringify(tasks));
}

function addTask(event) {
    event.preventDefault();

    const text = taskInput.value.trim();

    if (!text) {
        alert("Please enter a task.");
        return;
    }

    const task = {
        id: Date.now().toString() + Math.random().toString(16).slice(2),
        text: text,
        priority: taskPriority.value,
        dueDate: taskDueDate.value,
        completed: false
    };

    tasks.push(task);

    saveTasks();
    renderTasks();

    taskForm.reset();
    taskInput.focus();
}

taskForm.addEventListener("submit", addTask);

function toggleTask(id) {
    const task = tasks.find(task => task.id === id);

    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
    }
}

let taskToDelete = null;

function deleteTask(id) {
    const task = tasks.find(task => task.id === id);

    if (!task) return;

    taskToDelete = id;
    document.getElementById("deleteModal").classList.add("show");
}


function createTaskElement(task) {
    const item = document.createElement("div");
    item.className = "task-item";

    if (task.completed) {
        item.classList.add("completed");
    }

    const checkbox = document.createElement("input");
    // Display task due date
if (task.dueDate) {
    const dueDate = document.createElement("small");
    dueDate.className = "task-due-date";

    dueDate.textContent = "Due: " +
        new Date(task.dueDate + "T00:00:00").toLocaleDateString("en-IN");

    item.appendChild(dueDate);
}
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", "Complete task");

    checkbox.addEventListener("change", () => {
        toggleTask(task.id);
    });

    const text = document.createElement("p");
    text.textContent = task.text;

    const priority = document.createElement("span");
    priority.className = "priority " + task.priority;
    priority.textContent = task.priority;

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-task";
    deleteButton.textContent = "×";
    deleteButton.setAttribute("aria-label", "Delete task");

    deleteButton.addEventListener("click", () => {
        deleteTask(task.id);
    });

    item.append(checkbox, text, priority, deleteButton);

    return item;
}


function renderTaskList(container, taskArray) {
    container.replaceChildren();

    if (taskArray.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";

        const heading = document.createElement("strong");
        const description = document.createElement("p");

        if (container.id === "dashboardTaskList" && tasks.length === 0) {
            heading.textContent = "Nothing on your list yet.";
            description.textContent = "Add a task when something comes to mind.";
        } else if (container.id === "dashboardTaskList") {
            heading.textContent = "You're all caught up!";
            description.textContent = "Nothing left to do here. Enjoy the moment.";
        } else if (currentFilter === "completed") {
            heading.textContent = "No finished tasks just yet.";
            description.textContent = "Completed tasks will show up here.";
        } else if (currentFilter === "pending") {
            heading.textContent = "All caught up!";
            description.textContent = "You've finished everything on your list.";
        } else {
            heading.textContent = "Your list is empty.";
            description.textContent = "Add your first task above whenever you're ready.";
        }

        empty.append(heading, description);
        container.appendChild(empty);
        return;
    }

    taskArray.forEach(task => {
        container.appendChild(createTaskElement(task));
    });
}


function renderTasks() {
    const filteredTasks = tasks.filter(task => {
        if (currentFilter === "pending") {
            return !task.completed;
        }

        if (currentFilter === "completed") {
            return task.completed;
        }

        return true;
    });

    renderTaskList(fullTaskList, filteredTasks);
    renderTaskList(dashboardTaskList, tasks.slice(-5).reverse());

    updateStatistics();
}

// TASK FILTERS

document.querySelectorAll(".filter-button").forEach(button => {
    button.addEventListener("click", () => {
        currentFilter = button.dataset.filter;

        document.querySelectorAll(".filter-button").forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        renderTasks();
    });
});

// ==========================================
// DASHBOARD STATISTICS
// ==========================================

function updateStatistics() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("pendingTasks").textContent = pending;
    document.getElementById("completionRate").textContent = percentage + "%";

    document.getElementById("progressTotal").textContent = total;
    document.getElementById("progressCompleted").textContent = completed;
    document.getElementById("progressPending").textContent = pending;

    document.getElementById("progressFill").style.width = percentage + "%";
    document.getElementById("progressPercentage").textContent = percentage + "%";

    const message = document.getElementById("progressMessage");

    if (total === 0) {
        message.textContent = "Start adding tasks to track your progress.";
    } else if (percentage === 100) {
        message.textContent = "Amazing! You completed all your tasks!";
    } else if (percentage >= 50) {
        message.textContent = "Great progress! Keep going!";
    } else {
        message.textContent = "Every small step brings you closer to your goals.";
    }
}

// ==========================================
// DARK AND LIGHT MODE
// ==========================================

function applyTheme(theme) {
    document.body.classList.toggle("dark", theme === "dark");

    themeToggle.innerHTML = theme === "dark"
        ? "☀ <span>Light Mode</span>"
        : "☾ <span>Dark Mode</span>";
}

let currentTheme = localStorage.getItem("focusflowTheme");

if (currentTheme !== "dark" && currentTheme !== "light") {
    currentTheme = "light";
}

applyTheme(currentTheme);

themeToggle.addEventListener("click", () => {
    currentTheme = currentTheme === "dark" ? "light" : "dark";

    localStorage.setItem("focusflowTheme", currentTheme);
    applyTheme(currentTheme);
});

// ==========================================
// POMODORO FOCUS TIMER
// ==========================================

const timerDisplay = document.getElementById("timerDisplay");
const timerStatus = document.getElementById("timerStatus");

const startTimer = document.getElementById("startTimer");
const resetTimer = document.getElementById("resetTimer");

const modeButtons = document.querySelectorAll(".mode-button");

let selectedMinutes = 25;
let remainingSeconds = selectedMinutes * 60;
let timerInterval = null;

function updateTimerDisplay() {
    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;

    const formatted =
        String(minutes).padStart(2, "0") +
        ":" +
        String(seconds).padStart(2, "0");

    timerDisplay.textContent = formatted;

    document.querySelector(".mini-timer").textContent = formatted;
}

function stopTimer() {
    if (timerInterval !== null) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function finishTimer() {
    stopTimer();

    timerStatus.textContent = "Session complete! Great work.";
    startTimer.textContent = "Start";

    alert("Your focus session is complete!");
}

function startCountdown() {
    if (timerInterval !== null) return;

    if (remainingSeconds <= 0) {
        remainingSeconds = selectedMinutes * 60;
        updateTimerDisplay();
    }

    timerStatus.textContent = "Stay focused. You've got this!";
    startTimer.textContent = "Pause";

    timerInterval = setInterval(() => {
        remainingSeconds--;

        updateTimerDisplay();

        if (remainingSeconds <= 0) {
            finishTimer();
        }
    }, 1000);
}

function resetCountdown() {
    stopTimer();

    remainingSeconds = selectedMinutes * 60;

    startTimer.textContent = "Start";
    timerStatus.textContent = "Ready to focus?";

    updateTimerDisplay();
}

startTimer.addEventListener("click", () => {
    if (timerInterval !== null) {
        stopTimer();
        startTimer.textContent = "Resume";  
        timerStatus.textContent = "Timer paused.";
    } else {
        startCountdown();
    }
});

resetTimer.addEventListener("click", resetCountdown);

modeButtons.forEach(button => {
    button.addEventListener("click", () => {
        stopTimer();

        modeButtons.forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        selectedMinutes = Number(button.dataset.minutes);
        remainingSeconds = selectedMinutes * 60;

        startTimer.textContent = "Start";
        timerStatus.textContent = "Ready for your next session?";

        updateTimerDisplay();
    });
});

// ==========================================
// INITIALIZE APPLICATION
// ==========================================

renderTasks();
updateTimerDisplay();

console.log("FocusFlow is ready!");

// Personal greeting
function updateGreeting() {
    const hour = new Date().getHours();
    const greeting = document.querySelector(".user-profile strong");

    if (!greeting) return;

    if (hour < 12) {
        greeting.textContent = "Good morning, Hasim!";
    } else if (hour < 17) {
        greeting.textContent = "Good afternoon, Hasim!";
    } else {
        greeting.textContent = "Good evening, Hasim!";
    }
}

updateGreeting();
function showTodayDate() {
    const dateElement = document.getElementById("todayDate");

    if (!dateElement) return;

    dateElement.textContent = new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

showTodayDate();
// CUSTOM DELETE POPUP

const deleteModal = document.getElementById("deleteModal");
const cancelDelete = document.getElementById("cancelDelete");
const confirmDelete = document.getElementById("confirmDelete");

function closeDeleteModal() {
    deleteModal.classList.remove("show");
    taskToDelete = null;
}

// Keep task button
cancelDelete.addEventListener("click", closeDeleteModal);

// Confirm delete button
confirmDelete.addEventListener("click", () => {
    if (!taskToDelete) return;

    tasks = tasks.filter(task => task.id !== taskToDelete);

    saveTasks();
    renderTasks();
    closeDeleteModal();
});

// Close when clicking outside popup
deleteModal.addEventListener("click", (event) => {
    if (event.target === deleteModal) {
        closeDeleteModal();
    }
});

// Close with Escape key
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && deleteModal.classList.contains("show")) {
        closeDeleteModal();
    }
});
// DAILY MOTIVATIONAL MESSAGE

const dailyMessages = [
    "You don't have to do everything. Just start somewhere.",
    "A little progress is better than no progress.",
    "Make time for the things that matter.",
    "Focus on what you can finish today.",
    "Take a breath. You've got this.",
    "Your goals deserve your attention.",
    "One good decision can change your whole day."
];

function updateDailyMessage() {
    const messageElement = document.querySelector(
        ".welcome-content > p:last-child"
    );

    if (!messageElement) return;

    const day = new Date().getDay();
    messageElement.textContent = dailyMessages[day];
}

updateDailyMessage();
// ===============================
// FOCUSFLOW CALENDAR
// ===============================

let calendarDate = new Date();
let selectedDate = new Date();


function renderCalendar() {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    const monthTitle = document.getElementById("calendarMonth");
    const calendarGrid = document.getElementById("calendarGrid");

    monthTitle.textContent = calendarDate.toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric"
    });

    calendarGrid.innerHTML = "";

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement("div");
        empty.className = "calendar-day empty";
        calendarGrid.appendChild(empty);
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let day = 1; day <= daysInMonth; day++) {
        const button = document.createElement("button");
        button.className = "calendar-day";

        const dateKey = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

        const number = document.createElement("span");
        number.className = "calendar-date-number";
        number.textContent = day;
        button.appendChild(number);

        const dayTasks = tasks.filter(task => task.dueDate === dateKey);

        if (dayTasks.length > 0) {
            button.classList.add("has-tasks");

            const event = document.createElement("span");
            event.className = "calendar-event";
            event.textContent = dayTasks[0].text;
            event.title = dayTasks.map(task => task.text).join(", ");
            button.appendChild(event);

            if (dayTasks.length > 1) {
                const more = document.createElement("span");
                more.className = "calendar-more";
                more.textContent = `+${dayTasks.length - 1} more`;
                button.appendChild(more);
            }
        }

        const currentDate = new Date(year, month, day);
        currentDate.setHours(0, 0, 0, 0);

        if (currentDate.getTime() === today.getTime()) {
            button.classList.add("today");
        }

        if (
            year === selectedDate.getFullYear() &&
            month === selectedDate.getMonth() &&
            day === selectedDate.getDate()
        ) {
            button.classList.add("selected");
        }

        button.addEventListener("click", () => {
            selectedDate = new Date(year, month, day);
            renderCalendar();
            renderCalendarTasks();
        });

        calendarGrid.appendChild(button);
    }
}


function renderCalendarTasks() {
    const title = document.getElementById("selectedDateTitle");
    const container = document.getElementById("calendarTasks");

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    title.textContent = "My Schedule";
    container.innerHTML = "";

    const getTaskDate = task => {
        if (!task.dueDate) return null;

        const date = new Date(task.dueDate + "T00:00:00");
        date.setHours(0, 0, 0, 0);
        return date;
    };

    const sections = [
        {
            name: "Overdue",
            items: tasks.filter(task =>
                !task.completed &&
                getTaskDate(task) &&
                getTaskDate(task) < today
            )
        },
        {
            name: "Today",
            items: tasks.filter(task =>
                !task.completed &&
                getTaskDate(task)?.getTime() === today.getTime()
            )
        },
        {
            name: "Upcoming",
            items: tasks.filter(task =>
                !task.completed &&
                getTaskDate(task) &&
                getTaskDate(task) > today
            ).sort((a, b) => a.dueDate.localeCompare(b.dueDate))
        }
    ];

    sections.forEach(section => {
        const heading = document.createElement("h4");
        heading.textContent = `${section.name} (${section.items.length})`;
        heading.className = "schedule-heading";
        container.appendChild(heading);

        if (section.items.length === 0) {
            const empty = document.createElement("p");
            empty.textContent = "Nothing here yet.";
            empty.className = "schedule-empty";
            container.appendChild(empty);
            return;
        }

        section.items.forEach(task => {
            const item = document.createElement("div");
            item.className = "calendar-task";

            const taskName = document.createElement("strong");
            taskName.textContent = task.text;

            const taskDate = document.createElement("small");
            taskDate.textContent = getTaskDate(task).toLocaleDateString(
                "en-IN",
                { day: "numeric", month: "short" }
            );

            item.appendChild(taskName);
            item.appendChild(taskDate);
            container.appendChild(item);
        });
    });
}

document.getElementById("prevMonth").addEventListener("click", () => {
    calendarDate.setMonth(calendarDate.getMonth() - 1);
    renderCalendar();
});

document.getElementById("nextMonth").addEventListener("click", () => {
    calendarDate.setMonth(calendarDate.getMonth() + 1);
    renderCalendar();
});

renderCalendar();
renderCalendarTasks();
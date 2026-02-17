// Global variables for data storage keys
const STORAGE_KEYS = {
    name: 'userName',
    theme: 'preferredTheme',
    priority: 'mainPriority',
    tasks: 'dailyTasks',
    weeklyGoals: 'weeklyGoals',
    dayTasks: 'dayTasks', // Object with days as keys
    notes: 'learningNotes',
    discoveries: 'discoveries',
    reflection: 'weeklyReflection'
};

// Load data from localStorage
function loadData(key) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : (key === STORAGE_KEYS.dayTasks ? {} : []);
}

// Save data to localStorage
function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

// Initialize app on load
document.addEventListener('DOMContentLoaded', () => {
    // Load and set user name
    const userName = loadData(STORAGE_KEYS.name);
    if (userName) {
        document.getElementById('user-name').value = userName;
        updateWelcomeMessage(userName);
    }

    // Load and set theme
    const theme = loadData(STORAGE_KEYS.theme) || 'soft-focus';
    setTheme(theme);

    // Load main priority
    const priority = loadData(STORAGE_KEYS.priority);
    if (priority) {
        document.getElementById('current-priority').textContent = priority;
    }

    // Load daily tasks and update progress
    loadDailyTasks();

    // Load weekly goals
    const goals = loadData(STORAGE_KEYS.weeklyGoals);
    if (goals) {
        document.getElementById('current-goals').textContent = goals;
    }

    // Load day tasks for selected day
    loadDayTasks();

    // Load learning notes
    loadNotes();

    // Load discoveries
    loadDiscoveries();

    // Load reflection
    const reflection = loadData(STORAGE_KEYS.reflection);
    if (reflection) {
        document.getElementById('current-reflection').textContent = reflection;
    }

    // Event listeners
    document.getElementById('save-name').addEventListener('click', saveName);
    document.querySelectorAll('.theme-btn').forEach(btn => {
        btn.addEventListener('click', (e) => setTheme(e.target.dataset.theme));
    });
    document.getElementById('save-priority').addEventListener('click', savePriority);
    document.getElementById('add-task').addEventListener('click', addDailyTask);
    document.getElementById('save-goals').addEventListener('click', saveWeeklyGoals);
    document.getElementById('add-day-task').addEventListener('click', addDayTask);
    document.getElementById('day-select').addEventListener('change', loadDayTasks);
    document.getElementById('save-note').addEventListener('click', saveNote);
    document.getElementById('save-discovery').addEventListener('click', saveDiscovery);
    document.getElementById('save-reflection').addEventListener('click', saveReflection);
});

// Update welcome message
function updateWelcomeMessage(name) {
    document.getElementById('welcome-message').textContent = `Welcome, ${name}, to Your Productivity Hub`;
}

// Save user name
function saveName() {
    const name = document.getElementById('user-name').value.trim();
    if (name) {
        saveData(STORAGE_KEYS.name, name);
        updateWelcomeMessage(name);
    }
}

// Set theme
function setTheme(theme) {
    document.body.setAttribute('data-theme', theme);
    saveData(STORAGE_KEYS.theme, theme);
    document.querySelectorAll('.theme-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.theme === theme);
    });
}

// Save main priority
function savePriority() {
    const priority = document.getElementById('priority-input').value.trim();
    if (priority) {
        saveData(STORAGE_KEYS.priority, priority);
        document.getElementById('current-priority').textContent = priority;
    }
}

// Load and display daily tasks
function loadDailyTasks() {
    const tasks = loadData(STORAGE_KEYS.tasks);
    const taskList = document.getElementById('task-list');
    taskList.innerHTML = '';
    let completed = 0;
    tasks.forEach((task, index) => {
        const li = document.createElement('li');
        li.innerHTML = `
            <span class="${task.completed ? 'completed' : ''}">${task.text}</span>
            <div>
                <button onclick="toggleTask(${index})">${task.completed ? 'Undo' : 'Complete'}</button>
                <button onclick="deleteTask(${index})">Delete</button>
            </div>
        `;
        taskList.appendChild(li);
        if (task.completed) completed++;
    });
    updateProgress(completed, tasks.length);
}

// Add daily task
function addDailyTask() {
    const input = document.getElementById('new-task');
    const text = input.value.trim();
    if (text) {
        const tasks = loadData(STORAGE_KEYS.tasks);
        tasks.push({ text, completed: false });
        saveData(STORAGE_KEYS.tasks, tasks);
        input.value = '';
        loadDailyTasks();
    }
}

// Toggle task completion
function toggleTask(index) {
    const tasks = loadData(STORAGE_KEYS.tasks);
    tasks[index].completed = !tasks[index].completed;
    saveData(STORAGE_KEYS.tasks, tasks);
    loadDailyTasks();
}

// Delete task
function deleteTask(index) {
    const tasks = loadData(STORAGE_KEYS.tasks);
    tasks.splice(index, 1);
    saveData(STORAGE_KEYS.tasks, tasks);
    loadDailyTasks();
}

// Update progress bar
function updateProgress(completed, total) {
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    document.getElementById('progress-fill').style.width = `${percentage}%`;
    document.getElementById('progress-text').textContent = `${percentage}% Complete`;
}

// Save weekly goals
function saveWeeklyGoals() {
    const goals = document.getElementById('goals-input').value.trim();
    if (goals) {
        saveData(STORAGE_KEYS.weeklyGoals, goals);
        document.getElementById('current-goals').textContent = goals;
    }
}

// Load day tasks
function loadDayTasks() {
    const day = document.getElementById('day-select').value;
    const dayTasks = loadData(STORAGE_KEYS.dayTasks);
    const taskList = document.getElementById('day-task-list');
    taskList.innerHTML = '';
    (dayTasks[day] || []).forEach((task, index) => {
        const li = document.createElement('li');
        li.innerHTML = `
            <span>${task}</span>
            <button onclick="deleteDayTask('${day}', ${index})">Delete</button>
        `;
        taskList.appendChild(li);
    });
}

// Add day task
function addDayTask() {
    const input = document.getElementById('new-day-task');
    const text = input.value.trim();
    const day = document.getElementById('day-select').value;
    if (text) {
        const dayTasks = loadData(STORAGE_KEYS.dayTasks);
        if (!dayTasks[day]) dayTasks[day] = [];
        dayTasks[day].push(text);
        saveData(STORAGE_KEYS.dayTasks, dayTasks);
        input.value = '';
        loadDayTasks();
    }
}

// Delete day task
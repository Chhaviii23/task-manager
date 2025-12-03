document.addEventListener('DOMContentLoaded', () => {
    loadTasks();
    loadTheme();
});

const titleInput = document.getElementById('taskTitle');
const descInput = document.getElementById('taskDesc');
const pendingList = document.getElementById('pendingList');
const completedList = document.getElementById('completedList');
const themeBtn = document.getElementById('themeBtn');

let tasks = [];

// Helper to format date like: "Dec 3, 07:20 PM"
function formatDate() {
    return new Date().toLocaleString('en-US', { 
        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
    });
}

function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    
    themeBtn.innerHTML = isDark ? '<i class="fas fa-sun"></i> Light Mode' : '<i class="fas fa-moon"></i> Dark Mode';
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

function loadTheme() {
    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark-mode');
        themeBtn.innerHTML = '<i class="fas fa-sun"></i> Light Mode';
    }
}

function addTask() {
    const title = titleInput.value.trim();
    if (!title) return alert("Please add a title");

    const newTask = {
        id: Date.now(),
        title: title,
        desc: descInput.value.trim(),
        completed: false,
        time: formatDate(), // Store creation time
        completedTime: null
    };

    tasks.push(newTask);
    save();
    
    titleInput.value = "";
    descInput.value = "";
    titleInput.focus();
}

function toggleStatus(id) {
    tasks = tasks.map(t => {
        if (t.id === id) {
            t.completed = !t.completed;
            // Update time based on status
            t.completedTime = t.completed ? formatDate() : null;
        }
        return t;
    });
    save();
}

function deleteTask(id) {
    if (confirm("Delete this task?")) {
        tasks = tasks.filter(t => t.id !== id);
        save();
    }
}

function editTask(id) {
    const task = tasks.find(t => t.id === id);
    const newTitle = prompt("Update Title:", task.title);
    if (newTitle) {
        task.title = newTitle;
        const newDesc = prompt("Update Description:", task.desc);
        if (newDesc !== null) task.desc = newDesc;
        save();
    }
}

function save() {
    localStorage.setItem('tasks_v2', JSON.stringify(tasks));
    render();
}

function loadTasks() {
    const saved = localStorage.getItem('tasks_v2');
    if (saved) tasks = JSON.parse(saved);
    render();
}

function render() {
    pendingList.innerHTML = "";
    completedList.innerHTML = "";
    
    let pCount = 0;
    let cCount = 0;

    tasks.forEach(task => {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        
        // Show "Added: ..." or "Done: ..." based on state
        const timeLabel = task.completed 
            ? `<i class="fas fa-check-circle"></i> Done: ${task.completedTime}` 
            : `<i class="far fa-clock"></i> Added: ${task.time}`;

        li.innerHTML = `
            <div class="info">
                <span class="title">${task.title}</span>
                ${task.desc ? `<span class="desc">${task.desc}</span>` : ''}
                <span class="time">${timeLabel}</span>
            </div>
            <div class="actions">
                <button class="btn-check" onclick="toggleStatus(${task.id})" title="${task.completed ? 'Undo' : 'Complete'}">
                    <i class="fas ${task.completed ? 'fa-undo' : 'fa-check'}"></i>
                </button>
                <button class="btn-edit" onclick="editTask(${task.id})" title="Edit">
                    <i class="fas fa-pen"></i>
                </button>
                <button class="btn-del" onclick="deleteTask(${task.id})" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;

        if (task.completed) {
            completedList.appendChild(li);
            cCount++;
        } else {
            pendingList.prepend(li);
            pCount++;
        }
    });

    document.getElementById('pendingCount').innerText = pCount;
    document.getElementById('completedCount').innerText = cCount;
}

// Enter Key Shortcuts
titleInput.addEventListener("keypress", e => { if(e.key === "Enter") descInput.focus() });
descInput.addEventListener("keypress", e => { if(e.key === "Enter") addTask() });
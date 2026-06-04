document.addEventListener('DOMContentLoaded', () => {
    // --- 1. SINGLE PAGE ROUTING ENGINE ---
    const menuButtons = document.querySelectorAll('.menu-btn');
    const pages = document.querySelectorAll('.content-page');

    menuButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            menuButtons.forEach(b => b.classList.remove('active'));
            pages.forEach(p => p.classList.remove('active-page'));

            btn.classList.add('active');
            const targetPage = document.getElementById(btn.getAttribute('data-target'));
            targetPage.classList.add('active-page');
        });
    });

    // --- 2. PERSONALIZATION: THEME ENGINE ---
    const htmlElement = document.documentElement;
    const lightBtn = document.getElementById('light-mode-btn');
    const darkBtn = document.getElementById('dark-mode-btn');
    const themeSelect = document.getElementById('theme-select');

    lightBtn.addEventListener('click', () => {
        htmlElement.setAttribute('data-mode', 'light');
        lightBtn.classList.add('active-toggle');
        darkBtn.classList.remove('active-toggle');
    });

    darkBtn.addEventListener('click', () => {
        htmlElement.setAttribute('data-mode', 'dark');
        darkBtn.classList.add('active-toggle');
        lightBtn.classList.remove('active-toggle');
    });

    themeSelect.addEventListener('change', (e) => {
        htmlElement.setAttribute('data-theme', e.target.value);
    });

    // --- 3. NOTEPAD / CANVAS SWITCHING & MORPHING ---
    const writeModeBtn = document.getElementById('write-mode-btn');
    const paintModeBtn = document.getElementById('paint-mode-btn');
    const notepad = document.getElementById('notepad');
    const canvasContainer = document.getElementById('canvas-container');
    const canvas = document.getElementById('paintCanvas');
    const ctx = canvas.getContext('2d');

    // Handle canvas dimensions on resize
    function resizeCanvas() {
        canvas.width = canvasContainer.clientWidth;
        canvas.height = canvasContainer.clientHeight - 60; // adjust for toolbar height
    }

    writeModeBtn.addEventListener('click', () => {
        writeModeBtn.add('active-mode');
        paintModeBtn.remove('active-mode');
        notepad.classList.remove('hidden');
        canvasContainer.classList.add('hidden');
    });

    paintModeBtn.addEventListener('click', () => {
        paintModeBtn.add('active-mode');
        writeModeBtn.remove('active-mode');
        notepad.classList.add('hidden');
        canvasContainer.classList.remove('hidden');
        resizeCanvas();
    });

    // Drawing Logic
    let drawing = false;
    const brushColor = document.getElementById('brush-color');
    const brushSize = document.getElementById('brush-size');
    const clearBtn = document.getElementById('clear-canvas-btn');

    function startDrawing(e) {
        drawing = true;
        draw(e);
    }
    function stopDrawing() { drawing = false; ctx.beginPath(); }
    
    function draw(e) {
        if (!drawing) return;
        ctx.lineWidth = brushSize.value;
        ctx.lineCap = 'round';
        ctx.strokeStyle = brushColor.value;

        const rect = canvas.getBoundingClientRect();
        ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
    }

    canvas.addEventListener('mousedown', startDrawing);
    canvas.addEventListener('mouseup', stopDrawing);
    canvas.addEventListener('mousemove', draw);
    clearBtn.addEventListener('click', () => ctx.clearRect(0, 0, canvas.width, canvas.height));


    // --- 4. INTERACTIVE NOTION STYLE TO-DO ---
    let tasks = [
        { id: 1, text: "Review workspace wireframe layouts", category: "Work", date: "2026-06-05", completed: false },
        { id: 2, text: "Organize my cozy music playlist", category: "Personal", date: "2026-06-06", completed: true }
    ];

    const todoList = document.getElementById('todo-list');
    const addTodoBtn = document.getElementById('add-todo-btn');
    const todoInput = document.getElementById('todo-input');
    const todoCategory = document.getElementById('todo-category');
    const todoDate = document.getElementById('todo-date');
    const filterButtons = document.querySelectorAll('.filter-btn');
    let currentFilter = 'all';

    function renderTasks() {
        todoList.innerHTML = '';
        const filteredTasks = tasks.filter(t => currentFilter === 'all' || t.category === currentFilter);

        filteredTasks.forEach(task => {
            const li = document.createElement('li');
            li.className = 'todo-item';
            li.innerHTML = `
                <div class="todo-left">
                    <input type="checkbox" ${task.completed ? 'checked' : ''} data-id="${task.id}">
                    <span class="todo-text ${task.completed ? 'completed' : ''}">${task.text}</span>
                </div>
                <div class="todo-left">
                    <span class="todo-tag ${task.category}">${task.category}</span>
                    <span class="todo-date-badge">${task.date || 'No Date'}</span>
                    <button class="delete-task-btn" data-id="${task.id}"><i class="fa-solid fa-trash-can"></i></button>
                </div>
            `;
            todoList.appendChild(li);
        });
    }

    addTodoBtn.addEventListener('click', () => {
        if (!todoInput.value.trim()) return;
        tasks.push({
            id: Date.now(),
            text: todoInput.value,
            category: todoCategory.value,
            date: todoDate.value,
            completed: false
        });
        todoInput.value = '';
        renderTasks();
    });

    todoList.addEventListener('click', (e) => {
        const id = parseInt(e.target.getAttribute('data-id') || e.target.parentElement.getAttribute('data-id'));
        if (!id) return;

        if (e.target.type === 'checkbox') {
            const task = tasks.find(t => t.id === id);
            task.completed = e.target.checked;
            renderTasks();
        } else if (e.target.classList.contains('delete-task-btn') || e.target.parentElement.classList.contains('delete-task-btn')) {
            tasks = tasks.filter(t => t.id !== id);
            renderTasks();
        }
    });

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active-filter'));
            btn.classList.add('active-filter');
            currentFilter = btn.getAttribute('data-filter');
            renderTasks();
        });
    });

    renderTasks();


    // --- 5. TIMERS CORE ENGINE ---
    // Stopwatch Logic
    let stopwatchInterval;
    let swSeconds = 0, swMinutes = 0, swHours = 0;
    
    function updateStopwatch() {
        swSeconds++;
        if(swSeconds >= 60){ swSeconds = 0; swMinutes++; }
        if(swMinutes >= 60){ swMinutes = 0; swHours++; }
        document.getElementById('stopwatch-display').innerText = 
            `${swHours.toString().padStart(2,'0')}:${swMinutes.toString().padStart(2,'0')}:${swSeconds.toString().padStart(2,'0')}`;
    }

    document.getElementById('stopwatch-start').addEventListener('click', () => {
        clearInterval(stopwatchInterval);
        stopwatchInterval = setInterval(updateStopwatch, 1000);
    });
    document.getElementById('stopwatch-pause').addEventListener('click', () => clearInterval(stopwatchInterval));
    document.getElementById('stopwatch-reset').addEventListener('click', () => {
        clearInterval(stopwatchInterval);
        swSeconds = 0; swMinutes = 0; swHours = 0;
        document.getElementById('stopwatch-display').innerText = "00:00:00";
    });

    // Countdown Logic
    let countdownInterval;
    let cdTime = 300; // 5 min

    function updateCountdown() {
        if(cdTime <= 0) { clearInterval(countdownInterval); return; }
        cdTime--;
        let min = Math.floor(cdTime / 60);
        let sec = cdTime % 60;
        document.getElementById('countdown-display').innerText = `${min.toString().padStart(2,'0')}:${sec.toString().padStart(2,'0')}`;
    }

    document.getElementById('countdown-start').addEventListener('click', () => {
        clearInterval(countdownInterval);
        const mins = parseInt(document.getElementById('countdown-min').value) || 0;
        const secs = parseInt(document.getElementById('countdown-sec').value) || 0;
        cdTime = (mins * 60) + secs;
        countdownInterval = setInterval(updateCountdown, 1000);
    });
    document.getElementById('countdown-pause').addEventListener('click', () => clearInterval(countdownInterval));
    document.getElementById('countdown-reset').addEventListener('click', () => {
        clearInterval(countdownInterval);
        document.getElementById('countdown-display').innerText = "05:00";
    });
});
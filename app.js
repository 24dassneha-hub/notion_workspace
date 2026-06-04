document.addEventListener('DOMContentLoaded', () => {
    
    // --- NAVIGATION LOGIC & PAGE TURN ANIMATION ---
    const workspace = document.getElementById('workspace-container');
    const menuButtons = document.querySelectorAll('.sidebar .menu-btn');
    const sections = document.querySelectorAll('.content-section');

    menuButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            if(btn.classList.contains('active')) return;

            const currentSection = document.querySelector('.content-section.active');
            const target = btn.getAttribute('data-target');
            const newSection = document.getElementById(target);

            // 1. Trigger fade-out on current section
            currentSection.classList.add('fade-out');
            currentSection.classList.remove('active');

            // 2. Wait for animation
            setTimeout(() => {
                // 3. Update sidebar active state
                menuButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                // 4. Trigger fade-in on new section
                currentSection.classList.remove('fade-out'); // Reset current
                newSection.classList.add('active', 'fade-in');

                // Resize canvas if needed
                if (target === 'notepad-section') {
                    resizeCanvas();
                }

                // 5. Clean up fade-in class after animation
                setTimeout(() => {
                    newSection.classList.remove('fade-in');
                }, 400); 

            }, 250); // Matches fade-out transition duration
        });
    });

    // --- MODE SWITCHING (NOTEPAD VS PAINT) ---
    const btnWrite = document.getElementById('mode-toggle-write');
    const btnPaint = document.getElementById('mode-toggle-paint');

    btnWrite.addEventListener('click', () => {
        workspace.classList.remove('mode-paint');
        workspace.classList.add('mode-writing');
        btnWrite.classList.add('active-mode');
        btnPaint.classList.remove('active-mode');
    });

    btnPaint.addEventListener('click', () => {
        workspace.classList.remove('mode-writing');
        workspace.classList.add('mode-paint');
        btnWrite.classList.remove('active-mode');
        btnPaint.classList.add('active-mode');
        resizeCanvas();
    });


    // --- ADVANCED CANVAS PAINTING LOGIC (image_1.png tools) ---
    const canvas = document.getElementById('paint-canvas');
    const ctx = canvas.getContext('2d');
    const colorPicker = document.getElementById('canvas-color');
    const toolPicker = document.getElementById('canvas-tool'); // Pencil, Pen, Watercolor
    const sizePicker = document.getElementById('canvas-size');
    const sizeValue = document.getElementById('size-value');
    const clearBtn = document.getElementById('clear-canvas');
    const highlighterMode = document.getElementById('canvas-highlighter');
    const gridToggle = document.getElementById('canvas-grid');
    const presets = document.querySelectorAll('.color-swatch');

    let painting = false;

    // Preset color logic
    presets.forEach(p => {
        p.addEventListener('click', () => {
            colorPicker.value = p.style.backgroundColor;
        });
    });

    // Size label logic
    sizePicker.addEventListener('input', () => {
        if(sizePicker.value < 10) sizeValue.textContent = "Low";
        else if(sizePicker.value < 25) sizeValue.textContent = "Med";
        else sizeValue.textContent = "High";
    });

    // Grid toggle
    gridToggle.addEventListener('change', () => {
        canvas.classList.toggle('grid-on', gridToggle.checked);
    });
    // Initial state
    canvas.classList.toggle('grid-on', gridToggle.checked);

    function resizeCanvas() {
        const rect = canvas.parentElement.getBoundingClientRect();
        if(rect.width > 0) {
            canvas.width = rect.width;
            // The height should match the CSS:
            // canvas.height = rect.height; // Or set a fixed max height in JS
        }
    }

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas(); // initial setup

    function startPosition(e) {
        painting = true;
        draw(e);
    }

    function endPosition() {
        painting = false;
        ctx.beginPath();
    }

    // Advanced drawing function based on tool and highlighter
    function draw(e) {
        if (!painting) return;
        
        ctx.lineWidth = sizePicker.value;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        
        const tool = toolPicker.value;
        const color = colorPicker.value;
        const isHighlighter = highlighterMode.checked;

        // Apply tool specific effects
        if (tool === 'pencil') {
            ctx.strokeStyle = color;
            ctx.globalAlpha = isHighlighter ? 0.3 : 0.6;
            ctx.shadowBlur = 0;
        } else if (tool === 'pen') {
            ctx.strokeStyle = color;
            ctx.globalAlpha = isHighlighter ? 0.3 : 1;
            ctx.shadowBlur = 0;
        } else if (tool === 'watercolor') {
            ctx.strokeStyle = color;
            ctx.globalAlpha = isHighlighter ? 0.1 : 0.2; // Very faint layering
            ctx.shadowColor = color;
            ctx.shadowBlur = ctx.lineWidth / 3;
        } else if (tool === 'brush') {
            ctx.strokeStyle = color;
            ctx.globalAlpha = isHighlighter ? 0.2 : 0.8;
            ctx.shadowColor = 'rgba(0,0,0,0.1)';
            ctx.shadowBlur = ctx.lineWidth / 10;
        } else if (tool === 'marker') {
            ctx.strokeStyle = color;
            ctx.globalAlpha = isHighlighter ? 0.3 : 0.9;
            ctx.shadowBlur = 0;
        }

        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x, y);

        // Reset default alpha
        ctx.globalAlpha = 1;
    }

    canvas.addEventListener('mousedown', startPosition);
    canvas.addEventListener('mouseup', endPosition);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseleave', endPosition);
    clearBtn.addEventListener('click', () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    });


    // --- INTERACTIVE TO-DO (Work vs Personal Logic) ---
    const todoInput = document.getElementById('todo-input');
    const todoCategorySelect = document.getElementById('todo-category-select'); // NEW
    const todoDate = document.getElementById('todo-date');
    const addTodoBtn = document.getElementById('add-todo-btn');
    const todoList = document.getElementById('todo-list');
    const categoryTabs = document.querySelectorAll('.cat-tab');

    // Tab filtering logic
    categoryTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            categoryTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            const category = tab.getAttribute('data-category');
            filterTodos(category);
        });
    });

    addTodoBtn.addEventListener('click', () => {
        const text = todoInput.value.trim();
        const category = todoCategorySelect.value;
        const date = todoDate.value;

        if (!text) return;

        addTodoItem(text, category, date);
        
        // Reset inputs
        todoInput.value = '';
        todoCategorySelect.value = 'personal';
        todoDate.value = '';
    });

    function addTodoItem(text, category, date) {
        const li = document.createElement('li');
        li.className = 'todo-item';
        li.setAttribute('data-category', category); // Needed for filtering

        li.innerHTML = `
            <div class="todo-left">
                <input type="checkbox" class="todo-checkbox">
                <span>${text}</span>
            </div>
            <div class="todo-right">
                <span class="todo-tag ${category}">${category}</span>
                ${date ? `<span class="todo-date"><i class="fa-regular fa-calendar"></i> ${date}</span>` : ''}
                <button class="btn btn-danger delete-todo-btn" style="padding: 2px 6px; margin-left: 10px;"><i class="fa-solid fa-xmark"></i></button>
            </div>
        `;

        // Checkbox event
        const checkbox = li.querySelector('.todo-checkbox');
        checkbox.addEventListener('change', () => {
            li.classList.toggle('completed', checkbox.checked);
        });

        // Delete event
        const deleteBtn = li.querySelector('.delete-todo-btn');
        deleteBtn.addEventListener('click', () => li.remove());

        todoList.appendChild(li);
    }

    // Core filtering logic for tabs
    function filterTodos(category) {
        const todos = todoList.querySelectorAll('.todo-item');
        todos.forEach(todo => {
            if (category === 'all' || todo.getAttribute('data-category') === category) {
                todo.style.display = 'flex';
            } else {
                todo.style.display = 'none';
            }
        });
    }


    // --- REFINED STOPWATCH LOGIC ---
    let stopwatchInterval;
    let stopwatchElapsedTime = 0;

    const stopwatchDisplay = document.getElementById('stopwatch-display');
    const stopwatchStart = document.getElementById('stopwatch-start');
    const stopwatchPause = document.getElementById('stopwatch-pause');
    const stopwatchResetBtn = document.getElementById('stopwatch-reset');

    function formatTime(ms) {
        let totalSeconds = Math.floor(ms / 1000);
        let hours = Math.floor(totalSeconds / 3600);
        let minutes = Math.floor((totalSeconds % 3600) / 60);
        let seconds = totalSeconds % 60;

        return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }

    stopwatchStart.addEventListener('click', () => {
        clearInterval(stopwatchInterval);
        const startTime = Date.now() - stopwatchElapsedTime;
        stopwatchInterval = setInterval(() => {
            stopwatchElapsedTime = Date.now() - startTime;
            stopwatchDisplay.textContent = formatTime(stopwatchElapsedTime);
        }, 1000);
    });

    stopwatchPause.addEventListener('click', () => {
        clearInterval(stopwatchInterval);
    });

    stopwatchResetBtn.addEventListener('click', () => {
        clearInterval(stopwatchInterval);
        stopwatchElapsedTime = 0;
        stopwatchDisplay.textContent = "00:00:00";
    });


    // --- REFINED COUNTDOWN TIMER LOGIC ---
    let timerInterval;
    let timerTimeLeft = 0; // in seconds

    const countdownDisplay = document.getElementById('countdown-display');
    const timerMinInput = document.getElementById('timer-min');
    const timerSecInput = document.getElementById('timer-sec');
    const timerStart = document.getElementById('timer-start');
    const timerPause = document.getElementById('timer-pause');
    const timerReset = document.getElementById('timer-reset');

    function updateTimerDisplay(seconds) {
        let m = Math.floor(seconds / 60);
        let s = seconds % 60;
        countdownDisplay.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    // Set & Start button
    timerStart.addEventListener('click', () => {
        clearInterval(timerInterval);
        
        // Grab values and set initial timeLeft if starting from fresh or reset
        if (timerTimeLeft <= 0) {
            const minutes = parseInt(timerMinInput.value) || 0;
            const seconds = parseInt(timerSecInput.value) || 0;
            timerTimeLeft = (minutes * 60) + seconds;
        }

        if (timerTimeLeft <= 0) return;

        updateTimerDisplay(timerTimeLeft);

        timerInterval = setInterval(() => {
            timerTimeLeft--;
            updateTimerDisplay(timerTimeLeft);

            if (timerTimeLeft <= 0) {
                clearInterval(timerInterval);
                alert("Focus Session Complete!");
            }
        }, 1000);
    });

    timerPause.addEventListener('click', () => {
        clearInterval(timerInterval);
    });

    timerReset.addEventListener('click', () => {
        clearInterval(timerInterval);
        timerTimeLeft = 0;
        // Revert inputs back to the default
        const minutes = parseInt(timerMinInput.value) || 0;
        const seconds = parseInt(timerSecInput.value) || 0;
        updateTimerDisplay((minutes * 60) + seconds);
    });
});
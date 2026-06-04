document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================
    // MODULE 1: GLOBAL CORE ROUTER SYSTEM
    // ==========================================
    const menuButtons = document.querySelectorAll('.menu-btn');
    const pages = document.querySelectorAll('.content-page');

    menuButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            menuButtons.forEach(b => b.classList.remove('active'));
            pages.forEach(p => p.classList.remove('active-page'));
            btn.classList.add('active');
            
            const targetPage = document.getElementById(btn.getAttribute('data-target'));
            if(targetPage) targetPage.classList.add('active-page');
        });
    });

    // ==========================================
    // MODULE 2: REFRESHED COZY DESIGN PERSONALISATION
    // ==========================================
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

    // ==========================================
    // MODULE 3: NOTEBOOK MECHANICS & TRACKING ENGINE
    // ==========================================
    const writeModeBtn = document.getElementById('write-mode-btn');
    const paintModeBtn = document.getElementById('paint-mode-btn');
    const notepad = document.getElementById('notepad');
    const canvasContainer = document.getElementById('canvas-container');
    const notebookPaper = document.getElementById('notebook-paper');
    const paperPatternSelect = document.getElementById('paper-pattern-select');
    
    const prevPageBtn = document.getElementById('prev-page-btn');
    const nextPageBtn = document.getElementById('next-page-btn');
    const addPageBtn = document.getElementById('add-page-btn');
    const pageIndicator = document.getElementById('page-index-indicator');

    const canvas = document.getElementById('paintCanvas');
    const ctx = canvas.getContext('2d');

    let notebookPages = [{ text: "", drawingData: null }];
    let currentPageIndex = 0;

    paperPatternSelect.addEventListener('change', (e) => {
        notebookPaper.className = `notebook-paper-canvas ${e.target.value}`;
    });

    function updatePaginationUI() {
        pageIndicator.innerText = `Page ${currentPageIndex + 1} / ${notebookPages.length}`;
        notepad.value = notebookPages[currentPageIndex].text;
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (notebookPages[currentPageIndex].drawingData) {
            const img = new Image();
            img.onload = () => ctx.drawImage(img, 0, 0);
            img.src = notebookPages[currentPageIndex].drawingData;
        }
    }

    function saveCurrentPageState() {
        notebookPages[currentPageIndex].text = notepad.value;
        notebookPages[currentPageIndex].drawingData = canvas.toDataURL();
    }

    addPageBtn.addEventListener('click', () => {
        saveCurrentPageState();
        notebookPages.push({ text: "", drawingData: null });
        currentPageIndex = notebookPages.length - 1;
        updatePaginationUI();
    });

    prevPageBtn.addEventListener('click', () => {
        if (currentPageIndex > 0) {
            saveCurrentPageState();
            currentPageIndex--;
            updatePaginationUI();
        }
    });

    nextPageBtn.addEventListener('click', () => {
        if (currentPageIndex < notebookPages.length - 1) {
            saveCurrentPageState();
            currentPageIndex++;
            updatePaginationUI();
        }
    });

    writeModeBtn.addEventListener('click', () => {
        writeModeBtn.classList.add('active-mode');
        paintModeBtn.classList.remove('active-mode');
        notepad.classList.remove('hidden');
        canvasContainer.classList.add('hidden');
    });

    paintModeBtn.addEventListener('click', () => {
        paintModeBtn.classList.add('active-mode');
        writeModeBtn.classList.remove('active-mode');
        notepad.classList.add('hidden');
        canvasContainer.classList.remove('hidden');
        
        // Dynamic boundary width sizing
        canvas.width = notebookPaper.clientWidth - 75;
        canvas.height = notebookPaper.clientHeight - 60;
        updatePaginationUI();
    });

    // Drawing Tool State Controllers
    let isDrawing = false;
    let currentTool = 'pen';
    let currentShape = 'none';
    let drawColor = '#d9745b';
    let startX, startY;
    let snapshot;

    const toolButtons = document.querySelectorAll('.tool-preset');
    const shapeButtons = document.querySelectorAll('.shape-preset');
    const colorDots = document.querySelectorAll('.color-dot');
    const customColorPicker = document.getElementById('custom-brush-color');
    const brushSizeSlider = document.getElementById('brush-size');
    const clearCanvasBtn = document.getElementById('clear-canvas-btn');

    toolButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            toolButtons.forEach(b => b.classList.remove('active-tool'));
            btn.classList.add('active-tool');
            currentTool = btn.getAttribute('data-tool');
            
            // Auto disable shapes if eraser is clicked
            if (currentTool === 'eraser') {
                currentShape = 'none';
                shapeButtons.forEach(s => s.classList.remove('active-shape'));
            }
        });
    });

    shapeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            shapeButtons.forEach(s => s.classList.remove('active-shape'));
            btn.classList.add('active-shape');
            currentShape = btn.getAttribute('data-shape');
            
            // Fallback default tool configurations
            if (currentTool === 'eraser') {
                currentTool = 'pen';
                toolButtons.forEach(b => b.classList.remove('active-tool'));
                document.querySelector('[data-tool="pen"]').classList.add('active-tool');
            }
        });
    });

    colorDots.forEach(dot => {
        dot.addEventListener('click', () => {
            colorDots.forEach(d => d.classList.remove('active-color'));
            dot.classList.add('active-color');
            drawColor = dot.getAttribute('data-color');
        });
    });

    customColorPicker.addEventListener('input', (e) => { drawColor = e.target.value; });

    // FIXED: Precise coordinate offset calculations for reliable mouse tracking
    function getMouseCoordinates(e) {
        const rect = canvas.getBoundingClientRect();
        return {
            x: (e.clientX - rect.left) * (canvas.width / rect.width),
            y: (e.clientY - rect.top) * (canvas.height / rect.height)
        };
    }

    canvas.addEventListener('mousedown', (e) => {
        isDrawing = true;
        const coords = getMouseCoordinates(e);
        startX = coords.x;
        startY = coords.y;
        
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
    });

    canvas.addEventListener('mousemove', (e) => {
        if (!isDrawing) return;
        const coords = getMouseCoordinates(e);

        ctx.lineWidth = brushSizeSlider.value;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        
        // Reset composite operations globally
        ctx.globalCompositeOperation = 'source-over';

        if (currentShape === 'none') {
            if (currentTool === 'eraser') {
                // FIXED ERASER: Uses destination-out canvas composite calculations to rub out vector history lines cleanly
                ctx.globalCompositeOperation = 'destination-out';
                ctx.globalAlpha = 1.0;
            } else if (currentTool === 'pen') {
                ctx.globalAlpha = 1.0;
                ctx.strokeStyle = drawColor;
            } else if (currentTool === 'brush') {
                ctx.globalAlpha = 0.8;
                ctx.strokeStyle = drawColor;
            } else if (currentTool === 'pencil') {
                ctx.globalAlpha = 0.4;
                ctx.strokeStyle = drawColor;
            } else if (currentTool === 'highlighter') {
                ctx.globalAlpha = 0.35;
                ctx.lineWidth = brushSizeSlider.value * 2.5;
                ctx.strokeStyle = drawColor;
            }
            ctx.lineTo(coords.x, coords.y);
            ctx.stroke();
        } else {
            // Shapes vector rendering system loops
            ctx.putImageData(snapshot, 0, 0);
            ctx.globalAlpha = 1.0;
            ctx.strokeStyle = drawColor;
            
            if (currentShape === 'box') {
                ctx.strokeRect(startX, startY, coords.x - startX, coords.y - startY);
            } else if (currentShape === 'circle') {
                let radius = Math.sqrt(Math.pow(startX - coords.x, 2) + Math.pow(startY - coords.y, 2));
                ctx.beginPath();
                ctx.arc(startX, startY, radius, 0, 2 * Math.PI);
                ctx.stroke();
            } else if (currentShape === 'arrow') {
                ctx.beginPath();
                ctx.moveTo(startX, startY);
                ctx.lineTo(coords.x, coords.y);
                let angle = Math.atan2(coords.y - startY, coords.x - startX);
                ctx.lineTo(coords.x - 15 * Math.cos(angle - Math.PI / 6), coords.y - 15 * Math.sin(angle - Math.PI / 6));
                ctx.moveTo(coords.x, coords.y);
                ctx.lineTo(coords.x - 15 * Math.cos(angle + Math.PI / 6), coords.y - 15 * Math.sin(angle + Math.PI / 6));
                ctx.stroke();
            }
        }
    });

    canvas.addEventListener('mouseup', () => {
        isDrawing = false;
        saveCurrentPageState();
    });

    clearCanvasBtn.addEventListener('click', () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        saveCurrentPageState();
    });

    // ==========================================
    // MODULE 4: NOTION TASKS GRID LIFECYCLE
    // ==========================================
    let tasksGrid = [
        { id: 101, text: "Review workspace wireframe layouts", category: "Work", date: "2026-06-05", completed: false, subtasks: [{ id: 1011, text: "Check mobile sidebar responsive breakpoints", completed: false }] },
        { id: 102, text: "Organize my cozy music playlist", category: "Personal", date: "2026-06-06", completed: true, subtasks: [] }
    ];

    const todoListElement = document.getElementById('todo-list');
    const addTodoBtn = document.getElementById('add-todo-btn');
    const todoInput = document.getElementById('todo-input');
    const todoCategory = document.getElementById('todo-category');
    const todoDate = document.getElementById('todo-date');
    const filterButtons = document.querySelectorAll('.filter-btn');
    let activeFilterStr = 'all';

    function renderTasksDashboard() {
        todoListElement.innerHTML = '';
        const itemsFiltered = tasksGrid.filter(t => activeFilterStr === 'all' || t.category === activeFilterStr);

        itemsFiltered.forEach(task => {
            const nodeLi = document.createElement('li');
            nodeLi.className = 'todo-item-node';
            
            let subtasksHTML = '';
            task.subtasks.forEach(sub => {
                subtasksHTML += `
                    <div class="subtask-node-row">
                        <div class="todo-meta-left">
                            <div class="custom-checkbox-wrapper">
                                <input type="checkbox" class="subtask-toggle" data-parent-id="${task.id}" data-sub-id="${sub.id}" ${sub.completed ? 'checked' : ''}>
                                <div class="checkbox-skin"></div>
                            </div>
                            <span class="todo-text-display ${sub.completed ? 'line-through' : ''}" style="font-size:13px; font-weight:500;">${sub.text}</span>
                        </div>
                    </div>
                `;
            });

            nodeLi.innerHTML = `
                <div class="todo-main-row">
                    <div class="todo-meta-left">
                        <div class="custom-checkbox-wrapper">
                            <input type="checkbox" class="parent-toggle" data-id="${task.id}" ${task.completed ? 'checked' : ''}>
                            <div class="checkbox-skin"></div>
                        </div>
                        <span class="todo-text-display ${task.completed ? 'line-through' : ''}">${task.text}</span>
                    </div>
                    <div class="node-badge-group">
                        <span class="category-pill ${task.category}">${task.category}</span>
                        <span class="date-lbl"><i class="fa-regular fa-calendar"></i> ${task.date || 'No Date'}</span>
                        <button class="action-sub-btn" data-id="${task.id}"><i class="fa-solid fa-folder-plus"></i></button>
                        <button class="action-trash-btn" data-id="${task.id}"><i class="fa-solid fa-trash-can"></i></button>
                    </div>
                </div>
                <div class="subtasks-tree-container ${task.subtasks.length === 0 ? 'hidden' : ''}">
                    ${subtasksHTML}
                </div>
                <div class="subtask-injector-drawer hidden" id="drawer-${task.id}">
                    <input type="text" placeholder="Type subtask objective..." id="sub-input-${task.id}">
                    <button class="submit-subtask-btn" data-id="${task.id}">Add</button>
                </div>
            `;
            todoListElement.appendChild(nodeLi);
        });
    }

    addTodoBtn.addEventListener('click', () => {
        if (!todoInput.value.trim()) return;
        tasksGrid.push({
            id: Date.now(),
            text: todoInput.value,
            category: todoCategory.value,
            date: todoDate.value,
            completed: false,
            subtasks: []
        });
        todoInput.value = '';
        renderTasksDashboard();
    });

    todoListElement.addEventListener('click', (e) => {
        const target = e.target;
        if (target.classList.contains('parent-toggle')) {
            const id = parseInt(target.getAttribute('data-id'));
            const task = tasksGrid.find(t => t.id === id);
            if (task) task.completed = target.checked;
            renderTasksDashboard();
        } else if (target.classList.contains('subtask-toggle')) {
            const pId = parseInt(target.getAttribute('data-parent-id'));
            const sId = parseInt(target.getAttribute('data-sub-id'));
            const task = tasksGrid.find(t => t.id === pId);
            if (task) {
                const sub = task.subtasks.find(s => s.id === sId);
                if (sub) sub.completed = target.checked;
            }
            renderTasksDashboard();
        } else if (target.closest('.action-sub-btn')) {
            const id = parseInt(target.closest('.action-sub-btn').getAttribute('data-id'));
            document.getElementById(`drawer-${id}`).classList.toggle('hidden');
        } else if (target.classList.contains('submit-subtask-btn')) {
            const id = parseInt(target.getAttribute('data-id'));
            const inputField = document.getElementById(`sub-input-${id}`);
            if(!inputField.value.trim()) return;
            const task = tasksGrid.find(t => t.id === id);
            if (task) {
                task.subtasks.push({ id: Date.now(), text: inputField.value, completed: false });
            }
            renderTasksDashboard();
        } else if (target.closest('.action-trash-btn')) {
            const id = parseInt(target.closest('.action-trash-btn').getAttribute('data-id'));
            tasksGrid = tasksGrid.filter(t => t.id !== id);
            renderTasksDashboard();
        }
    });

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active-filter'));
            btn.classList.add('active-filter');
            activeFilterStr = btn.getAttribute('data-filter');
            renderTasksDashboard();
        });
    });

    renderTasksDashboard();

    // ==========================================
    // MODULE 5: TIMERS ENGINE LIQUID CORE
    // ==========================================
    let stopwatchInterval;
    let swMs = 0, swSec = 0, swMin = 0;

    document.getElementById('stopwatch-start').addEventListener('click', () => {
        clearInterval(stopwatchInterval);
        stopwatchInterval = setInterval(() => {
            swMs++;
            if (swMs >= 100) { swMs = 0; swSec++; }
            if (swSec >= 60) { swSec = 0; swMin++; }
            document.getElementById('stopwatch-display').innerText = 
                `${swMin.toString().padStart(2,'0')}:${swSec.toString().padStart(2,'0')}:${swMs.toString().padStart(2,'0')}`;
        }, 10);
    });

    document.getElementById('stopwatch-pause').addEventListener('click', () => clearInterval(stopwatchInterval));
    document.getElementById('stopwatch-reset').addEventListener('click', () => {
        clearInterval(stopwatchInterval);
        swMs = 0; swSec = 0; swMin = 0;
        document.getElementById('stopwatch-display').innerText = "00:00:00";
    });

    let countdownInterval;
    let cdTimeSecondsTotal = 300;

    document.getElementById('countdown-start').addEventListener('click', () => {
        clearInterval(countdownInterval);
        const inputMins = parseInt(document.getElementById('countdown-min').value) || 0;
        const inputSecs = parseInt(document.getElementById('countdown-sec').value) || 0;
        cdTimeSecondsTotal = (inputMins * 60) + inputSecs;

        countdownInterval = setInterval(() => {
            if (cdTimeSecondsTotal <= 0) {
                clearInterval(countdownInterval);
                return;
            }
            cdTimeSecondsTotal--;
            let m = Math.floor(cdTimeSecondsTotal / 60);
            let s = cdTimeSecondsTotal % 60;
            document.getElementById('countdown-display').innerText = `${m.toString().padStart(2,'0')}:${s.toString().padStart(2,'0')}`;
        }, 1000);
    });

    document.getElementById('countdown-pause').addEventListener('click', () => clearInterval(countdownInterval));
    document.getElementById('countdown-reset').addEventListener('click', () => {
        clearInterval(countdownInterval);
        document.getElementById('countdown-display').innerText = "05:00";
    });

    // ==========================================
    // MODULE 6: 3D MECHANICAL SPLIT-FLAP SCHEDULER
    // ==========================================
    function executeFlapAnimationSequence(elementId, freshValueString) {
        const slotContainerNode = document.getElementById(elementId);
        const topHalfFace = slotContainerNode.querySelector('.top-face');
        const bottomHalfFace = slotContainerNode.querySelector('.bottom-face');

        if (topHalfFace.innerText === freshValueString) return;

        slotContainerNode.classList.remove('animate-flap');
        void slotContainerNode.offsetWidth; 

        topHalfFace.innerText = freshValueString;
        slotContainerNode.classList.add('animate-flap');

        setTimeout(() => {
            bottomHalfFace.innerText = freshValueString;
        }, 300);
    }

    setInterval(() => {
        const currentMoment = new Date();
        const hrStr = currentMoment.getHours().toString().padStart(2, '0');
        const minStr = currentMoment.getMinutes().toString().padStart(2, '0');
        const secStr = currentMoment.getSeconds().toString().padStart(2, '0');

        executeFlapAnimationSequence('card-hours', hrStr);
        executeFlapAnimationSequence('card-minutes', minStr);
        executeFlapAnimationSequence('card-seconds', secStr);
    }, 1000);

});
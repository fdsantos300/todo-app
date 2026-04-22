document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('todo-form');
    const input = document.getElementById('todo-input');
    const dateInput = document.getElementById('todo-date');
    const priorityInput = document.getElementById('todo-priority');
    const todoList = document.getElementById('todo-list');
    const emptyState = document.getElementById('empty-state');
    const filterButtons = document.querySelectorAll('.filter-btn');
    const searchInput = document.getElementById('search-input');
    const clearCompletedBtn = document.getElementById('clear-completed-btn');
    const totalCount = document.getElementById('total-count');
    const activeCount = document.getElementById('active-count');
    const completedCount = document.getElementById('completed-count');
    const resultsSummary = document.getElementById('results-summary');
    let currentFilter = 'all';
    let searchTerm = '';

    function loadTodos() {
        try {
            const storedTodos = JSON.parse(localStorage.getItem('todos'));
            return Array.isArray(storedTodos) ? storedTodos : [];
        } catch (error) {
            console.warn('Unable to read todos from localStorage.', error);
            return [];
        }
    }

    let todos = loadTodos();

    function saveTodos() {
        localStorage.setItem('todos', JSON.stringify(todos));
    }

    function formatDueDate(dateValue) {
        if (!dateValue) {
            return 'No due date';
        }

        const date = new Date(`${dateValue}T00:00:00`);
        return new Intl.DateTimeFormat('en-US', {
            month: 'short',
            day: 'numeric'
        }).format(date);
    }

    function isOverdue(todo) {
        if (!todo.dueDate || todo.completed) {
            return false;
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        return new Date(`${todo.dueDate}T00:00:00`) < today;
    }

    function getFilteredTodos() {
        return todos.filter(function(todo) {
            const matchesFilter =
                currentFilter === 'all' ||
                (currentFilter === 'active' && !todo.completed) ||
                (currentFilter === 'completed' && todo.completed);

            const normalizedSearch = searchTerm.trim().toLowerCase();
            const matchesSearch =
                normalizedSearch === '' ||
                todo.text.toLowerCase().includes(normalizedSearch) ||
                todo.priority.toLowerCase().includes(normalizedSearch) ||
                (todo.dueDate && todo.dueDate.includes(normalizedSearch));

            return matchesFilter && matchesSearch;
        });
    }

    function updateSummary(filteredTodos) {
        const completedTodos = todos.filter(function(todo) {
            return todo.completed;
        }).length;
        const activeTodos = todos.length - completedTodos;

        totalCount.textContent = String(todos.length);
        activeCount.textContent = String(activeTodos);
        completedCount.textContent = String(completedTodos);
        resultsSummary.textContent = `${filteredTodos.length} task${filteredTodos.length === 1 ? '' : 's'} shown`;
        clearCompletedBtn.disabled = completedTodos === 0;
    }

    function createTaskItem(todo) {
        const li = document.createElement('li');
        const overdue = isOverdue(todo);

        li.className = `todo-item ${todo.completed ? 'completed' : ''} ${overdue ? 'overdue' : ''}`;
        li.dataset.todoId = todo.id;

        const toggleBtn = document.createElement('input');
        toggleBtn.type = 'checkbox';
        toggleBtn.className = 'toggle-btn';
        toggleBtn.checked = todo.completed;
        toggleBtn.setAttribute('aria-label', `Mark "${todo.text}" as ${todo.completed ? 'not completed' : 'completed'}`);

        const content = document.createElement('div');
        content.className = 'todo-content';

        const titleRow = document.createElement('div');
        titleRow.className = 'todo-title-row';

        const text = document.createElement('span');
        text.className = 'todo-text';
        text.textContent = todo.text;

        const badges = document.createElement('div');
        badges.className = 'todo-badges';

        const priorityBadge = document.createElement('span');
        priorityBadge.className = `badge badge-${todo.priority}`;
        priorityBadge.textContent = `${todo.priority} priority`;

        const dueDateBadge = document.createElement('span');
        dueDateBadge.className = `badge badge-date ${overdue ? 'badge-overdue' : ''}`;
        dueDateBadge.textContent = overdue ? `Overdue · ${formatDueDate(todo.dueDate)}` : formatDueDate(todo.dueDate);

        badges.append(priorityBadge, dueDateBadge);
        titleRow.append(text, badges);

        const meta = document.createElement('div');
        meta.className = 'todo-meta';
        meta.textContent = todo.completed ? 'Completed task' : 'Open task';

        content.append(titleRow, meta);

        const actions = document.createElement('div');
        actions.className = 'todo-actions';

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'ghost-btn edit-btn';
        editBtn.textContent = 'Edit';
        editBtn.setAttribute('aria-label', `Edit "${todo.text}"`);

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'ghost-btn delete-btn';
        deleteBtn.textContent = 'Delete';
        deleteBtn.setAttribute('aria-label', `Delete "${todo.text}"`);

        actions.append(editBtn, deleteBtn);
        li.append(toggleBtn, content, actions);

        if (todo.isEditing) {
            li.classList.add('editing');

            const editPanel = document.createElement('form');
            editPanel.className = 'edit-form';

            const editText = document.createElement('input');
            editText.type = 'text';
            editText.name = 'text';
            editText.value = todo.text;
            editText.required = true;

            const editDate = document.createElement('input');
            editDate.type = 'date';
            editDate.name = 'dueDate';
            editDate.value = todo.dueDate;

            const editPriority = document.createElement('select');
            editPriority.name = 'priority';
            ['high', 'medium', 'low'].forEach(function(level) {
                const option = document.createElement('option');
                option.value = level;
                option.textContent = `${level.charAt(0).toUpperCase()}${level.slice(1)} priority`;
                option.selected = level === todo.priority;
                editPriority.appendChild(option);
            });

            const saveBtn = document.createElement('button');
            saveBtn.type = 'submit';
            saveBtn.className = 'secondary-btn';
            saveBtn.textContent = 'Save';

            const cancelBtn = document.createElement('button');
            cancelBtn.type = 'button';
            cancelBtn.className = 'ghost-btn cancel-edit-btn';
            cancelBtn.textContent = 'Cancel';

            editPanel.append(editText, editDate, editPriority, saveBtn, cancelBtn);
            content.appendChild(editPanel);
        }

        return li;
    }

    function renderTodos() {
        const filteredTodos = getFilteredTodos();

        todoList.innerHTML = '';
        emptyState.hidden = filteredTodos.length > 0;
        updateSummary(filteredTodos);

        filteredTodos.forEach(function(todo) {
            todoList.appendChild(createTaskItem(todo));
        });
    }

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        const text = input.value.trim();

        if (text) {
            todos.push({
                id: crypto.randomUUID(),
                text: text,
                dueDate: dateInput.value,
                priority: priorityInput.value,
                completed: false,
                isEditing: false
            });
            saveTodos();
            renderTodos();
            input.value = '';
            dateInput.value = '';
            priorityInput.value = 'medium';
            input.focus();
        }
    });

    todoList.addEventListener('change', function(e) {
        if (!e.target.classList.contains('toggle-btn')) {
            return;
        }

        const todoItem = e.target.closest('.todo-item');
        const todo = todos.find(function(item) {
            return item.id === todoItem.dataset.todoId;
        });

        if (!todo) {
            return;
        }

        todo.completed = e.target.checked;
        saveTodos();
        renderTodos();
    });

    todoList.addEventListener('click', function(e) {
        if (!(e.target.classList.contains('delete-btn') || e.target.classList.contains('edit-btn') || e.target.classList.contains('cancel-edit-btn'))) {
            return;
        }

        const todoItem = e.target.closest('.todo-item');
        const todoId = todoItem.dataset.todoId;
        const todo = todos.find(function(item) {
            return item.id === todoId;
        });

        if (e.target.classList.contains('delete-btn')) {
            todos = todos.filter(function(item) {
                return item.id !== todoId;
            });
            saveTodos();
            renderTodos();
            return;
        }

        if (!todo) {
            return;
        }

        if (e.target.classList.contains('edit-btn')) {
            todos.forEach(function(item) {
                item.isEditing = item.id === todoId;
            });
            renderTodos();
            return;
        }

        if (e.target.classList.contains('cancel-edit-btn')) {
            todo.isEditing = false;
            saveTodos();
            renderTodos();
        }
    });

    todoList.addEventListener('submit', function(e) {
        if (!e.target.classList.contains('edit-form')) {
            return;
        }

        e.preventDefault();
        const todoItem = e.target.closest('.todo-item');
        const todo = todos.find(function(item) {
            return item.id === todoItem.dataset.todoId;
        });

        if (!todo) {
            return;
        }

        const formData = new FormData(e.target);
        const nextText = String(formData.get('text')).trim();

        if (!nextText) {
            return;
        }

        todo.text = nextText;
        todo.dueDate = String(formData.get('dueDate'));
        todo.priority = String(formData.get('priority'));
        todo.isEditing = false;
        saveTodos();
        renderTodos();
    });

    filterButtons.forEach(function(button) {
        button.addEventListener('click', function() {
            currentFilter = button.dataset.filter;
            filterButtons.forEach(function(filterButton) {
                const isActive = filterButton === button;
                filterButton.classList.toggle('active', isActive);
                filterButton.setAttribute('aria-pressed', String(isActive));
            });
            renderTodos();
        });
    });

    searchInput.addEventListener('input', function(e) {
        searchTerm = e.target.value;
        renderTodos();
    });

    clearCompletedBtn.addEventListener('click', function() {
        todos = todos.filter(function(todo) {
            return !todo.completed;
        });
        saveTodos();
        renderTodos();
    });

    todos = todos.map(function(todo) {
        return {
            id: todo.id || crypto.randomUUID(),
            text: typeof todo.text === 'string' ? todo.text : '',
            dueDate: typeof todo.dueDate === 'string' ? todo.dueDate : '',
            priority: ['high', 'medium', 'low'].includes(todo.priority) ? todo.priority : 'medium',
            isEditing: false,
            completed: Boolean(todo.completed)
        };
    }).filter(function(todo) {
        return todo.text.trim() !== '';
    });

    saveTodos();
    renderTodos();
});

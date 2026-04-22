document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('todo-form');
    const input = document.getElementById('todo-input');
    const dateInput = document.getElementById('todo-date');
    const priorityInput = document.getElementById('todo-priority');
    const todoList = document.getElementById('todo-list');
    const emptyState = document.getElementById('empty-state');
    const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
    const segmentedControl = document.querySelector('.segmented-control');
    const searchInput = document.getElementById('search-input');
    const clearCompletedBtn = document.getElementById('clear-completed-btn');
    const totalCount = document.getElementById('total-count');
    const activeCount = document.getElementById('active-count');
    const completedCount = document.getElementById('completed-count');
    const resultsSummary = document.getElementById('results-summary');
    const statusMessage = document.getElementById('status-message');
    const revealTargets = document.querySelectorAll('[data-reveal]');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let currentFilter = 'all';
    let searchTerm = '';
    let focusRestore = null;
    let pendingEditFocusId = null;

    function generateId() {
        if (window.crypto && typeof window.crypto.randomUUID === 'function') {
            return window.crypto.randomUUID();
        }

        return `todo-${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
    }

    function announceStatus(message) {
        statusMessage.textContent = '';
        window.setTimeout(function() {
            statusMessage.textContent = message;
        }, 0);
    }

    function loadTodos() {
        try {
            const storedTodos = JSON.parse(localStorage.getItem('todos'));
            return Array.isArray(storedTodos) ? storedTodos : [];
        } catch (error) {
            console.warn('Unable to read todos from localStorage.', error);
            announceStatus('Saved tasks could not be read. Starting with an empty list.');
            return [];
        }
    }

    let todos = loadTodos();

    function saveTodos() {
        localStorage.setItem('todos', JSON.stringify(todos));
    }

    function normalizeTodo(todo) {
        return {
            id: typeof todo.id === 'string' && todo.id ? todo.id : generateId(),
            text: typeof todo.text === 'string' ? todo.text : '',
            dueDate: typeof todo.dueDate === 'string' ? todo.dueDate : '',
            priority: ['high', 'medium', 'low'].includes(todo.priority) ? todo.priority : 'medium',
            isEditing: false,
            completed: Boolean(todo.completed)
        };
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
        const normalizedSearch = searchTerm.trim().toLowerCase();

        return todos.filter(function(todo) {
            const safeText = typeof todo.text === 'string' ? todo.text : '';
            const safePriority = typeof todo.priority === 'string' ? todo.priority : 'medium';
            const safeDueDate = typeof todo.dueDate === 'string' ? todo.dueDate : '';
            const matchesFilter =
                currentFilter === 'all' ||
                (currentFilter === 'active' && !todo.completed) ||
                (currentFilter === 'completed' && todo.completed);
            const matchesSearch =
                normalizedSearch === '' ||
                safeText.toLowerCase().includes(normalizedSearch) ||
                safePriority.toLowerCase().includes(normalizedSearch) ||
                safeDueDate.includes(normalizedSearch);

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
        document.body.classList.toggle('dense-mode', todos.length > 6);
        document.body.classList.toggle('empty-mode', todos.length === 0);
    }

    function createBadge(className, text) {
        const badge = document.createElement('span');
        badge.className = className;
        badge.textContent = text;
        return badge;
    }

    function createTaskItem(todo) {
        const li = document.createElement('li');
        const overdue = isOverdue(todo);
        const titleId = `todo-title-${todo.id}`;

        li.className = `todo-item ${todo.completed ? 'completed' : ''} ${overdue ? 'overdue' : ''}`;
        li.dataset.todoId = todo.id;

        const toggleWrap = document.createElement('label');
        toggleWrap.className = 'toggle-control';
        toggleWrap.setAttribute('for', `toggle-${todo.id}`);
        toggleWrap.setAttribute('aria-label', `${todo.completed ? 'Mark incomplete' : 'Mark complete'}: ${todo.text}`);

        const toggleBtn = document.createElement('input');
        toggleBtn.type = 'checkbox';
        toggleBtn.className = 'toggle-btn';
        toggleBtn.id = `toggle-${todo.id}`;
        toggleBtn.checked = todo.completed;
        toggleBtn.setAttribute('aria-labelledby', titleId);

        const toggleMark = document.createElement('span');
        toggleMark.className = 'toggle-mark';
        toggleMark.setAttribute('aria-hidden', 'true');

        toggleWrap.append(toggleBtn, toggleMark);

        const content = document.createElement('div');
        content.className = 'todo-content';

        const titleRow = document.createElement('div');
        titleRow.className = 'todo-title-row';

        const text = document.createElement('span');
        text.className = 'todo-text';
        text.id = titleId;
        text.textContent = todo.text;

        const meta = document.createElement('div');
        meta.className = 'todo-meta';
        meta.textContent = todo.completed ? 'Completed task' : overdue ? `Due ${formatDueDate(todo.dueDate)}` : todo.dueDate ? `Due ${formatDueDate(todo.dueDate)}` : 'No due date';

        titleRow.appendChild(text);

        const badges = document.createElement('div');
        badges.className = 'todo-badges';
        badges.appendChild(createBadge(`badge badge-${todo.priority}`, `${todo.priority} priority`));

        if (todo.dueDate) {
            badges.appendChild(createBadge(`badge badge-date ${overdue ? 'badge-overdue' : ''}`, overdue ? `Overdue ${formatDueDate(todo.dueDate)}` : formatDueDate(todo.dueDate)));
        }

        content.append(titleRow, meta);
        if (badges.children.length > 0) {
            content.appendChild(badges);
        }

        const actions = document.createElement('div');
        actions.className = 'todo-actions';

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'ghost-btn edit-btn';
        editBtn.textContent = 'Edit';
        editBtn.dataset.todoId = todo.id;
        editBtn.setAttribute('aria-label', `Edit ${todo.text}`);

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'ghost-btn delete-btn';
        deleteBtn.textContent = 'Delete';
        deleteBtn.setAttribute('aria-label', `Delete ${todo.text}`);

        actions.append(editBtn, deleteBtn);
        li.append(toggleWrap, content, actions);

        if (todo.isEditing) {
            li.classList.add('editing');

            const editPanel = document.createElement('form');
            editPanel.className = 'edit-form';

            const editTextLabel = document.createElement('label');
            editTextLabel.className = 'sr-only';
            editTextLabel.setAttribute('for', `edit-text-${todo.id}`);
            editTextLabel.textContent = `Edit task title for ${todo.text}`;

            const editText = document.createElement('input');
            editText.type = 'text';
            editText.name = 'text';
            editText.id = `edit-text-${todo.id}`;
            editText.value = todo.text;
            editText.required = true;
            editText.setAttribute('aria-describedby', `edit-help-${todo.id}`);

            const editDateLabel = document.createElement('label');
            editDateLabel.className = 'sr-only';
            editDateLabel.setAttribute('for', `edit-date-${todo.id}`);
            editDateLabel.textContent = `Edit due date for ${todo.text}`;

            const editDate = document.createElement('input');
            editDate.type = 'date';
            editDate.name = 'dueDate';
            editDate.id = `edit-date-${todo.id}`;
            editDate.value = todo.dueDate;
            editDate.setAttribute('aria-label', `Due date for ${todo.text}`);

            const editPriorityLabel = document.createElement('label');
            editPriorityLabel.className = 'sr-only';
            editPriorityLabel.setAttribute('for', `edit-priority-${todo.id}`);
            editPriorityLabel.textContent = `Edit priority for ${todo.text}`;

            const editPriority = document.createElement('select');
            editPriority.name = 'priority';
            editPriority.id = `edit-priority-${todo.id}`;
            editPriority.setAttribute('aria-label', `Priority for ${todo.text}`);
            ['high', 'medium', 'low'].forEach(function(level) {
                const option = document.createElement('option');
                option.value = level;
                option.textContent = `${level.charAt(0).toUpperCase()}${level.slice(1)} priority`;
                option.selected = level === todo.priority;
                editPriority.appendChild(option);
            });

            const editHelp = document.createElement('p');
            editHelp.className = 'sr-only';
            editHelp.id = `edit-help-${todo.id}`;
            editHelp.textContent = 'Press Escape to cancel editing.';

            const saveBtn = document.createElement('button');
            saveBtn.type = 'submit';
            saveBtn.className = 'secondary-btn';
            saveBtn.textContent = 'Save';

            const cancelBtn = document.createElement('button');
            cancelBtn.type = 'button';
            cancelBtn.className = 'ghost-btn cancel-edit-btn';
            cancelBtn.textContent = 'Cancel';

            editPanel.append(
                editTextLabel,
                editText,
                editDateLabel,
                editDate,
                editPriorityLabel,
                editPriority,
                editHelp,
                saveBtn,
                cancelBtn
            );

            content.appendChild(editPanel);
        }

        return li;
    }

    function restoreFocus() {
        if (!focusRestore) {
            return;
        }

        const target = document.querySelector(focusRestore);
        focusRestore = null;

        if (target) {
            target.focus();
        }
    }

    function applyPendingEditFocus() {
        if (!pendingEditFocusId) {
            return;
        }

        const editField = document.getElementById(`edit-text-${pendingEditFocusId}`);
        pendingEditFocusId = null;

        if (editField) {
            editField.focus();
            editField.select();
        }
    }

    function renderTodos() {
        const filteredTodos = getFilteredTodos();

        todoList.innerHTML = '';
        emptyState.hidden = filteredTodos.length > 0;
        updateSummary(filteredTodos);

        filteredTodos.forEach(function(todo) {
            todoList.appendChild(createTaskItem(todo));
        });

        applyPendingEditFocus();
        restoreFocus();
    }

    function setupRevealAnimations() {
        if (prefersReducedMotion.matches || !('IntersectionObserver' in window)) {
            revealTargets.forEach(function(target) {
                target.classList.add('is-visible');
            });
            return;
        }

        const observer = new IntersectionObserver(function(entries) {
            entries.forEach(function(entry) {
                if (!entry.isIntersecting) {
                    return;
                }

                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            });
        }, {
            threshold: 0.18
        });

        revealTargets.forEach(function(target) {
            observer.observe(target);
        });
    }

    function setFilter(nextFilter, options) {
        const shouldFocus = options && options.focus;
        currentFilter = nextFilter;

        filterButtons.forEach(function(button) {
            const isActive = button.dataset.filter === nextFilter;
            button.classList.toggle('active', isActive);
            button.setAttribute('aria-pressed', String(isActive));
            button.tabIndex = isActive ? 0 : -1;

            if (isActive && shouldFocus) {
                button.focus();
            }
        });

        renderTodos();
        announceStatus(`Showing ${nextFilter} tasks.`);
    }

    form.addEventListener('submit', function(event) {
        event.preventDefault();
        const text = input.value.trim();

        if (!text) {
            return;
        }

        todos.push({
            id: generateId(),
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
        announceStatus(`Task added: ${text}.`);
    });

    todoList.addEventListener('change', function(event) {
        if (!event.target.classList.contains('toggle-btn')) {
            return;
        }

        const todoItem = event.target.closest('.todo-item');
        const todo = todos.find(function(item) {
            return item.id === todoItem.dataset.todoId;
        });

        if (!todo) {
            return;
        }

        todo.completed = event.target.checked;
        saveTodos();
        renderTodos();
        announceStatus(`${todo.text} marked ${todo.completed ? 'completed' : 'active'}.`);
    });

    todoList.addEventListener('click', function(event) {
        const button = event.target.closest('button');

        if (!button) {
            return;
        }

        const todoItem = button.closest('.todo-item');
        const todoId = todoItem ? todoItem.dataset.todoId : '';
        const todo = todos.find(function(item) {
            return item.id === todoId;
        });

        if (button.classList.contains('delete-btn')) {
            if (!todo) {
                return;
            }

            todos = todos.filter(function(item) {
                return item.id !== todoId;
            });
            saveTodos();
            renderTodos();
            announceStatus(`Task deleted: ${todo.text}.`);
            return;
        }

        if (!todo) {
            return;
        }

        if (button.classList.contains('edit-btn')) {
            todos.forEach(function(item) {
                item.isEditing = item.id === todoId;
            });
            pendingEditFocusId = todoId;
            renderTodos();
            announceStatus(`Editing ${todo.text}.`);
            return;
        }

        if (button.classList.contains('cancel-edit-btn')) {
            todo.isEditing = false;
            focusRestore = `.edit-btn[data-todo-id="${todoId}"]`;
            saveTodos();
            renderTodos();
            announceStatus(`Edit cancelled for ${todo.text}.`);
        }
    });

    todoList.addEventListener('submit', function(event) {
        if (!event.target.classList.contains('edit-form')) {
            return;
        }

        event.preventDefault();
        const todoItem = event.target.closest('.todo-item');
        const todo = todos.find(function(item) {
            return item.id === todoItem.dataset.todoId;
        });

        if (!todo) {
            return;
        }

        const formData = new FormData(event.target);
        const nextText = String(formData.get('text')).trim();

        if (!nextText) {
            return;
        }

        todo.text = nextText;
        todo.dueDate = String(formData.get('dueDate'));
        todo.priority = String(formData.get('priority'));
        todo.isEditing = false;
        focusRestore = `.edit-btn[data-todo-id="${todo.id}"]`;
        saveTodos();
        renderTodos();
        announceStatus(`Task updated: ${todo.text}.`);
    });

    todoList.addEventListener('keydown', function(event) {
        const formElement = event.target.closest('.edit-form');

        if (!formElement || event.key !== 'Escape') {
            return;
        }

        event.preventDefault();
        const todoItem = formElement.closest('.todo-item');
        const todo = todos.find(function(item) {
            return item.id === todoItem.dataset.todoId;
        });

        if (!todo) {
            return;
        }

        todo.isEditing = false;
        focusRestore = `.edit-btn[data-todo-id="${todo.id}"]`;
        saveTodos();
        renderTodos();
        announceStatus(`Edit cancelled for ${todo.text}.`);
    });

    segmentedControl.addEventListener('click', function(event) {
        const button = event.target.closest('.filter-btn');

        if (!button) {
            return;
        }

        setFilter(button.dataset.filter);
    });

    segmentedControl.addEventListener('keydown', function(event) {
        if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) {
            return;
        }

        const currentIndex = filterButtons.findIndex(function(button) {
            return button.dataset.filter === currentFilter;
        });
        let nextIndex = currentIndex;

        if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
            nextIndex = (currentIndex - 1 + filterButtons.length) % filterButtons.length;
        } else if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
            nextIndex = (currentIndex + 1) % filterButtons.length;
        } else if (event.key === 'Home') {
            nextIndex = 0;
        } else if (event.key === 'End') {
            nextIndex = filterButtons.length - 1;
        }

        event.preventDefault();
        setFilter(filterButtons[nextIndex].dataset.filter, { focus: true });
    });

    searchInput.addEventListener('input', function(event) {
        searchTerm = event.target.value;
        renderTodos();
    });

    clearCompletedBtn.addEventListener('click', function() {
        const removedCount = todos.filter(function(todo) {
            return todo.completed;
        }).length;

        todos = todos.filter(function(todo) {
            return !todo.completed;
        });
        saveTodos();
        renderTodos();
        announceStatus(`${removedCount} completed task${removedCount === 1 ? '' : 's'} cleared.`);
    });

    todos = todos.map(normalizeTodo).filter(function(todo) {
        return todo.text.trim() !== '';
    });

    saveTodos();
    setupRevealAnimations();
    renderTodos();
});

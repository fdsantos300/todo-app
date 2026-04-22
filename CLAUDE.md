# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Running the app

No build step required. Open `index.html` directly in a browser, or serve it with any static file server:

```bash
npx serve .
# or
python3 -m http.server
```

## Architecture

Vanilla JS/HTML/CSS app — no frameworks, no bundler, no dependencies.

**Data flow:** All state lives in a single `todos` array in `script.js`. Every mutation (add, edit, delete, toggle, clear) calls `saveTodos()` then `renderTodos()`. The array is persisted to `localStorage` under the key `todos`.

**Rendering:** `renderTodos()` is the single re-render entry point. It calls `getFilteredTodos()` (applies `currentFilter` + `searchTerm`), clears the list, then calls `createTaskItem()` for each result. There is no virtual DOM or diffing — the list is fully rebuilt on every render.

**Edit state:** Inline editing is stored as `todo.isEditing = true` on the todo object itself (not in a separate UI state variable). `createTaskItem()` checks this flag and appends an `.edit-form` inside the list item when true. Only one item can be editing at a time — opening edit on one item sets all others to `isEditing: false`.

**Todo shape:**
```js
{ id: string, text: string, dueDate: string, priority: 'high'|'medium'|'low', completed: boolean, isEditing: boolean }
```

**Events:** All list interactions use event delegation on `#todo-list` — a single `click`, `change`, and `submit` listener dispatches by class name.

**CSS:** Design tokens in `:root` CSS variables. Three visual layers: `.hero` (stats), `.composer-card` (add form), `.board-card` (list + filters). Responsive breakpoints at 860px and 640px.

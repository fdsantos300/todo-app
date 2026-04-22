# Repository Guidelines

## Project Structure & Module Organization
This repository is a small static web app. The runtime files are:

- `index.html`: app structure and UI layout
- `script.js`: task state, localStorage persistence, filters, search, and inline editing
- `style.css`: visual system, responsive layout, and component styling

Supporting Markdown files such as `design-app-guidelines.md`, `agent-app-designer.md`, `CLAUDE.md`, and `GEMINI.md` are reference material, not application code.

## Build, Test, and Development Commands
There is no build step or package manager in this repo.

- `open index.html`
  Opens the app directly in a browser on macOS.
- `python3 -m http.server 8000`
  Runs a simple local server from the repo root.
- `git status`
  Check tracked changes before committing.

For local development, serve the project from the repository root and verify behavior in the browser after each change.

## Coding Style & Naming Conventions
Use plain HTML, CSS, and vanilla JavaScript. Follow the existing style:

- 4-space indentation
- descriptive IDs and class names such as `todo-list`, `filter-btn`, `clear-completed-btn`
- camelCase for JavaScript variables and functions
- kebab-case for CSS classes and HTML IDs when appropriate

Keep DOM updates safe: prefer `createElement()` and `textContent` over `innerHTML` for user-provided content.

## Testing Guidelines
There is no automated test suite yet. Manual verification is required for every change.

Check at minimum:

- add, edit, delete, and complete a task
- filter by `All`, `Active`, and `Completed`
- search tasks
- reload the page to confirm localStorage persistence
- verify the layout on desktop and mobile widths

If tests are added later, place them in a dedicated `tests/` directory and name files by feature, for example `tasks.test.js`.

## Commit & Pull Request Guidelines
Current history uses short, imperative commit messages, for example: `Initial commit: Todo App setup with modern design guidelines`.

- Keep commits focused and readable
- Start messages with a verb: `Add`, `Refactor`, `Fix`, `Update`
- In pull requests, include a short summary, user-visible impact, and screenshots for UI changes
- Link the relevant issue or task when one exists

# GEMINI Context: Simple Todo App

## Project Overview
A modern, accessible task management application built with vanilla HTML, CSS, and JavaScript. The app features task persistence via `localStorage`, real-time search, priority levels, and due date tracking.

### Key Features:
*   **Task Lifecycle:** Add, complete, and delete tasks.
*   **Organization:** Filter by "All", "Active", or "Completed" status.
*   **Search:** Real-time filtering based on task text, priority, or date.
*   **Visual Feedback:** Overdue tasks are highlighted, and statistics (Total, Open, Completed) are updated dynamically.
*   **Modern UI:** Glassmorphism aesthetic with a responsive, mobile-friendly design.

## Building and Running
This is a client-side only project.
*   **Run:** Open `index.html` in any modern web browser.
*   **Development:** No build step is required. Changes to `.html`, `.css`, or `.js` files are reflected upon browser refresh.
*   **Testing:** Manual verification of task persistence and accessibility features is currently the primary testing method.

## Development Conventions
*   **Accessibility First:** Use semantic HTML and maintain high contrast. Every interactive element must have an `aria-label` or associated label.
*   **Glassmorphism Style:** Follow the established UI pattern using `backdrop-filter: blur()`, semi-transparent backgrounds, and subtle borders.
*   **Vanilla JavaScript:** Maintain the application logic in `script.js` without external dependencies. Use modern ES6+ syntax.
*   **State Management:** Todos are stored as an array of objects in `localStorage`.

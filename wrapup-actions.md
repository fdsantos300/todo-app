# Session Wrap-up & Git Maintenance Protocol

To ensure your project remains clean, organized, and up-to-date, follow these mandatory steps before closing your session.

## 1. Code Validation
*   **Manual Check:** Open `index.html` and verify all new features are working as expected.
*   **Console Check:** Open Browser Developer Tools (F12) and ensure there are no JavaScript errors.
*   **Accessibility Check:** Verify contrast and focus states for any new UI elements.

## 2. Documentation Update
*   **Update `GEMINI.md`:** If you added new features or changed the architecture, update the project overview and features list.
*   **Update `agent-app-designer.md`:** If you discovered a new design pattern or preference, record it in the agent profile.
*   **Review `top-10-tips-design.md`:** Ensure any new implementation aligns with the modern design standards.

## 3. Git Maintenance (The "Stay Updated" Command)
Run these commands in order to keep your branch and repository synchronized:

### A. Stage Changes
Stage all modified and new files:
```bash
git add .
```

### B. Commit with Semantic Message
Use a clear, concise commit message that describes your session's work:
```bash
git commit -m "feat: implemented [feature] and updated documentation"
# or
git commit -m "fix: resolved [issue] in [file]"
```

### C. Check Branch Status
Ensure your branch is clean and up to date:
```bash
git status
```

### D. Optional: Push to Remote (if configured)
If you have a remote repository (e.g., GitHub), push your changes:
```bash
git push origin main
```

## 4. Final Review
*   Summarize your progress in a final message or comment.
*   Note down any "Next Steps" or "Pending Tasks" for your next session.

---
*Following this protocol ensures the project remains professional, consistent, and ready for future development.*

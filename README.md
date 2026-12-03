# TaskFlow — JavaScript To-Do List

A responsive, client-side To-Do List application built with HTML5, CSS3 and vanilla JavaScript.

## Features

- Create, read, update and delete tasks (CRUD)
- Mark tasks as active or completed
- Filter tasks by All, Active and Completed
- Persist tasks automatically with `window.localStorage`
- Event delegation for task action buttons and checkboxes
- Progress indicator and task counts
- Clear all completed tasks
- Responsive layout for mobile, tablet and desktop
- Accessible labels, keyboard focus styles and live status messages

## Run the project

1. Extract `javascript-todo-app.zip`.
2. Open the extracted `javascript-todo-app` folder in VS Code.
3. Open `index.html` in a browser, or use the VS Code Live Server extension.
4. Add a task and refresh the page to confirm that it remains saved.

No installation, framework, backend or API key is required.

## Files

- `index.html` — page structure and form
- `styles.css` — responsive styling
- `script.js` — CRUD logic, filters, event delegation and local storage

## Local storage

Tasks are stored in the browser under the key `taskflow-todos-v1`. They remain available in the same browser on the same device until browser site data is cleared.

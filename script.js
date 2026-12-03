const STORAGE_KEY = "taskflow-todos-v1";

const todoForm = document.querySelector("#todo-form");
const todoInput = document.querySelector("#todo-input");
const todoList = document.querySelector("#todo-list");
const statusMessage = document.querySelector("#status-message");
const filterButtons = document.querySelectorAll("[data-filter]");
const completedCount = document.querySelector("#completed-count");
const totalCount = document.querySelector("#total-count");
const taskCount = document.querySelector("#task-count");
const progressBar = document.querySelector("#progress-bar");
const progressFill = document.querySelector("#progress-fill");
const clearCompletedButton = document.querySelector("#clear-completed");

const editDialog = document.querySelector("#edit-dialog");
const editForm = document.querySelector("#edit-form");
const editInput = document.querySelector("#edit-input");
const closeDialogButton = document.querySelector("#close-dialog");
const cancelEditButton = document.querySelector("#cancel-edit");

let todos = loadTodos();
let currentFilter = "all";
let editingId = null;

function loadTodos() {
  try {
    const savedTodos = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(savedTodos)) return [];
    return savedTodos.filter((todo) =>
      todo && typeof todo.id === "string" &&
      typeof todo.text === "string" &&
      typeof todo.completed === "boolean"
    );
  } catch (error) {
    console.warn("Could not read saved tasks:", error);
    return [];
  }
}

function saveTodos() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  } catch (error) {
    announce("Your browser could not save the tasks. Check available storage.");
    console.error("Could not save tasks:", error);
  }
}

function announce(message) {
  statusMessage.textContent = message;
}

function createId() {
  return window.crypto && typeof window.crypto.randomUUID === "function"
    ? window.crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function addTodo(text) {
  todos.unshift({ id: createId(), text, completed: false, createdAt: Date.now() });
  saveTodos();
  renderTodos();
  announce(`Task added: ${text}`);
}

function updateTodo(id, updates) {
  todos = todos.map((todo) => todo.id === id ? { ...todo, ...updates } : todo);
  saveTodos();
  renderTodos();
}

function deleteTodo(id) {
  const task = todos.find((todo) => todo.id === id);
  todos = todos.filter((todo) => todo.id !== id);
  saveTodos();
  renderTodos();
  if (task) announce(`Task deleted: ${task.text}`);
}

function getVisibleTodos() {
  if (currentFilter === "active") return todos.filter((todo) => !todo.completed);
  if (currentFilter === "completed") return todos.filter((todo) => todo.completed);
  return todos;
}

function renderTodos() {
  const visibleTodos = getVisibleTodos();
  const completed = todos.filter((todo) => todo.completed).length;
  const total = todos.length;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  completedCount.textContent = completed;
  totalCount.textContent = total;
  taskCount.textContent = `${total} ${total === 1 ? "task" : "tasks"}`;
  progressFill.style.width = `${percent}%`;
  progressBar.setAttribute("aria-valuenow", String(percent));

  todoList.replaceChildren();

  if (visibleTodos.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-state";
    const icon = document.createElement("span");
    icon.className = "empty-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = currentFilter === "completed" ? "✓" : "✦";
    const title = document.createElement("strong");
    title.textContent = currentFilter === "active" ? "All caught up!" :
      currentFilter === "completed" ? "No completed tasks yet" : "Nothing here just yet";
    const description = document.createElement("span");
    description.textContent = currentFilter === "active"
      ? "You have completed all your tasks."
      : currentFilter === "completed"
        ? "Finished tasks will appear here."
        : "Add a task above and make your day productive.";
    empty.append(icon, title, description);
    todoList.append(empty);
    return;
  }

  visibleTodos.forEach((todo) => {
    const item = document.createElement("li");
    item.className = `todo-item${todo.completed ? " is-completed" : ""}`;
    item.dataset.id = todo.id;

    const checkbox = document.createElement("input");
    checkbox.className = "todo-check";
    checkbox.type = "checkbox";
    checkbox.checked = todo.completed;
    checkbox.dataset.action = "toggle";
    checkbox.setAttribute("aria-label", `Mark "${todo.text}" as ${todo.completed ? "active" : "completed"}`);

    const text = document.createElement("span");
    text.className = "todo-text";
    text.textContent = todo.text;

    const actions = document.createElement("div");
    actions.className = "todo-actions";

    const editButton = document.createElement("button");
    editButton.className = "icon-button";
    editButton.type = "button";
    editButton.dataset.action = "edit";
    editButton.setAttribute("aria-label", `Edit "${todo.text}"`);
    editButton.title = "Edit task";
    editButton.textContent = "✎";

    const deleteButton = document.createElement("button");
    deleteButton.className = "icon-button delete";
    deleteButton.type = "button";
    deleteButton.dataset.action = "delete";
    deleteButton.setAttribute("aria-label", `Delete "${todo.text}"`);
    deleteButton.title = "Delete task";
    deleteButton.textContent = "×";

    actions.append(editButton, deleteButton);
    item.append(checkbox, text, actions);
    todoList.append(item);
  });
}

function setFilter(filter) {
  currentFilter = filter;
  filterButtons.forEach((button) => {
    const isActive = button.dataset.filter === filter;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
  renderTodos();
}

function openEditDialog(id) {
  const todo = todos.find((item) => item.id === id);
  if (!todo) return;
  editingId = id;
  editInput.value = todo.text;
  editDialog.showModal();
  editInput.focus();
}

function closeEditDialog() {
  editDialog.close();
  editingId = null;
}

todoForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = todoInput.value.trim();
  if (!text) {
    todoInput.focus();
    return;
  }
  addTodo(text);
  todoForm.reset();
  todoInput.focus();
});

// Event delegation: one listener handles clicks on all task action buttons.
todoList.addEventListener("click", (event) => {
  const actionButton = event.target.closest("button[data-action]");
  if (!actionButton) return;
  const item = actionButton.closest(".todo-item");
  if (!item) return;

  if (actionButton.dataset.action === "edit") openEditDialog(item.dataset.id);
  if (actionButton.dataset.action === "delete") deleteTodo(item.dataset.id);
});

// Event delegation for checkbox changes.
todoList.addEventListener("change", (event) => {
  if (!event.target.matches('input[data-action="toggle"]')) return;
  const item = event.target.closest(".todo-item");
  if (!item) return;
  const todo = todos.find((entry) => entry.id === item.dataset.id);
  if (!todo) return;
  updateTodo(todo.id, { completed: event.target.checked });
  announce(event.target.checked ? "Task marked completed." : "Task marked active.");
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => setFilter(button.dataset.filter));
});

clearCompletedButton.addEventListener("click", () => {
  const completedTotal = todos.filter((todo) => todo.completed).length;
  if (completedTotal === 0) {
    announce("There are no completed tasks to clear.");
    return;
  }
  todos = todos.filter((todo) => !todo.completed);
  saveTodos();
  renderTodos();
  announce(`${completedTotal} completed ${completedTotal === 1 ? "task" : "tasks"} cleared.`);
});

editForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const newText = editInput.value.trim();
  if (!newText || !editingId) return;
  updateTodo(editingId, { text: newText });
  closeEditDialog();
  announce("Task updated.");
});

closeDialogButton.addEventListener("click", closeEditDialog);
cancelEditButton.addEventListener("click", closeEditDialog);

editDialog.addEventListener("click", (event) => {
  if (event.target === editDialog) closeEditDialog();
});

renderTodos();

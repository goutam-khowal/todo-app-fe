/* =========================================================
   1️⃣ DOM ELEMENT SELECTION
   ========================================================= */
const todoForm = document.getElementById("todo-form");
const todoInput = document.getElementById("todo-input");
const todoSubmit = document.getElementById("todo-submit");
const todoContainer = document.getElementsByClassName("container");
const todoList = document.getElementById("task-list");

/* =========================================================
   2️⃣ FORM SUBMIT HANDLER (ADD TASK)
   ========================================================= */
function handleSubmit(e) {
  e.preventDefault();
  const taskText = todoInput.value;

  // Get all existing task names
  const existingTasks = Array.from(todoList.querySelectorAll("span")).map(
    (span) => span.textContent.toLowerCase()
  );

  // Duplicate check
  if (existingTasks.includes(taskText.toLowerCase())) {
    const userConfirmed = confirm(
      `The task "${taskText}" already exists. Do you still want to add it?`
    );

    if (!userConfirmed) {
      todoForm.reset();
      return;
    }
  }

  // Create task element
  const div = document.createElement("div");
  div.className = "task-box";
  div.draggable = true;

  div.innerHTML = `
    <span>${taskText}</span>
    <input type="checkbox">
    <button>Delete</button>
  `;

  // Append task
  todoList.prepend(div);

  // Reset input state
  todoInput.value = "";
  todoSubmit.disabled = true;
}

/* =========================================================
   3️⃣ INPUT CHANGE HANDLER (ENABLE / DISABLE BUTTON)
   ========================================================= */
function handleChange(e) {
  if (todoInput.value.trim() === "") {
    todoSubmit.disabled = true;
    todoSubmit.classList.add("disabled");
  } else {
    todoSubmit.disabled = false;
    todoSubmit.classList.remove("disabled");
  }
}

/* =========================================================
   4️⃣ TASK LIST CLICK HANDLER (DELETE / COMPLETE)
   ========================================================= */
function todoListClickHandler(e) {
  const target = e.target;
  const parentTask = target.parentElement;

  // Delete task
  if (target.tagName === "BUTTON") {
    parentTask.remove();
    saveToLocalStorage();
  }

  // Toggle completed state
  if (target.type === "checkbox") {
    const textSpan = parentTask.querySelector("span");
    textSpan.classList.toggle("completed", target.checked);
    saveToLocalStorage();
  }
}

/* =========================================================
   5️⃣ EVENT LISTENERS
   ========================================================= */
todoForm.addEventListener("submit", handleSubmit);
todoInput.addEventListener("input", handleChange);
todoList.addEventListener("click", todoListClickHandler);

// Auto focus input
document.addEventListener("keydown", () => {
  todoInput.focus();
});

/* =========================================================
   6️⃣ DRAG & DROP VARIABLES
   ========================================================= */
let draggedItem = null;

/* =========================================================
   7️⃣ DRAG START
   ========================================================= */
todoList.addEventListener("dragstart", (e) => {
  if (e.target.classList.contains("task-box")) {
    draggedItem = e.target;
    setTimeout(() => e.target.classList.add("dragging"), 0);
  }
});

/* =========================================================
   8️⃣ DRAG END
   ========================================================= */
todoList.addEventListener("dragend", (e) => {
  if (e.target.classList.contains("task-box")) {
    e.target.classList.remove("dragging");
    draggedItem = null;
  }
});

/* =========================================================
   9️⃣ DRAG OVER (SORTING LOGIC)
   ========================================================= */
todoList.addEventListener("dragover", (e) => {
  e.preventDefault();

  const afterElement = getDragAfterElement(todoList, e.clientY);
  if (afterElement == null) {
    todoList.appendChild(draggedItem);
  } else {
    todoList.insertBefore(draggedItem, afterElement);
  }
});

/* =========================================================
   🔟 HELPER FUNCTION (DRAG POSITION CALCULATION)
   ========================================================= */
function getDragAfterElement(container, y) {
  const draggableElements = [
    ...container.querySelectorAll(".task-box:not(.dragging)"),
  ];

  return draggableElements.reduce(
    (closest, child) => {
      const box = child.getBoundingClientRect();
      const offset = y - box.top - box.height / 2;

      if (offset < 0 && offset > closest.offset) {
        return { offset: offset, element: child };
      } else {
        return closest;
      }
    },
    { offset: Number.NEGATIVE_INFINITY }
  ).element;
}

/* =========================================================
   1️⃣1️⃣ SAVE TASKS TO LOCAL STORAGE
   ========================================================= */
function saveToLocalStorage() {
  const tasks = [];
  const taskBoxes = todoList.querySelectorAll(".task-box");

  taskBoxes.forEach((box) => {
    tasks.push({
      text: box.querySelector("span").textContent,
      completed: box.querySelector("input").checked,
    });
  });

  localStorage.setItem("karleKaamTasks", JSON.stringify(tasks));
}

/* =========================================================
   1️⃣2️⃣ LOAD TASKS FROM LOCAL STORAGE
   ========================================================= */
function loadFromLocalStorage() {
  const savedTasks = JSON.parse(localStorage.getItem("karleKaamTasks")) || [];

  savedTasks.forEach((task) => {
    const div = document.createElement("div");
    div.className = "task-box";
    div.draggable = true;

    div.innerHTML = `
      <span class="${task.completed ? "completed" : ""}">${task.text}</span>
      <input type="checkbox" ${task.completed ? "checked" : ""}>
      <button>Delete</button>
    `;

    todoList.appendChild(div);
  });
}

/* =========================================================
   1️⃣3️⃣ INITIAL LOAD
   ========================================================= */
loadFromLocalStorage();

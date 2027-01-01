const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const list = document.getElementById("task-list");
const count = document.getElementById("count");
let tasks = JSON.parse(localStorage.getItem("tasks") || "[]");

function showTasks() {
  list.innerHTML = "";
  tasks.forEach(function (task, index) {
    const item = document.createElement("li");
    const checkbox = document.createElement("input");
    const label = document.createElement("span");
    const button = document.createElement("button");

    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", "Mark task completed");
    label.textContent = task.name;
    if (task.completed) label.className = "completed";
    button.textContent = "Delete";
    button.className = "delete";
    button.type = "button";

    checkbox.addEventListener("change", function () {
      tasks[index].completed = checkbox.checked;
      saveTasks();
    });
    button.addEventListener("click", function () {
      tasks.splice(index, 1);
      saveTasks();
    });

    item.appendChild(checkbox);
    item.appendChild(label);
    item.appendChild(button);
    list.appendChild(item);
  });
  const done = tasks.filter(function (task) {
    return task.completed;
  }).length;
  count.textContent = tasks.length + " tasks, " + done + " completed";
}

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
  showTasks();
}

form.addEventListener("submit", function (event) {
  event.preventDefault();
  const name = input.value.trim();
  if (name === "") return;
  tasks.push({ name: name, completed: false });
  input.value = "";
  saveTasks();
  input.focus();
});

showTasks();

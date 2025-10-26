const API_URL = "http://localhost:8000/todo";

const form = document.getElementById("todoForm");
const submitBtn = document.getElementById("submitBtn");

// Handle form submission (Create or Update)
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const id = document.getElementById("todoId").value;
  const title = document.getElementById("title").value.trim();
  const description = document.getElementById("description").value.trim();
  const isCompleted = document.getElementById("isCompleted").checked;

  if (!title) return alert("Title is required!");

  try {
    if (id) {
      // Update existing todo
      await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, isCompleted }),
      });
      submitBtn.textContent = "Add Todo";
    } else {
      // Create new todo
      await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description, isCompleted }),
      });
    }

    form.reset();
    document.getElementById("todoId").value = "";
    loadTodos();
  } catch (err) {
    console.error("Error saving todo:", err);
  }
});

// Load todos and render table
async function loadTodos() {
  try {
    const res = await fetch(API_URL);
    const todos = await res.json();
    const tbody = document.getElementById("todoTableBody");
    tbody.innerHTML = "";

    todos.forEach((todo) => {
      const row = document.createElement("tr");
      row.classList.add("hover:bg-gray-700");

      row.innerHTML = `
              <td class="px-4 py-2">${todo.id}</td>
              <td class="px-4 py-2">${todo.title}</td>
              <td class="px-4 py-2">${todo.description || "-"}</td>
              <td class="px-4 py-2">
                <input type="checkbox" data-id="${
                  todo.id
                }" class="toggleCompleted h-5 w-5 text-blue-600 rounded" ${
        todo.isCompleted ? "checked" : ""
      }/>
              </td>
              <td class="px-4 py-2">${new Date(
                todo.createdAt
              ).toLocaleString()}</td>
              <td class="px-4 py-2">${new Date(
                todo.updatedAt
              ).toLocaleString()}</td>
              <td class="px-4 py-2 flex space-x-3">
                <button data-id="${todo.id}" class="editBtn text-yellow-400 hover:text-yellow-600">
                    <i class="fas fa-edit"></i>
                </button>
                <button data-id="${todo.id}" class="deleteBtn text-red-500 hover:text-red-700">
                  <i class="fas fa-trash"></i>
                </button>
              </td>

            `;
      tbody.appendChild(row);
    });

    attachTableEvents();
  } catch (err) {
    console.error("Error loading todos:", err);
  }
}

// Attach events to Edit/Delete/ToggleCompleted buttons
function attachTableEvents() {
  document.querySelectorAll(".editBtn").forEach((btn) =>
    btn.addEventListener("click", async () => {
      const id = btn.dataset.id;
      const res = await fetch(`${API_URL}/${id}`);
      const todo = await res.json();

      document.getElementById("todoId").value = todo.id;
      document.getElementById("title").value = todo.title;
      document.getElementById("description").value = todo.description || "";
      document.getElementById("isCompleted").checked = todo.isCompleted;

      submitBtn.textContent = "Update Todo";
      window.scrollTo({ top: 0, behavior: "smooth" });
    })
  );

  document.querySelectorAll(".deleteBtn").forEach((btn) =>
    btn.addEventListener("click", async () => {
      const id = btn.dataset.id;
      if (!confirm("Are you sure you want to delete this todo?")) return;
      await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      loadTodos();
    })
  );

  document.querySelectorAll(".toggleCompleted").forEach((checkbox) =>
    checkbox.addEventListener("change", async () => {
      const id = checkbox.dataset.id;
      await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isCompleted: checkbox.checked }),
      });
      loadTodos();
    })
  );
}

// Initial load
loadTodos();

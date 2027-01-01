const STORAGE_KEY = "taskManagementAppData";
const VALID_PRIORITIES = ["high", "medium", "low"];

let allProjects = [];
let activeProject = null;
let ticketId = 1;
let nextProjectId = 1;
let editingTicketId = null;
let searchQuery = "";
let priorityFilterValue = "all";

// DOM references
let projectList = document.querySelector(".projects");
let projectNameInput = document.querySelector(".project-name");
let projectError = document.querySelector(".project-error");
let createProjectBtn = document.querySelector(".create-project");

let activeProjectName = document.querySelector(".active-project-name");
let ticketCount = document.querySelector(".ticket-count");
let completionSummary = document.querySelector(".completion-summary");
let renameProjectBtn = document.querySelector(".rename-project-btn");
let deleteProjectBtn = document.querySelector(".delete-project-btn");
let searchInput = document.querySelector(".search-tickets");
let priorityFilter = document.querySelector(".priority-filter");

let ticketList = document.querySelector(".tickets");
let emptyState = document.querySelector(".empty-state");

let createTicketModalFlag = false;
let createTicketModal = document.querySelector(".create-ticket-modal");
let modalHeading = document.querySelector("#modal-heading");
let closeModalBtn = document.querySelector(".close-modal-btn");
let openModalBtn = document.querySelector(".open-modal-btn");
let ticketInfo = document.querySelector(".ticket-input-form");
let titleInput = ticketInfo.querySelector("[name='title']");
let descriptionInput = ticketInfo.querySelector("[name='description']");
let createTicketBtn = document.querySelector(".create-ticket");

let ticketFormError = document.querySelector(".ticket-form-error");
let titleError = document.querySelector(".title-error");
let descriptionError = document.querySelector(".description-error");
let priorityError = document.querySelector(".priority-error");

let renameModalFlag = false;
let renameProjectModal = document.querySelector(".rename-project-modal");
let renameProjectForm = document.querySelector(".rename-project-form");
let renameProjectInput = document.querySelector(".rename-project-input");
let renameProjectError = document.querySelector(".rename-project-error");
let closeRenameModalBtn = document.querySelector(".close-rename-modal-btn");
let cancelRenameBtn = document.querySelector(".cancel-rename-btn");

// --- Error Display Helpers ---
function showError(errorEl, message, inputEl) {
    errorEl.innerText = message;
    errorEl.hidden = false;
    if (inputEl) {
        inputEl.classList.add("input-invalid");
    }
}

function clearError(errorEl, inputEl) {
    errorEl.innerText = "";
    errorEl.hidden = true;
    if (inputEl) {
        inputEl.classList.remove("input-invalid");
    }
}

function clearTicketErrors() {
    clearError(ticketFormError);
    clearError(titleError, titleInput);
    clearError(descriptionError, descriptionInput);
    clearError(priorityError);
}

// --- Local Storage Persistence (Task 10) ---
function saveToLocalStorage() {
    try {
        const data = {
            projects: allProjects,
            nextTicketId: ticketId,
            nextProjectId
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
        // Ignore storage errors gracefully
    }
}

function loadFromLocalStorage() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;

        const parsed = JSON.parse(raw);
        if (!parsed || !Array.isArray(parsed.projects)) return;

        let maxTicketId = 0;
        let maxProjectId = 0;

        allProjects = parsed.projects
            .filter((project) => project && typeof project.name === "string")
            .map((project, index) => {
                const rawTickets = Array.isArray(project.tickets)
                    ? project.tickets
                    : Array.isArray(project.tickites)
                        ? project.tickites
                        : [];

                const normalizedTickets = rawTickets
                    .filter((t) => t && typeof t === "object")
                    .map((t) => {
                        const numericId = Number(t.id);
                        const safeId = Number.isInteger(numericId) && numericId > 0
                            ? numericId
                            : ++maxTicketId;
                        if (safeId > maxTicketId) maxTicketId = safeId;

                        const rawPriority = String(t.priority || "medium").toLowerCase();
                        const priority = VALID_PRIORITIES.includes(rawPriority) ? rawPriority : "medium";
                        const status = t.status === "completed" ? "completed" : "pending";

                        return {
                            id: safeId,
                            title: String(t.title || ""),
                            description: String(t.description || ""),
                            priority,
                            status
                        };
                    });

                const numericProjectId = Number(project.id);
                const safeProjectId = Number.isInteger(numericProjectId) && numericProjectId > 0
                    ? numericProjectId
                    : index + 1;
                if (safeProjectId > maxProjectId) maxProjectId = safeProjectId;

                return {
                    id: safeProjectId,
                    name: project.name.trim(),
                    tickets: normalizedTickets
                };
            });

        const storedNextTicketId = Number(parsed.nextTicketId);
        ticketId = Number.isInteger(storedNextTicketId) && storedNextTicketId > maxTicketId
            ? storedNextTicketId
            : maxTicketId + 1;

        const storedNextProjectId = Number(parsed.nextProjectId);
        nextProjectId = Number.isInteger(storedNextProjectId) && storedNextProjectId > maxProjectId
            ? storedNextProjectId
            : maxProjectId + 1;
    } catch {
        allProjects = [];
        ticketId = 1;
        nextProjectId = 1;
    }
}

// --- Validation Helpers (Tasks 1 & 2) ---
function validateProjectName(rawName, excludeProject = null) {
    const trimmed = rawName.trim();

    if (trimmed === "") {
        return { valid: false, message: "Project name cannot be empty." };
    }

    if (trimmed.length < 3 || trimmed.length > 30) {
        return { valid: false, message: "Project name must be between 3 and 30 characters." };
    }

    const isDuplicate = allProjects.some((project) => {
        if (excludeProject && project.id === excludeProject.id) return false;
        return project.name.toLowerCase() === trimmed.toLowerCase();
    });

    if (isDuplicate) {
        return { valid: false, message: "A project with this name already exists." };
    }

    return { valid: true, value: trimmed };
}

function validateTicketInput(rawData) {
    const errors = {};
    const title = String(rawData.title ?? "").trim();
    const description = String(rawData.description ?? "").trim();
    const priority = String(rawData.priority ?? "").trim().toLowerCase();

    if (activeProject === null) {
        errors.form = "Please select a project before saving a ticket.";
    }

    if (title === "") {
        errors.title = "Title cannot be empty.";
    } else if (title.length < 3 || title.length > 60) {
        errors.title = "Title must be between 3 and 60 characters.";
    }

    if (description === "") {
        errors.description = "Description cannot be empty.";
    } else if (description.length < 5 || description.length > 300) {
        errors.description = "Description must be between 5 and 300 characters.";
    }

    if (!VALID_PRIORITIES.includes(priority)) {
        errors.priority = "Priority must be High, Medium, or Low.";
    }

    const valid = Object.keys(errors).length === 0;
    return {
        valid,
        errors,
        value: { title, description, priority }
    };
}

// --- Project Creation & Rendering ---
function createProject(name) {
    let newProject = {
        id: nextProjectId++,
        name,
        tickets: []
    };

    allProjects.push(newProject);
    saveToLocalStorage();
    return newProject;
}

function createProjectNode(project) {
    let projectNode = document.createElement("li");
    projectNode.dataset.projectId = String(project.id);

    let projectButton = document.createElement("button");
    projectButton.type = "button";
    projectButton.innerText = project.name;
    const isActive = activeProject && activeProject.id === project.id;
    projectButton.setAttribute("aria-pressed", String(Boolean(isActive)));
    if (isActive) {
        projectNode.classList.add("active-project");
    }

    projectNode.appendChild(projectButton);
    projectButton.addEventListener("click", () => {
        selectProject(project, projectNode);
    });

    return projectNode;
}

function renderProjects() {
    projectList.innerHTML = "";
    allProjects.forEach((project) => {
        let projectNode = createProjectNode(project);
        projectList.appendChild(projectNode);
    });
}

function handleCreateProject() {
    const result = validateProjectName(projectNameInput.value);
    if (!result.valid) {
        showError(projectError, result.message, projectNameInput);
        return;
    }

    clearError(projectError, projectNameInput);
    createProject(result.value);
    renderProjects();
    projectNameInput.value = "";
}

createProjectBtn.addEventListener("click", handleCreateProject);

projectNameInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        e.preventDefault();
        handleCreateProject();
    }
});

projectNameInput.addEventListener("input", () => {
    if (!projectError.hidden) {
        clearError(projectError, projectNameInput);
    }
});

// --- Workspace State Controls ---
function resetWorkspaceToInitialState() {
    activeProject = null;
    searchQuery = "";
    priorityFilterValue = "all";

    activeProjectName.innerText = "Select a project";
    ticketCount.innerText = "No active project";
    completionSummary.innerText = "";
    completionSummary.hidden = true;

    searchInput.value = "";
    searchInput.disabled = true;
    priorityFilter.value = "all";
    priorityFilter.disabled = true;

    openModalBtn.disabled = true;
    renameProjectBtn.disabled = true;
    deleteProjectBtn.disabled = true;

    ticketList.innerHTML = "";
    emptyState.innerText = "Create or select a project to view its tickets.";
    emptyState.hidden = false;
}

function selectProject(project, projectNode) {
    activeProject = project;
    activeProjectName.innerText = activeProject.name;

    // Reset search and filter when switching projects (Tasks 5 & 6)
    searchQuery = "";
    priorityFilterValue = "all";
    searchInput.value = "";
    searchInput.disabled = false;
    priorityFilter.value = "all";
    priorityFilter.disabled = false;

    openModalBtn.disabled = false;
    renameProjectBtn.disabled = false;
    deleteProjectBtn.disabled = false;

    let allProjectNodes = document.querySelectorAll(".projects li");
    allProjectNodes.forEach((node) => {
        node.classList.remove("active-project");
        node.querySelector("button").setAttribute("aria-pressed", "false");
    });

    if (projectNode) {
        projectNode.classList.add("active-project");
        projectNode.querySelector("button").setAttribute("aria-pressed", "true");
    }

    renderTickets();
}

// --- Search & Priority Filter (Tasks 5 & 6) ---
searchInput.addEventListener("input", () => {
    searchQuery = searchInput.value;
    renderTickets();
});

priorityFilter.addEventListener("change", () => {
    priorityFilterValue = priorityFilter.value;
    renderTickets();
});

// --- Rename Project Modal (Task 8) ---
function openRenameModal() {
    if (activeProject === null) return;
    renameProjectInput.value = activeProject.name;
    clearError(renameProjectError, renameProjectInput);
    renameProjectModal.classList.remove("close-modal");
    renameModalFlag = true;
    renameProjectInput.focus();
    renameProjectInput.select();
}

function closeRenameModal() {
    renameProjectModal.classList.add("close-modal");
    renameModalFlag = false;
    clearError(renameProjectError, renameProjectInput);
    renameProjectForm.reset();
    if (!renameProjectBtn.disabled) {
        renameProjectBtn.focus();
    }
}

renameProjectBtn.addEventListener("click", openRenameModal);
closeRenameModalBtn.addEventListener("click", closeRenameModal);
cancelRenameBtn.addEventListener("click", closeRenameModal);

renameProjectInput.addEventListener("input", () => {
    if (!renameProjectError.hidden) {
        clearError(renameProjectError, renameProjectInput);
    }
});

renameProjectForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (activeProject === null) return;

    const result = validateProjectName(renameProjectInput.value, activeProject);
    if (!result.valid) {
        showError(renameProjectError, result.message, renameProjectInput);
        return;
    }

    activeProject.name = result.value;
    activeProjectName.innerText = activeProject.name;
    saveToLocalStorage();
    renderProjects();
    closeRenameModal();
});

// --- Delete Project (Task 9) ---
deleteProjectBtn.addEventListener("click", () => {
    if (activeProject === null) return;

    const ticketTotal = activeProject.tickets.length;
    const message =
        `Are you sure you want to delete "${activeProject.name}"?\n` +
        `All ${ticketTotal} ticket(s) inside this project will also be permanently deleted.`;

    if (!window.confirm(message)) return;

    allProjects = allProjects.filter((project) => project.id !== activeProject.id);
    saveToLocalStorage();
    renderProjects();
    resetWorkspaceToInitialState();
});

// --- Create / Edit Ticket Modal (Tasks 2 & 3) ---
function resetModalToCreateMode() {
    editingTicketId = null;
    modalHeading.innerText = "Create ticket";
    createTicketBtn.innerText = "Create ticket";
    ticketInfo.reset();
    const mediumRadio = ticketInfo.querySelector("input[name='priority'][value='medium']");
    if (mediumRadio) mediumRadio.checked = true;
    clearTicketErrors();
}

function openModal(ticketToEdit = null) {
    if (activeProject === null) return;
    clearTicketErrors();

    if (ticketToEdit) {
        editingTicketId = ticketToEdit.id;
        modalHeading.innerText = "Edit ticket";
        createTicketBtn.innerText = "Save changes";
        titleInput.value = ticketToEdit.title;
        descriptionInput.value = ticketToEdit.description;

        const radio = ticketInfo.querySelector(`input[name='priority'][value='${ticketToEdit.priority}']`);
        if (radio) radio.checked = true;
    } else {
        resetModalToCreateMode();
    }

    createTicketModal.classList.remove("close-modal");
    createTicketModalFlag = true;
    titleInput.focus();
}

function closeModal() {
    createTicketModal.classList.add("close-modal");
    createTicketModalFlag = false;
    resetModalToCreateMode();
    if (!openModalBtn.disabled) {
        openModalBtn.focus();
    }
}

openModalBtn.addEventListener("click", () => {
    openModal();
});

closeModalBtn.addEventListener("click", () => {
    closeModal();
});

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        if (createTicketModalFlag) {
            closeModal();
        } else if (renameModalFlag) {
            closeRenameModal();
        }
    }
});

titleInput.addEventListener("input", () => {
    if (!titleError.hidden) clearError(titleError, titleInput);
});

descriptionInput.addEventListener("input", () => {
    if (!descriptionError.hidden) clearError(descriptionError, descriptionInput);
});

ticketInfo.querySelectorAll("input[name='priority']").forEach((radio) => {
    radio.addEventListener("change", () => {
        if (!priorityError.hidden) clearError(priorityError);
    });
});

// --- Ticket CRUD (Tasks 2, 3, 4, 7) ---
function createTicket(ticketData) {
    if (activeProject === null) return;

    let newTicket = {
        id: ticketId,
        title: ticketData.title,
        description: ticketData.description,
        priority: ticketData.priority,
        status: "pending"
    };

    ticketId++;
    activeProject.tickets.push(newTicket);
    saveToLocalStorage();
}

ticketInfo.addEventListener("submit", (e) => {
    e.preventDefault();
    clearTicketErrors();

    const formData = new FormData(ticketInfo);
    const ticketData = Object.fromEntries(formData);
    const validation = validateTicketInput(ticketData);

    if (!validation.valid) {
        if (validation.errors.form) showError(ticketFormError, validation.errors.form);
        if (validation.errors.title) showError(titleError, validation.errors.title, titleInput);
        if (validation.errors.description) showError(descriptionError, validation.errors.description, descriptionInput);
        if (validation.errors.priority) showError(priorityError, validation.errors.priority);
        return;
    }

    if (editingTicketId !== null) {
        const ticketToUpdate = activeProject.tickets.find((t) => t.id === editingTicketId);
        if (ticketToUpdate) {
            ticketToUpdate.title = validation.value.title;
            ticketToUpdate.description = validation.value.description;
            ticketToUpdate.priority = validation.value.priority;
            saveToLocalStorage();
        }
    } else {
        createTicket(validation.value);
    }

    renderTickets();
    closeModal();
});

function createTicketNode(ticket) {
    const isCompleted = ticket.status === "completed";
    let ticketNode = document.createElement("div");
    ticketNode.classList.add("ticket-card", "priority-" + ticket.priority);
    if (isCompleted) {
        ticketNode.classList.add("is-completed");
    }

    // Only static HTML here. Add user input using innerText.
    ticketNode.innerHTML = `
        <div class="ticket-header">
            <span class="ticket-id"></span>
            <div class="ticket-badges">
                <span class="ticket-status"></span>
                <span class="ticket-priority"></span>
            </div>
        </div>
        <h3 class="ticket-title"></h3>
        <p class="ticket-description"></p>
        <div class="ticket-actions">
            <label class="ticket-complete-toggle">
                <input class="complete-ticket-checkbox" type="checkbox" />
                <span>Completed</span>
            </label>
            <div class="ticket-action-buttons">
                <button class="edit-ticket-btn secondary-btn" type="button">Edit</button>
                <button class="delete-ticket-btn" type="button">Delete</button>
            </div>
        </div>
    `;

    ticketNode.querySelector(".ticket-id").innerText = "Ticket #" + ticket.id;
    ticketNode.querySelector(".ticket-title").innerText = ticket.title;
    ticketNode.querySelector(".ticket-description").innerText = ticket.description;
    ticketNode.querySelector(".ticket-priority").innerText = ticket.priority;
    ticketNode.querySelector(".ticket-status").innerText = isCompleted ? "Completed" : "Pending";

    const checkbox = ticketNode.querySelector(".complete-ticket-checkbox");
    checkbox.checked = isCompleted;
    checkbox.addEventListener("change", () => {
        toggleTicketCompletion(ticket.id);
    });

    let editTicketBtn = ticketNode.querySelector(".edit-ticket-btn");
    let deleteTicketBtn = ticketNode.querySelector(".delete-ticket-btn");

    editTicketBtn.addEventListener("click", () => {
        editTicket(ticket.id);
    });

    deleteTicketBtn.addEventListener("click", () => {
        deleteTicket(ticket.id);
    });

    return ticketNode;
}

function getFilteredTickets() {
    if (activeProject === null) return [];

    const normalizedQuery = searchQuery.trim().toLowerCase();

    return activeProject.tickets.filter((ticket) => {
        const matchesPriority = priorityFilterValue === "all" || ticket.priority === priorityFilterValue;
        const matchesSearch =
            normalizedQuery === "" ||
            ticket.title.toLowerCase().includes(normalizedQuery) ||
            ticket.description.toLowerCase().includes(normalizedQuery);
        return matchesPriority && matchesSearch;
    });
}

function renderTickets() {
    ticketList.innerHTML = "";
    if (activeProject === null) {
        resetWorkspaceToInitialState();
        return;
    }

    const totalTickets = activeProject.tickets.length;
    const visibleTickets = getFilteredTickets();
    const completedCount = activeProject.tickets.filter((t) => t.status === "completed").length;

    const hasSearch = searchQuery.trim() !== "";
    const hasFilter = priorityFilterValue !== "all";

    ticketCount.innerText = `Showing ${visibleTickets.length} of ${totalTickets} ${totalTickets === 1 ? "ticket" : "tickets"}`;
    completionSummary.innerText = `${completedCount} of ${totalTickets} ${totalTickets === 1 ? "ticket" : "tickets"} completed`;
    completionSummary.hidden = false;

    if (totalTickets === 0) {
        emptyState.innerText = "No tickets in this project. Create your first ticket!";
        emptyState.hidden = false;
    } else if (visibleTickets.length === 0) {
        if (hasSearch) {
            emptyState.innerText = "No matching tickets found";
        } else if (hasFilter) {
            emptyState.innerText = "No tickets match the selected priority filter.";
        } else {
            emptyState.innerText = "No matching tickets found";
        }
        emptyState.hidden = false;
    } else {
        emptyState.hidden = true;
    }

    visibleTickets.forEach((ticket) => {
        let ticketNode = createTicketNode(ticket);
        ticketList.appendChild(ticketNode);
    });
}

function editTicket(id) {
    if (activeProject === null) return;
    const ticket = activeProject.tickets.find((t) => t.id === id);
    if (!ticket) return;
    openModal(ticket);
}

function deleteTicket(id) {
    if (activeProject === null) return;
    const ticket = activeProject.tickets.find((t) => t.id === id);
    if (!ticket) return;

    const confirmed = window.confirm(`Are you sure you want to delete Ticket #${ticket.id} ("${ticket.title}")?`);
    if (!confirmed) return;

    activeProject.tickets = activeProject.tickets.filter((t) => t.id !== id);
    saveToLocalStorage();
    renderTickets();
}

function toggleTicketCompletion(id) {
    if (activeProject === null) return;
    const ticket = activeProject.tickets.find((t) => t.id === id);
    if (!ticket) return;

    ticket.status = ticket.status === "completed" ? "pending" : "completed";
    saveToLocalStorage();
    renderTickets();
}

// --- Initialize App ---
loadFromLocalStorage();
renderProjects();
resetWorkspaceToInitialState();

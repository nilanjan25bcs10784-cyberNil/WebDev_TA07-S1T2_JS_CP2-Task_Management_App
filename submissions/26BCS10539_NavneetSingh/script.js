"use strict";

const STORAGE_KEY = "class19TaskManagementApp_v1";
const VALID_PRIORITIES = ["high", "medium", "low"];

let allProjects = [];
let activeProject = null;
let ticketId = 1;
let createTicketModalFlag = false;
let editingTicketId = null;

// DOM elements
const projectList = document.querySelector(".projects");
const projectNameInput = document.querySelector(".project-name");
const createProjectBtn = document.querySelector(".create-project");
const projectError = document.querySelector(".project-error");
const activeProjectName = document.querySelector(".active-project-name");
const ticketList = document.querySelector(".tickets");
const ticketCount = document.querySelector(".ticket-count");
const completionSummary = document.querySelector(".completion-summary");
const emptyState = document.querySelector(".empty-state");
const openModalBtn = document.querySelector(".open-modal-btn");
const renameProjectBtn = document.querySelector(".rename-project-btn");
const deleteProjectBtn = document.querySelector(".delete-project-btn");
const ticketSearchInput = document.querySelector(".ticket-search");
const priorityFilter = document.querySelector(".priority-filter");

const createTicketModal = document.querySelector(".create-ticket-modal");
const closeModalBtn = document.querySelector(".close-modal-btn");
const ticketInfo = document.querySelector(".ticket-input-form");
const modalHeading = document.querySelector("#modal-heading");
const submitTicketBtn = ticketInfo.querySelector(".create-ticket");
const titleInput = ticketInfo.querySelector("[name='title']");
const descriptionInput = ticketInfo.querySelector("[name='description']");
const titleError = document.querySelector("#title-error");
const descriptionError = document.querySelector("#description-error");
const priorityError = document.querySelector("#priority-error");

// Small helpers
function createProjectId() {
    return `project-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function getPriorityValue() {
    return ticketInfo.querySelector("input[name='priority']:checked")?.value || "";
}

function setFieldError(element, message, input = null) {
    element.textContent = message;
    if (input) input.setAttribute("aria-invalid", message ? "true" : "false");
}

function clearTicketErrors() {
    setFieldError(titleError, "", titleInput);
    setFieldError(descriptionError, "", descriptionInput);
    setFieldError(priorityError, "");
}

function clearProjectError() {
    projectError.textContent = "";
    projectNameInput.removeAttribute("aria-invalid");
}

function persistData() {
    try {
        const data = {
            projects: allProjects,
            nextTicketId: ticketId,
            activeProjectId: activeProject ? activeProject.id : null
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
        console.error("Unable to save task manager data to LocalStorage:", error);
    }
}

function restoreData() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (!saved) return;

        const parsed = JSON.parse(saved);
        if (!parsed || !Array.isArray(parsed.projects)) return;

        let highestTicketId = 0;
        allProjects = parsed.projects.map((project) => {
            const storedTickets = Array.isArray(project.tickets)
                ? project.tickets
                : (Array.isArray(project.tickites) ? project.tickites : []);

            const normalizedTickets = storedTickets.map((ticket) => {
                let restoredId = ticket.id;
                const numericId = Number(restoredId);
                if (restoredId === undefined || restoredId === null || restoredId === "") {
                    highestTicketId += 1;
                    restoredId = highestTicketId;
                } else if (Number.isFinite(numericId)) {
                    highestTicketId = Math.max(highestTicketId, numericId);
                }

                return {
                    id: restoredId,
                    title: String(ticket.title ?? ""),
                    description: String(ticket.description ?? ""),
                    priority: VALID_PRIORITIES.includes(String(ticket.priority).toLowerCase())
                        ? String(ticket.priority).toLowerCase()
                        : "medium",
                    status: ticket.status === "completed" ? "completed" : "pending"
                };
            });

            return {
                id: project.id || createProjectId(),
                name: String(project.name ?? "Untitled project"),
                tickets: normalizedTickets
            };
        });

        const savedNextId = Number(parsed.nextTicketId) || 1;
        ticketId = Math.max(1, savedNextId, highestTicketId + 1);
        activeProject = allProjects.find((project) => project.id === parsed.activeProjectId) || null;
    } catch (error) {
        console.error("Saved task manager data could not be restored:", error);
        allProjects = [];
        activeProject = null;
        ticketId = 1;
    }
}

// Project-name validation is shared by create and rename.
function validateInput(input, projectBeingRenamed = null) {
    const name = String(input ?? "").trim();

    if (!name) return { valid: false, message: "Project name cannot be empty." };
    if (name.length < 3 || name.length > 30) {
        return { valid: false, message: "Project name must contain 3–30 characters." };
    }

    const duplicate = allProjects.some((project) => {
        if (project === projectBeingRenamed) return false;
        return project.name.trim().toLowerCase() === name.toLowerCase();
    });

    if (duplicate) return { valid: false, message: "A project with this name already exists." };
    return { valid: true, name };
}

function createProject(name) {
    const newProject = {
        id: createProjectId(),
        name,
        tickets: []
    };
    allProjects.push(newProject);
    persistData();
    return newProject;
}

function createProjectNode(project) {
    const projectNode = document.createElement("li");
    const projectButton = document.createElement("button");
    projectButton.type = "button";
    projectButton.textContent = project.name;
    projectButton.setAttribute("aria-pressed", String(activeProject?.id === project.id));
    projectNode.dataset.projectId = project.id;
    if (activeProject?.id === project.id) projectNode.classList.add("active-project");
    projectNode.appendChild(projectButton);
    projectNode.addEventListener("click", () => selectProject(project));
    return projectNode;
}

function renderProjects() {
    projectList.replaceChildren();
    allProjects.forEach((project) => {
        projectList.appendChild(createProjectNode(project));
    });
}

function resetProjectFilters() {
    ticketSearchInput.value = "";
    priorityFilter.value = "all";
}

function updateProjectControls() {
    const hasProject = activeProject !== null;
    openModalBtn.disabled = !hasProject;
    renameProjectBtn.disabled = !hasProject;
    deleteProjectBtn.disabled = !hasProject;
    ticketSearchInput.disabled = !hasProject;
    priorityFilter.disabled = !hasProject;
}

function selectProject(project) {
    activeProject = project;
    activeProjectName.textContent = project.name;
    resetProjectFilters();
    updateProjectControls();
    renderProjects();
    renderTickets();
    persistData();
}

function createProjectFromInput() {
    const validation = validateInput(projectNameInput.value);
    if (!validation.valid) {
        projectError.textContent = validation.message;
        projectNameInput.setAttribute("aria-invalid", "true");
        projectNameInput.focus();
        return;
    }

    const newProject = createProject(validation.name);
    projectNameInput.value = "";
    clearProjectError();
    selectProject(newProject);
}

createProjectBtn.addEventListener("click", createProjectFromInput);
projectNameInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        event.preventDefault();
        createProjectFromInput();
    }
});
projectNameInput.addEventListener("input", clearProjectError);

// Ticket modal: create and edit share the same form and validation.
function resetTicketModal() {
    ticketInfo.reset();
    const mediumOption = ticketInfo.querySelector("input[name='priority'][value='medium']");
    if (mediumOption) mediumOption.checked = true;
    editingTicketId = null;
    modalHeading.textContent = "Create ticket";
    submitTicketBtn.textContent = "Create ticket";
    clearTicketErrors();
}

function openModal() {
    if (activeProject === null) return;
    resetTicketModal();
    createTicketModal.classList.remove("close-modal");
    createTicketModal.setAttribute("aria-hidden", "false");
    createTicketModalFlag = true;
    titleInput.focus();
}

function closeModal() {
    createTicketModal.classList.add("close-modal");
    createTicketModal.setAttribute("aria-hidden", "true");
    createTicketModalFlag = false;
    resetTicketModal();
    if (!openModalBtn.disabled) openModalBtn.focus();
}

openModalBtn.addEventListener("click", openModal);
closeModalBtn.addEventListener("click", closeModal);
createTicketModal.addEventListener("click", (event) => {
    if (event.target === createTicketModal) closeModal();
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && createTicketModalFlag) closeModal();
});

function validateTicketForm(ticketData) {
    const title = String(ticketData.title ?? "").trim();
    const description = String(ticketData.description ?? "").trim();
    const priority = String(ticketData.priority ?? "").toLowerCase();
    let isValid = true;

    if (title.length < 3 || title.length > 60) {
        setFieldError(titleError, "Title must contain 3–60 characters after trimming spaces.", titleInput);
        isValid = false;
    } else {
        setFieldError(titleError, "", titleInput);
    }

    if (description.length < 5 || description.length > 300) {
        setFieldError(descriptionError, "Description must contain 5–300 characters after trimming spaces.", descriptionInput);
        isValid = false;
    } else {
        setFieldError(descriptionError, "", descriptionInput);
    }

    if (!VALID_PRIORITIES.includes(priority)) {
        setFieldError(priorityError, "Please select High, Medium or Low priority.");
        isValid = false;
    } else {
        setFieldError(priorityError, "");
    }

    if (activeProject === null) {
        setFieldError(priorityError, "Select a project before creating a ticket.");
        isValid = false;
    }

    return { valid: isValid, data: { title, description, priority } };
}

function createTicket(ticketData) {
    if (activeProject === null) return;

    const newTicket = {
        id: ticketId,
        title: ticketData.title,
        description: ticketData.description,
        priority: ticketData.priority,
        status: "pending"
    };

    ticketId += 1;
    activeProject.tickets.push(newTicket);
    persistData();
}

function updateTicket(id, ticketData) {
    if (activeProject === null) return;
    const ticket = activeProject.tickets.find((item) => item.id === id);
    if (!ticket) return;

    // Update editable fields only. Preserve the ticket ID and completion status.
    ticket.title = ticketData.title;
    ticket.description = ticketData.description;
    ticket.priority = ticketData.priority;
    persistData();
}

ticketInfo.addEventListener("submit", (event) => {
    event.preventDefault();
    if (activeProject === null) return;

    const formData = new FormData(ticketInfo);
    const validation = validateTicketForm(Object.fromEntries(formData.entries()));
    if (!validation.valid) return;

    if (editingTicketId !== null) {
        updateTicket(editingTicketId, validation.data);
    } else {
        createTicket(validation.data);
    }

    renderTickets();
    closeModal();
});

// Ticket card rendering and actions.
function createTicketNode(ticket) {
    const ticketNode = document.createElement("article");
    ticketNode.classList.add("ticket-card", `priority-${ticket.priority}`);
    if (ticket.status === "completed") ticketNode.classList.add("is-completed");

    // Static structure only. User-provided content is assigned with textContent.
    ticketNode.innerHTML = `
        <div class="ticket-header">
            <span class="ticket-id"></span>
            <div class="ticket-badges">
                <span class="ticket-priority"></span>
                <span class="ticket-status"></span>
            </div>
        </div>
        <h3 class="ticket-title"></h3>
        <p class="ticket-description"></p>
        <div class="ticket-actions ticket-actions-row">
            <label class="ticket-status-toggle">
                <input class="ticket-completion" type="checkbox" />
                <span>Completed</span>
            </label>
            <div class="ticket-action-buttons">
                <button class="edit-ticket-btn secondary-btn" type="button">Edit</button>
                <button class="delete-ticket-btn" type="button">Delete</button>
            </div>
        </div>
    `;

    ticketNode.querySelector(".ticket-id").textContent = `Ticket #${ticket.id}`;
    ticketNode.querySelector(".ticket-title").textContent = ticket.title;
    ticketNode.querySelector(".ticket-description").textContent = ticket.description;
    ticketNode.querySelector(".ticket-priority").textContent = ticket.priority;

    const statusBadge = ticketNode.querySelector(".ticket-status");
    statusBadge.textContent = ticket.status === "completed" ? "Completed" : "Pending";
    if (ticket.status === "completed") statusBadge.classList.add("status-completed");

    const completionCheckbox = ticketNode.querySelector(".ticket-completion");
    completionCheckbox.checked = ticket.status === "completed";
    completionCheckbox.setAttribute("aria-label", `Mark ${ticket.title} as completed`);
    completionCheckbox.addEventListener("change", () => {
        toggleTicketStatus(ticket.id, completionCheckbox.checked);
    });

    ticketNode.querySelector(".edit-ticket-btn").addEventListener("click", () => editTicket(ticket.id));
    ticketNode.querySelector(".delete-ticket-btn").addEventListener("click", () => deleteTicket(ticket.id));

    return ticketNode;
}

function getVisibleTickets() {
    if (activeProject === null) return [];

    const query = ticketSearchInput.value.trim().toLowerCase();
    const selectedPriority = priorityFilter.value;

    return activeProject.tickets.filter((ticket) => {
        const matchesSearch = !query
            || ticket.title.toLowerCase().includes(query)
            || ticket.description.toLowerCase().includes(query);
        const matchesPriority = selectedPriority === "all" || ticket.priority === selectedPriority;
        return matchesSearch && matchesPriority;
    });
}

function renderTickets() {
    ticketList.replaceChildren();

    if (activeProject === null) {
        ticketCount.textContent = "No active project";
        completionSummary.textContent = "";
        emptyState.textContent = "Create or select a project to view its tickets.";
        emptyState.hidden = false;
        return;
    }

    const allTickets = activeProject.tickets;
    const visibleTickets = getVisibleTickets();
    const total = allTickets.length;
    const completedCount = allTickets.filter((ticket) => ticket.status === "completed").length;

    ticketCount.textContent = `Showing ${visibleTickets.length} of ${total} ticket${total === 1 ? "" : "s"}`;
    completionSummary.textContent = `${completedCount} of ${total} tickets completed`;

    if (total === 0) {
        emptyState.textContent = "No tickets in this project. Create your first ticket!";
        emptyState.hidden = false;
    } else if (visibleTickets.length === 0) {
        const hasSearch = ticketSearchInput.value.trim().length > 0;
        const hasPriorityFilter = priorityFilter.value !== "all";

        if (hasSearch && hasPriorityFilter) {
            emptyState.textContent = "No matching tickets found for this search and priority filter.";
        } else if (hasSearch) {
            emptyState.textContent = "No matching tickets found.";
        } else {
            emptyState.textContent = `No ${priorityFilter.value} priority tickets found in this project.`;
        }
        emptyState.hidden = false;
    } else {
        emptyState.hidden = true;
    }

    visibleTickets.forEach((ticket) => ticketList.appendChild(createTicketNode(ticket)));
}

function editTicket(id) {
    if (activeProject === null) return;
    const ticket = activeProject.tickets.find((item) => item.id === id);
    if (!ticket) return;

    resetTicketModal();
    editingTicketId = ticket.id;
    titleInput.value = ticket.title;
    descriptionInput.value = ticket.description;

    const priorityOption = ticketInfo.querySelector(`input[name='priority'][value='${ticket.priority}']`);
    if (priorityOption) priorityOption.checked = true;

    modalHeading.textContent = "Edit ticket";
    submitTicketBtn.textContent = "Save changes";
    createTicketModal.classList.remove("close-modal");
    createTicketModal.setAttribute("aria-hidden", "false");
    createTicketModalFlag = true;
    titleInput.focus();
}

function deleteTicket(id) {
    if (activeProject === null) return;
    const ticket = activeProject.tickets.find((item) => item.id === id);
    if (!ticket) return;

    const confirmed = window.confirm(`Delete ticket "${ticket.title}"? This action cannot be undone.`);
    if (!confirmed) return;

    activeProject.tickets = activeProject.tickets.filter((item) => item.id !== id);
    persistData();
    renderTickets();
}

function toggleTicketStatus(id, isCompleted) {
    if (activeProject === null) return;
    const ticket = activeProject.tickets.find((item) => item.id === id);
    if (!ticket) return;

    ticket.status = isCompleted ? "completed" : "pending";
    persistData();
    renderTickets();
}

// Search and priority filters are view-only; they never mutate stored tickets.
ticketSearchInput.addEventListener("input", renderTickets);
priorityFilter.addEventListener("change", renderTickets);

// Rename and delete the selected project.
renameProjectBtn.addEventListener("click", () => {
    if (activeProject === null) return;

    const enteredName = window.prompt("Enter a new project name:", activeProject.name);
    if (enteredName === null) return;

    const validation = validateInput(enteredName, activeProject);
    if (!validation.valid) {
        window.alert(validation.message);
        return;
    }

    activeProject.name = validation.name;
    activeProjectName.textContent = activeProject.name;
    persistData();
    renderProjects();
});

deleteProjectBtn.addEventListener("click", () => {
    if (activeProject === null) return;

    const confirmed = window.confirm(
        `Delete project "${activeProject.name}" and all tickets inside it? This action cannot be undone.`
    );
    if (!confirmed) return;

    const deletedProjectId = activeProject.id;
    allProjects = allProjects.filter((project) => project.id !== deletedProjectId);
    activeProject = null;
    resetProjectFilters();
    activeProjectName.textContent = "Select a project";
    updateProjectControls();
    persistData();
    renderProjects();
    renderTickets();
});

// Initial application load.
restoreData();
renderProjects();
if (activeProject !== null) {
    activeProjectName.textContent = activeProject.name;
}
updateProjectControls();
renderTickets();

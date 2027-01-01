let allProjects = [];     
let activeProject = null; 
let ticketId = 1;      

let projectList = document.getElementById("project-list");
let projectNameInput = document.getElementById("project-name");
let activeProjectName = document.getElementById("active-project-name");
let createProjectButton = document.getElementById("create-project-button");
let ticketList = document.getElementById("ticket-list");
let ticketCount = document.getElementById("ticket-count");
let emptyState = document.getElementById("empty-state");
let closeModalButton = document.getElementById("close-modal-button");
let ticketModal = document.getElementById("ticket-modal");
let createTicketButton = document.getElementById("create-ticket-button");
let ticketForm = document.getElementById("ticket-form");
let ticketTitleInput = document.getElementById("ticket-title");
let ticketDescriptionInput = document.getElementById("ticket-description");
let submitTicketButton = document.getElementById("submit-ticket-button");
let modalTitle=document.getElementById("modal-title");

function createProject(name) {
    let project = {
        name: name,
        tickets: []
    };
    allProjects.push(project);
    return project;
}

function validateInput(value) {
    return value.trim() !== "";
}

function createProjectNode(name) {
    let projectItem = document.createElement("li");
    let projectButton = document.createElement("button");
    projectButton.type = "button";
    projectButton.innerText = name;
    projectButton.setAttribute("aria-pressed", "false");
    projectItem.appendChild(projectButton);
    return projectItem;
}

function renderProject(name, project) {
    let projectNode = createProjectNode(name);
    projectList.appendChild(projectNode);
    projectNode.addEventListener("click", function () {
        selectProject(project, projectNode);
    });
    return projectNode;
}

createProjectButton.addEventListener("click", function () {
    if (!validateInput(projectNameInput.value)) {
        return;
    }
    let projectName = projectNameInput.value.trim();
    let newProject = createProject(projectName);
    let newProjectNode= renderProject(projectName,newProject);
    selectProject(newProject,newProjectNode);
    projectNameInput.value = "";
});

function selectProject(project, projectNode) {
    activeProject = project;
    activeProjectName.innerText = project.name;

    let allProjectNodes = projectList.querySelectorAll("li");
    allProjectNodes.forEach(function (node) {
        node.classList.remove("active-project");
        node.querySelector("button").setAttribute("aria-pressed", "false");
    });

    projectNode.classList.add("active-project");
    projectNode.querySelector("button").setAttribute("aria-pressed", "true");
    createTicketButton.disabled = false;
    renderTickets();
}

function openModal(){
    if(activeProject === null){
        return;    
    }
    ticketModal.classList.add("open");
    ticketTitleInput.focus();
}
function closeModal(){
    ticketModal.classList.remove("open");
    ticketTitleInput.value = "";
    ticketDescriptionInput.value = "";
    document.querySelector("input[name='priority'][value='medium']").checked=true;
    editingId=null;
    modalTitle.innerText="Create Ticket";
    submitTicketButton.innerText="Create Ticket";
}
createTicketButton.addEventListener("click", openModal);
closeModalButton.addEventListener("click", closeModal);
document.addEventListener("keydown", function(e){
    if(e.key==="Escape"){
        closeModal();
    }
})

function createTicket(title,description,priority){
    if(activeProject === null){
        return;
    }
    let ticket={
        id:ticketId,
        title:title,
        description:description,
        priority:priority
    }
    ticketId++;
    activeProject.tickets.push(ticket);
}

submitTicketButton.addEventListener("click",function(e){
    let title = ticketTitleInput.value.trim();
    let description = ticketDescriptionInput.value.trim();
    let priority = document.querySelector("input[name='priority']:checked").value;
    if(!validateInput(title) || !validateInput(description)){
        return;
    }
    if(editingId!=null){
        let ticket=activeProject.tickets.find(function(t){
            return t.id===editingId;        
        });
        ticket.title=title;
        ticket.description=description;
        ticket.priority=priority;
    }
    else{
        createTicket(title,description,priority);
    }
    renderTickets();
    closeModal();
})

function createTicketNode(ticket){
    let ticketDiv = document.createElement("div");
    ticketDiv.classList.add("ticket",ticket.priority);
    ticketDiv.innerHTML=`
         <div class="ticket-top">
            <span class="ticket-id"></span>
            <span class="badge ${ticket.priority}"></span>
        </div>
        <h3 class="ticket-title"></h3>
        <p class="ticket-desc"></p>
        <div class="ticket-actions">
            <button class="btn btn-edit" type="button">Edit</button>
            <button class="btn btn-delete" type="button">Delete</button>
        </div>
    `
    ticketDiv.querySelector(".ticket-id").innerText="#"+ticket.id;
    ticketDiv.querySelector(".badge").innerText=ticket.priority.charAt(0).toUpperCase()+ticket.priority.slice(1);
    ticketDiv.querySelector(".ticket-title").innerText=ticket.title;
    ticketDiv.querySelector(".ticket-desc").innerText=ticket.description;
    let editButton = ticketDiv.querySelector(".btn-edit");
    let deleteButton = ticketDiv.querySelector(".btn-delete");
    editButton.addEventListener("click",function(e){
        editTicket(ticket.id);
    })
    deleteButton.addEventListener("click",function(e){
        deleteTicket(ticket.id);
    });
    return ticketDiv;
}

    function renderTickets(){
        ticketList.innerHTML = "";
        if(activeProject===null){
            return;
        }
        ticketCount.innerText=activeProject.tickets.length+" ticket(s)";
        if(activeProject.tickets.length === 0){
            emptyState.innerText="No Tickets in this project.Create your first ticket!"
            emptyState.style.display = "block";
        }
        else{
            emptyState.style.display="none";
        }
        activeProject.tickets.forEach(function(ticket){
            ticketList.appendChild(createTicketNode(ticket));
        })    
    }
    
    function deleteTicket(id){
        activeProject.tickets = activeProject.tickets.filter(function(ticket){
            return ticket.id!==id;
        });
        renderTickets();
    }
    let editingId=null;
    function editTicket(id){
        let ticket=activeProject.tickets.find(function(ticket){
            return ticket.id===id;
        })
        editingId=id;
        openModal();
        ticketTitleInput.value=ticket.title;
        ticketDescriptionInput.value=ticket.description;
        document.querySelector("input[name='priority'][value='" +  ticket.priority + "']").checked=true;
        modalTitle.innerText="Edit Ticket";
        submitTicketButton.innerText="Save Changes";
    }
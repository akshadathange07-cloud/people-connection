
let people = [
    {name: "Rahul", email: "rahul@example.com", bio: "Web Developer"},
    {name: "Priya", email: "priya@example.com", bio: "Student"},
    {name: "Amit", email: "amit@example.com", bio: "Designer"},
    {name: "Sneha", email: "sneha@example.com", bio: "Programmer"}
];

let requests = [];
let connections = [];
let messages = {};
let currentProfile = null;

function showSection(id) {
    document.querySelectorAll(".section").forEach(section => {
        section.classList.remove("active");
    });

    document.getElementById(id).classList.add("active");

    if (id === "people") searchPeople();
    if (id === "requests") displayRequests();
    if (id === "home") displayHome();
    if (id === "chat") updateChatPeople();
}

function saveProfile() {
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const bio = document.getElementById("bio").value.trim();

    if (!name || !email) {
        alert("Please enter your name and email.");
        return;
    }

    currentProfile = {name, email, bio};

    const existing = people.findIndex(p => p.email === email);

    if (existing >= 0) {
        people[existing] = currentProfile;
    } else {
        people.push(currentProfile);
    }

    document.getElementById("profileResult").innerHTML =
        `<div class="person"><h3>${escapeHTML(name)}</h3>
        <p>${escapeHTML(email)}</p>
        <p>${escapeHTML(bio)}</p></div>`;

    displayHome();
    searchPeople();
    alert("Profile saved for this session!");
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function searchPeople() {
    const search = document.getElementById("search").value.toLowerCase();

    const filtered = people.filter(person =>
        person.name.toLowerCase().includes(search) &&
        (!currentProfile || person.email !== currentProfile.email)
    );

    const list = document.getElementById("peopleList");
    list.innerHTML = "";

    filtered.forEach(person => {
        const connected = connections.includes(person.email);
        const pending = requests.includes(person.email);

        list.innerHTML += `
            <div class="person">
                <h3>${escapeHTML(person.name)}</h3>
                <p>${escapeHTML(person.bio)}</p>
                <button onclick="sendRequest('${escapeHTML(person.email)}')"
                    ${connected || pending ? "disabled" : ""}>
                    ${connected ? "Connected" : pending ? "Requested" : "Connect"}
                </button>
            </div>`;
    });
}

function sendRequest(email) {
    if (!requests.includes(email) && !connections.includes(email)) {
        requests.push(email);
        searchPeople();
        alert("Demo connection request created!");
    }
}

function displayRequests() {
    const list = document.getElementById("requestList");
    list.innerHTML = "";

    requests.forEach(email => {
        const person = people.find(p => p.email === email);
        if (!person) return;

        list.innerHTML += `
            <div class="person">
                <h3>${escapeHTML(person.name)}</h3>
                <button onclick="acceptRequest('${escapeHTML(email)}')">
                    Accept
                </button>
                <button onclick="rejectRequest('${escapeHTML(email)}')">
                    Reject
                </button>
            </div>`;
    });

    if (requests.length === 0) {
        list.innerHTML = "<p>No demo requests available.</p>";
    }
}

function acceptRequest(email) {
    requests = requests.filter(e => e !== email);
    if (!connections.includes(email)) connections.push(email);
    displayRequests();
    searchPeople();
}

function rejectRequest(email) {
    requests = requests.filter(e => e !== email);
    displayRequests();
    searchPeople();
}

function displayHome() {
    const list = document.getElementById("homePeople");
    list.innerHTML = "";

    people.slice(0, 4).forEach(person => {
        list.innerHTML += `
            <div class="person">
                <h3>${escapeHTML(person.name)}</h3>
                <p>${escapeHTML(person.bio)}</p>
            </div>`;
    });
}

function updateChatPeople() {
    const select = document.getElementById("chatPerson");
    select.innerHTML = '<option value="">Select a person</option>';

    connections.forEach(email => {
        const person = people.find(p => p.email === email);
        if (person) {
            select.innerHTML += `
                <option value="${escapeHTML(email)}">
                    ${escapeHTML(person.name)}
                </option>`;
        }
    });
}

function sendMessage() {
    const email = document.getElementById("chatPerson").value;
    const input = document.getElementById("messageInput");
    const message = input.value.trim();

    if (!email) {
        alert("Select a connected person first.");
        return;
    }

    if (!message) return;

    if (!messages[email]) messages[email] = [];

    messages[email].push(message);
    input.value = "";

    displayMessages(email);
}

function displayMessages(email) {
    const box = document.getElementById("messages");
    box.innerHTML = "";

    (messages[email] || []).forEach(message => {
        box.innerHTML += `
            <div class="message">${escapeHTML(message)}</div>`;
    });
}

document.getElementById("chatPerson").addEventListener("change", function() {
    displayMessages(this.value);
});

displayHome();

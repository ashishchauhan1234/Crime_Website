/*********************************
 * GLOBAL STATE
 *********************************/
const API_BASE = "http://localhost:8080/api";
let crimes = [];
let currentUser = null;

/*********************************
 * PAGE NAVIGATION
 *********************************/
function showPage(pageId) {
    document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
    document.getElementById(pageId).classList.add("active");

    if (pageId === "dashboardPage" || pageId === "reportsPage") {
        loadCrimes();
    }
}

/*********************************
 * DASHBOARD HELPERS
 *********************************/

function loadDashboardStats() {
    fetch("http://localhost:8080/api/dashboard", {
        headers: {
            "Authorization": "Bearer " + localStorage.getItem("token")
        }
    })
        .then(res => res.json())
        .then(data => {
            document.getElementById("totalCases").textContent = data.totalCases;
            document.getElementById("pending").textContent = data.pending;
            document.getElementById("investigating").textContent = data.investigating;
            document.getElementById("solved").textContent = data.solved;
        });
}

/*********************************
 * AUTH HELPERS
 *********************************/
function getToken() {
    return localStorage.getItem("token");
}

function authHeaders() {
    return {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + getToken()
    };
}

/*********************************
 * REGISTER
 *********************************/
function register(event) {
    event.preventDefault();

    const password = document.getElementById("regPassword").value;
    const confirm = document.getElementById("regConfirmPassword").value;

    if (password !== confirm) {
        alert("Passwords do not match");
        return;
    }

    const data = {
        name: document.getElementById("regName").value,
        email: document.getElementById("regEmail").value,
        phone: document.getElementById("regPhone").value,
        password: password
    };

    fetch(`${API_BASE}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    })
        .then(res => {
            if (!res.ok) throw new Error("Registration failed");
            alert("Registration successful. Please login.");
            showPage("loginPage");
        })
        .catch(err => alert(err.message));
}

/*********************************
 * LOGIN
 *********************************/
function login(event) {
    event.preventDefault();

    const data = {
        email: document.getElementById("loginEmail").value,
        password: document.getElementById("loginPassword").value
    };

    fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    })
        .then(res => {
            if (!res.ok) throw new Error("Invalid credentials");
            return res.json();
        })
        .then(data => {
            localStorage.setItem("token", data.token);
            localStorage.setItem("currentUser", JSON.stringify(data.user));
            currentUser = data.user;
            showPage("dashboardPage");
        })
        .catch(err => alert(err.message));
}

/*********************************
 * LOGOUT
 *********************************/
function logout() {
    localStorage.clear();
    currentUser = null;
    crimes = [];
    showPage("homePage");
}

/*********************************
 * LOAD CRIMES
 *********************************/
function loadCrimes() {
    fetch(`${API_BASE}/crimes`, {
        headers: authHeaders()
    })
        .then(res => {
            if (res.status === 401) {
                logout();
                throw new Error("Session expired");
            }
            return res.json();
        })
        .then(data => {
            crimes = data;
            updateDashboard();
            renderTable();
        })
        .catch(err => console.error(err));
}

/*********************************
 * CREATE CRIME
 *********************************/
function submitReport(event) {
    event.preventDefault();

    const crime = {
        type: document.getElementById("crimeType").value,
        location: document.getElementById("crimeLocation").value,
        description: document.getElementById("crimeDescription").value
    };

    fetch(`${API_BASE}/crimes`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify(crime)
    })
        .then(res => res.json())
        .then(() => {
            alert("Crime reported successfully");
            closeModal("reportModal");
            loadCrimes();
        });
}

/*********************************
 * UPDATE CRIME
 *********************************/
function updateReport(event) {
    event.preventDefault();

    const id = document.getElementById("editId").value;

    const crime = {
        type: document.getElementById("editCrimeType").value,
        location: document.getElementById("editLocation").value,
        dateTime: document.getElementById("editDateTime").value,
        status: document.getElementById("editStatus").value,
        description: document.getElementById("editDescription").value
    };

    fetch(`${API_BASE}/crimes/${id}`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify(crime)
    })
        .then(res => res.json())
        .then(() => {
            alert("Crime updated successfully");
            closeModal("editModal");
            loadCrimes();
        });
}

/*********************************
 * DELETE CRIME
 *********************************/
function deleteCrime(id) {
    if (!confirm("Are you sure you want to delete this crime?")) return;

    fetch(`${API_BASE}/crimes/${id}`, {
        method: "DELETE",
        headers: authHeaders()
    })
        .then(() => {
            alert("Crime deleted");
            loadCrimes();
        });
}

/*********************************
 * UPLOAD EVIDENCE
 *********************************/

let selectedCrimeId = null;

function uploadEvidence() {
    const fileInput = document.getElementById("evidenceFile");
    const file = fileInput.files[0];

    const formData = new FormData();
    formData.append("file", file);

    fetch(`http://localhost:8080/api/evidence/${selectedCrimeId}`, {
        method: "POST",
        headers: {
            "Authorization": "Bearer " + localStorage.getItem("token")
        },
        body: formData
    })
        .then(() => {
            alert("Evidence uploaded");
            loadEvidence(selectedCrimeId);
        });
}

function loadEvidence(crimeId) {
    fetch(`http://localhost:8080/api/evidence/${crimeId}`, {
        headers: {
            "Authorization": "Bearer " + localStorage.getItem("token")
        }
    })
        .then(res => res.json())
        .then(data => {
            const list = document.getElementById("evidenceList");
            list.innerHTML = data.map(e =>
                `<li>
                   <a href="http://localhost:8080/api/evidence/file/${e.fileName}" target="_blank">
                      ${e.fileName}
                   </a>
                 </li>`
            ).join("");
        });
}

/*********************************
 * VIEW & EDIT
 *********************************/
function viewCrime(id) {
    const crime = crimes.find(c => c.id === id);
    if (!crime) return;
    selectedCrimeId = id;
    loadEvidence(id);

    document.getElementById("viewContent").innerHTML = `
        <p><b>Case ID:</b> ${crime.caseId}</p>
        <p><b>Type:</b> ${crime.type}</p>
        <p><b>Location:</b> ${crime.location}</p>
        <p><b>Date:</b> ${new Date(crime.dateTime).toLocaleString()}</p>
        <p><b>Status:</b> ${crime.status}</p>
        <p><b>Reporter:</b> ${crime.reporter}</p>
        <p><b>Description:</b> ${crime.description}</p>
    `;

    openModal("viewModal");
}

function editCrime(id) {
    const crime = crimes.find(c => c.id === id);
    if (!crime) return;

    document.getElementById("editId").value = crime.id;
    document.getElementById("editCrimeType").value = crime.type;
    document.getElementById("editLocation").value = crime.location;
    document.getElementById("editDateTime").value = crime.dateTime;
    document.getElementById("editStatus").value = crime.status;
    document.getElementById("editDescription").value = crime.description;

    openModal("editModal");
}

/*********************************
 * DASHBOARD
 *********************************/
function updateDashboard() {
    document.getElementById("totalCases").textContent = crimes.length;
    document.getElementById("investigating").textContent = crimes.filter(c => c.status === "investigating").length;
    document.getElementById("solved").textContent = crimes.filter(c => c.status === "solved").length;
    document.getElementById("pending").textContent = crimes.filter(c => c.status === "pending").length;
}

/*********************************
 * TABLE RENDERING
 *********************************/
function renderTable(filter = "all") {
    let list = crimes;
    if (filter !== "all") list = crimes.filter(c => c.status === filter);

    const tbody = document.getElementById("crimeTableBody");
    const reports = document.getElementById("reportsTableBody");

    const rows = list.map(c => `
        <tr>
            <td>${c.caseId}</td>
            <td>${c.type}</td>
            <td>${c.location}</td>
            <td>${new Date(c.dateTime).toLocaleDateString()}</td>
            <td><span class="status ${c.status}">${c.status}</span></td>
            <td>
                <button onclick="viewCrime(${c.id})">View</button>
                <button onclick="editCrime(${c.id})">Edit</button>
                <button onclick="assignOfficer(${c.id})">Assign</button>
                <button onclick="deleteCrime(${c.id})">Delete</button>
            </td>
        </tr>
    `).join("");

    if (tbody) tbody.innerHTML = rows;
    if (reports) reports.innerHTML = rows;
}

function filterByStatus(status) {
    renderTable(status);
}

/*********************************
 * SEARCH
 *********************************/
function searchTable() {
    const q = document.getElementById("searchInput").value.toLowerCase();
    const filtered = crimes.filter(c =>
        c.caseId.toLowerCase().includes(q) ||
        c.type.toLowerCase().includes(q) ||
        c.location.toLowerCase().includes(q) ||
        c.status.toLowerCase().includes(q)
    );

    const tbody = document.getElementById("crimeTableBody");
    tbody.innerHTML = filtered.map(c => `
        <tr>
            <td>${c.caseId}</td>
            <td>${c.type}</td>
            <td>${c.location}</td>
            <td>${new Date(c.dateTime).toLocaleDateString()}</td>
            <td>${c.status}</td>
            <td>
                <button onclick="viewCrime(${c.id})">View</button>
                <button onclick="editCrime(${c.id})">Edit</button>
                <button onclick="deleteCrime(${c.id})">Delete</button>
            </td>
        </tr>
    `).join("");
}

/*********************************
 * MODALS
 *********************************/
function openModal(id) {
    document.getElementById(id).classList.add("active");
}

function closeModal(id) {
    document.getElementById(id).classList.remove("active");
}
/*********************************
 * ASSIGN OFFICER
 *********************************/

function assignOfficer(crimeId) {
    const officerEmail = prompt("Enter Officer Email:");

    fetch(`http://localhost:8080/api/crimes/${crimeId}/assign`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + localStorage.getItem("token")
        },
        body: JSON.stringify({ officerEmail })
    })
        .then(res => res.json())
        .then(() => {
            alert("Officer assigned");
            loadCrimes();
        });
}


window.onclick = e => {
    if (e.target.classList.contains("modal")) e.target.classList.remove("active");
};

/*********************************
 * SESSION RESTORE
 *********************************/
window.onload = () => {
    const token = getToken();
    const user = localStorage.getItem("currentUser");
    loadDashboardStats();

    if (token && user) {
        currentUser = JSON.parse(user);
        showPage("dashboardPage");
    }
};

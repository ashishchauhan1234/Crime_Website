/*********************************
 * GLOBAL STATE
 *********************************/
const API_BASE = "http://localhost:8080/api";
let crimes = [];
let currentUser = null;
let selectedCrimeId = null;

/*********************************
 * PAGE NAVIGATION
 *********************************/
function showPage(pageId) {
    document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
    document.getElementById(pageId).classList.add("active");

    if (pageId === "dashboardPage" || pageId === "reportsPage") {
        loadCrimes();
        loadDashboardStats();
    }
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
        headers: {"Content-Type": "application/json"},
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
        headers: {"Content-Type": "application/json"},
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
 * DASHBOARD STATS
 *********************************/
function loadDashboardStats() {
    if (!getToken()) return;

    fetch(`${API_BASE}/dashboard`, {headers: authHeaders()})
        .then(res => {
            if (!res.ok) {
                if (res.status === 401 || res.status === 403) logout();
                throw new Error(`Dashboard request failed with status ${res.status}`);
            }
            return res.json();
        })
        .then(data => {
            document.getElementById("totalCases").textContent = data.total;
            document.getElementById("pending").textContent = data.pending;
            document.getElementById("investigating").textContent = data.investigating;
            document.getElementById("solved").textContent = data.solved;
        })
        .catch(err => console.error(err));
}

/*********************************
 * LOAD CRIMES
 *********************************/
function loadCrimes() {
    if (!getToken()) return;

    fetch(`${API_BASE}/crimes`, {headers: authHeaders()})
        .then(res => {
            if (res.status === 401) {
                logout();
                throw new Error("Session expired");
            } else if (!res.ok) {
                throw new Error(`Failed to load crimes: ${res.status}`);
            }
            return res.json();
        })
        .then(data => {
            crimes = data;

            // Filter for USER role
            if (currentUser.role === 'USER') {
                crimes = crimes.filter(c => c.reporter === currentUser.email);
            }

            updateDashboard();
            renderTable();
        })
        .catch(err => console.error(err));
}

/*********************************
 * UPDATE DASHBOARD COUNTS
 *********************************/
function updateDashboard() {
    const total = crimes.length;
    const pending = crimes.filter(c => c.status === "pending").length;
    const investigating = crimes.filter(c => c.status === "investigating").length;
    const solved = crimes.filter(c => c.status === "solved").length;

    document.getElementById("totalCases").textContent = total;
    document.getElementById("pending").textContent = pending;
    document.getElementById("investigating").textContent = investigating;
    document.getElementById("solved").textContent = solved;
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
        .then(res => {
            if (!res.ok) throw new Error("Failed to report crime");
            return res.json();
        })
        .then(() => {
            alert("Crime reported successfully");
            closeModal("reportModal");
            loadCrimes();
        })
        .catch(err => console.error(err));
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
        dateTime: new Date(document.getElementById("editDateTime").value).toISOString(),
        status: document.getElementById("editStatus").value,
        description: document.getElementById("editDescription").value
    };

    fetch(`${API_BASE}/crimes/${id}`, {
        method: "PUT",
        headers: authHeaders(),
        body: JSON.stringify(crime)
    })
        .then(res => {
            if (!res.ok) throw new Error("Failed to update crime");
            return res.json();
        })
        .then(() => {
            alert("Crime updated successfully");
            closeModal("editModal");
            loadCrimes();
        })
        .catch(err => console.error(err));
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
        .then(res => {
            if (!res.ok) throw new Error("Failed to delete crime");
            alert("Crime deleted");
            loadCrimes();
        })
        .catch(err => console.error(err));
}

/*********************************
 * VIEW CRIME
 *********************************/
function viewCrime(id) {
    const crime = crimes.find(c => c.id === id);
    if (!crime) return;
    selectedCrimeId = id;
    loadEvidence(id);

    document.getElementById("viewContent").innerHTML = `
        <p><strong>Case ID:</strong> ${crime.id}</p>
        <p><strong>Type:</strong> ${crime.type}</p>
        <p><strong>Location:</strong> ${crime.location}</p>
        <p><strong>Date:</strong> ${new Date(crime.dateTime).toLocaleString()}</p>
        <p><strong>Status:</strong> ${crime.status}</p>
        <p><strong>Description:</strong> ${crime.description}</p>
    `;
    openModal("viewModal");
}

/*********************************
 * EVIDENCE UPLOAD
 *********************************/
function uploadEvidence() {
    const file = document.getElementById("evidenceFile").files[0];
    if (!file) {
        alert("Please select a file");
        return;
    }

    const formData = new FormData();
    formData.append("file", file);

    fetch(`${API_BASE}/evidence/${selectedCrimeId}`, {
        method: "POST",
        headers: {"Authorization": "Bearer " + getToken()},
        body: formData
    })
        .then(res => {
            if (!res.ok) throw new Error("Failed to upload evidence");
            return res.json();
        })
        .then(() => {
            alert("Evidence uploaded");
            loadEvidence(selectedCrimeId);
        })
        .catch(err => console.error(err));
}

/*********************************
 * LOAD EVIDENCE
 *********************************/
function loadEvidence(crimeId) {
    fetch(`${API_BASE}/evidence/${crimeId}`, {headers: {"Authorization": "Bearer " + getToken()}})
        .then(res => {
            if (!res.ok) throw new Error("Failed to load evidence");
            return res.json();
        })
        .then(data => {
            const list = document.getElementById("evidenceList");
            list.innerHTML = "";
            data.forEach(ev => {
                const li = document.createElement("li");
                li.innerHTML = `<a href="${ev.url}" target="_blank">${ev.fileName}</a>`;
                list.appendChild(li);
            });
        })
        .catch(err => console.error(err));
}

/*********************************
 * FILTER & SEARCH
 *********************************/
function filterByStatus(status) {
    let filtered = crimes;
    if (status !== 'all') {
        filtered = crimes.filter(c => c.status === status);
    }
    renderTable(filtered);
}

function searchTable() {
    const keyword = document.getElementById("searchInput").value.toLowerCase();
    const filtered = crimes.filter(c =>
        c.id.toString().includes(keyword) ||
        c.type.toLowerCase().includes(keyword) ||
        c.location.toLowerCase().includes(keyword)
    );
    renderTable(filtered);
}

/*********************************
 * RENDER TABLE
 *********************************/
function renderTable(data = crimes) {
    const tbody = document.getElementById("crimeTableBody");
    tbody.innerHTML = "";

    data.forEach(c => {
        let actions = `<button class="btn btn-sm btn-info" onclick="viewCrime(${c.id})">View</button>`;

        if (currentUser.role === "ADMIN" || currentUser.role === "OFFICER") {
            actions += ` <button class="btn btn-sm btn-warning" onclick="openEditModal(${c.id})">Edit</button>`;
            actions += ` <button class="btn btn-sm btn-danger" onclick="deleteCrime(${c.id})">Delete</button>`;
        }

        tbody.innerHTML += `
            <tr>
                <td>${c.id}</td>
                <td>${c.type}</td>
                <td>${c.location}</td>
                <td>${new Date(c.dateTime).toLocaleDateString()}</td>
                <td>${c.status}</td>
                <td>${actions}</td>
            </tr>
        `;
    });
}

/*********************************
 * EDIT MODAL
 *********************************/
function openEditModal(id) {
    const crime = crimes.find(c => c.id === id);
    if (!crime) return;

    document.getElementById("editId").value = crime.id;
    document.getElementById("editCrimeType").value = crime.type;
    document.getElementById("editLocation").value = crime.location;
    document.getElementById("editDateTime").value = new Date(crime.dateTime).toISOString().slice(0, 16);
    document.getElementById("editStatus").value = crime.status;
    document.getElementById("editDescription").value = crime.description;

    openModal("editModal");
}

/*********************************
 * MODAL HELPERS
 *********************************/
function openModal(id) {
    document.getElementById(id).style.display = "block";
}

function closeModal(id) {
    document.getElementById(id).style.display = "none";
}

/*********************************
 * INITIALIZATION
 *********************************/
window.onload = () => {
    const token = getToken();
    const user = localStorage.getItem("currentUser");


    if (token && user) {
        currentUser = JSON.parse(user);
        showPage("dashboardPage");
    } else {
        showPage("homePage");
    }

    // Attach login & register handlers
    const loginForm = document.getElementById("loginForm");
    if (loginForm) loginForm.addEventListener("submit", login);

    const registerForm = document.getElementById("registerForm");
    if (registerForm) registerForm.addEventListener("submit", register);

    const reportForm = document.getElementById("reportForm");
    if (reportForm) reportForm.addEventListener("submit", submitReport);

    const editForm = document.getElementById("editForm");
    if (editForm) editForm.addEventListener("submit", updateReport);
}
;

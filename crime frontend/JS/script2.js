let crimes = [];
let currentUser = null;

/* ---------------- PAGE NAVIGATION ---------------- */

function showPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(pageId).classList.add('active');

    if (pageId === 'dashboardPage' || pageId === 'reportsPage') {
        loadCrimes();
    }
}

/* ---------------- AUTH ---------------- */

function register(event) {
    event.preventDefault();

    const data = {
        name: document.getElementById('regName').value,
        email: document.getElementById('regEmail').value,
        phone: document.getElementById('regPhone').value,
        password: document.getElementById('regPassword').value
    };

    fetch("http://localhost:8080/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    })
        .then(res => {
            if (!res.ok) throw new Error("Registration failed");
            alert("Registration successful");
            showPage('loginPage');
        })
        .catch(err => alert(err.message));
}

function login(event) {
    event.preventDefault();

    const data = {
        email: document.getElementById('loginEmail').value,
        password: document.getElementById('loginPassword').value
    };

    fetch("http://localhost:8080/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    })
        .then(res => {
            if (!res.ok) throw new Error("Invalid credentials");
            return res.json();
        })
        .then(res => {
            localStorage.setItem("token", res.token);
            currentUser = res;
            showPage('dashboardPage');
        })
        .catch(err => alert(err.message));
}

function logout() {
    localStorage.removeItem("token");
    currentUser = null;
    showPage('homePage');
}

/* ---------------- CRIME APIs ---------------- */

function loadCrimes() {
    fetch("http://localhost:8080/api/crimes", {
        headers: {
            "Authorization": "Bearer " + localStorage.getItem("token")
        }
    })
        .then(res => res.json())
        .then(data => {
            crimes = data;
            updateDashboard();
            renderTable();
        })
        .catch(() => logout());
}

function submitReport(event) {
    event.preventDefault();

    const crime = {
        type: document.getElementById('crimeType').value,
        location: document.getElementById('crimeLocation').value,
        description: document.getElementById('crimeDescription').value
    };

    fetch("http://localhost:8080/api/crimes", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + localStorage.getItem("token")
        },
        body: JSON.stringify(crime)
    })
        .then(res => res.json())
        .then(() => {
            alert("Crime reported successfully");
            closeModal('reportModal');
            loadCrimes();
        });
}

function deleteCrime(id) {
    if (!confirm("Delete this report?")) return;

    fetch(`http://localhost:8080/api/crimes/${id}`, {
        method: "DELETE",
        headers: {
            "Authorization": "Bearer " + localStorage.getItem("token")
        }
    })
        .then(() => {
            alert("Crime deleted");
            loadCrimes();
        });
}

/* ---------------- UI ---------------- */

function updateDashboard() {
    document.getElementById('totalCases').textContent = crimes.length;
    document.getElementById('investigating').textContent = crimes.filter(c => c.status === 'investigating').length;
    document.getElementById('solved').textContent = crimes.filter(c => c.status === 'solved').length;
    document.getElementById('pending').textContent = crimes.filter(c => c.status === 'pending').length;
}

function renderTable(filter = null) {
    const tbody = document.getElementById('crimeTableBody');
    const data = filter && filter !== 'all'
        ? crimes.filter(c => c.status === filter)
        : crimes;

    tbody.innerHTML = data.map(crime => `
        <tr>
            <td>${crime.caseId || crime.id}</td>
            <td>${crime.type}</td>
            <td>${crime.location}</td>
            <td>${new Date(crime.dateTime).toLocaleDateString()}</td>
            <td><span class="status ${crime.status}">${crime.status}</span></td>
            <td>
                <button class="action-btn view" onclick="viewCrime(${crime.id})">View</button>
                <button class="action-btn delete" onclick="deleteCrime(${crime.id})">Delete</button>
            </td>
        </tr>
    `).join('');
}

function viewCrime(id) {
    const crime = crimes.find(c => c.id === id);
    if (!crime) return;

    document.getElementById('viewContent').innerHTML = `
        <p><b>Type:</b> ${crime.type}</p>
        <p><b>Location:</b> ${crime.location}</p>
        <p><b>Status:</b> ${crime.status}</p>
        <p><b>Description:</b> ${crime.description}</p>
    `;
    openModal('viewModal');
}

/* ---------------- MODALS ---------------- */

function openModal(id) {
    document.getElementById(id).classList.add('active');
}

function closeModal(id) {
    document.getElementById(id).classList.remove('active');
}

/* ---------------- SESSION CHECK ---------------- */

window.onload = () => {
    if (localStorage.getItem("token")) {
        showPage('dashboardPage');
    }
};

// let crimes = [];
// let currentUser = null;
// let caseCounter = 1;
//
// function showPage(pageId) {
//     document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
//     document.getElementById(pageId).classList.add('active');
//
//     if (pageId === 'dashboardPage' || pageId === 'reportsPage') {
//         updateDashboard();
//         renderTable();
//     }
// }
//
// function register(event) {
//     event.preventDefault();
//     const name = document.getElementById('regName').value;
//     const email = document.getElementById('regEmail').value;
//     const phone = document.getElementById('regPhone').value;
//     const password = document.getElementById('regPassword').value;
//     const confirmPassword = document.getElementById('regConfirmPassword').value;
//
//     fetch("http://localhost:8080/api/auth/register", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(data)
//     })
//         .then(res => {
//             if (!res.ok) throw new Error("Registration failed");
//             alert("Registration successful");
//             showPage('loginPage');
//         })
//         .catch(err => alert(err.message));
// }
//
// function login(event) {
//     event.preventDefault();
//     const email = document.getElementById('loginEmail').value;
//     const password = document.getElementById('loginPassword').value;
//
//     fetch("http://localhost:8080/api/auth/login", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(data)
//     })
//         .then(res => res.json())
//         .then(data => {
//             localStorage.setItem("token", data.token);
//             currentUser = data;
//             showPage('dashboardPage');
//         })
//         .catch(() => alert("Invalid credentials"));
// }
//
// function logout() {
//     localStorage.removeItem("token");
//     currentUser = null;
//     showPage('homePage');
//
// }
//
// function loadCrimes() {
//     fetch("http://localhost:8080/api/crimes", {
//         headers: {
//             "Authorization": "Bearer " + localStorage.getItem("token")
//         }
//     })
//         .then(res => res.json())
//         .then(data => {
//             crimes = data;
//             updateDashboard();
//             renderTable();
//         });
// }
//
// function saveCrimes() {
//     localStorage.setItem('crimes', JSON.stringify(crimes));
// }
//
// function submitReport(event) {
//     event.preventDefault();
//     const crime = {
//         type: document.getElementById('crimeType').value,
//         location: document.getElementById('crimeLocation').value,
//         description: document.getElementById('crimeDescription').value
//     };
//
//     fetch("http://localhost:8080/api/crimes", {
//         method: "POST",
//         headers: {
//             "Content-Type": "application/json",
//             "Authorization": "Bearer " + localStorage.getItem("token")
//         },
//         body: JSON.stringify(crime)
//     })
//         .then(res => res.json())
//         .then(() => {
//             alert("Crime reported successfully");
//             closeModal('reportModal');
//             loadCrimes();
//         });
// }
//
// function updateDashboard() {
//     const total = crimes.length;
//     const investigating = crimes.filter(c => c.status === 'investigating').length;
//     const solved = crimes.filter(c => c.status === 'solved').length;
//     const pending = crimes.filter(c => c.status === 'pending').length;
//
//     document.getElementById('totalCases').textContent = total;
//     document.getElementById('investigating').textContent = investigating;
//     document.getElementById('solved').textContent = solved;
//     document.getElementById('pending').textContent = pending;
// }
//
// function renderTable(filter = null) {
//     const tbody = document.getElementById('crimeTableBody');
//     const reportsTbody = document.getElementById('reportsTableBody');
//
//     let filteredCrimes = crimes;
//     if (filter && filter !== 'all') {
//         filteredCrimes = crimes.filter(c => c.status === filter);
//     }
//
//     const tableHTML = filteredCrimes.map(crime => `
//                 <tr>
//                     <td>${crime.caseId}</td>
//                     <td>${crime.type}</td>
//                     <td>${crime.location}</td>
//                     <td>${new Date(crime.dateTime).toLocaleDateString()}</td>
//                     <td><span class="status ${crime.status}">${crime.status.charAt(0).toUpperCase() + crime.status.slice(1)}</span></td>
//                     <td>
//                         <button class="action-btn view" onclick="viewCrime(${crime.id})">View</button>
//                         <button class="action-btn edit" onclick="editCrime(${crime.id})">Edit</button>
//                         <button class="action-btn delete" onclick="deleteCrime(${crime.id})">Delete</button>
//                     </td>
//                 </tr>
//             `).join('');
//
//     const reportsHTML = filteredCrimes.map(crime => `
//                 <tr>
//                     <td>${crime.caseId}</td>
//                     <td>${crime.type}</td>
//                     <td>${crime.location}</td>
//                     <td>${new Date(crime.dateTime).toLocaleDateString()}</td>
//                     <td>${crime.reporter}</td>
//                     <td><span class="status ${crime.status}">${crime.status.charAt(0).toUpperCase() + crime.status.slice(1)}</span></td>
//                     <td>
//                         <button class="action-btn view" onclick="viewCrime(${crime.id})">View</button>
//                         <button class="action-btn edit" onclick="editCrime(${crime.id})">Edit</button>
//                         <button class="action-btn delete" onclick="deleteCrime(${crime.id})">Delete</button>
//                     </td>
//                 </tr>
//             `).join('');
//
//     if (tbody) tbody.innerHTML = tableHTML;
//     if (reportsTbody) reportsTbody.innerHTML = reportsHTML;
// }
//
// function filterByStatus(status) {
//     renderTable(status);
// }
//
// function viewCrime(id) {
//     const crime = crimes.find(c => c.id === id);
//     if (!crime) return;
//
//     const content = `
//                 <div class="detail-row">
//                     <span class="detail-label">Case ID:</span>
//                     <span class="detail-value">${crime.caseId}</span>
//                 </div>
//                 <div class="detail-row">
//                     <span class="detail-label">Crime Type:</span>
//                     <span class="detail-value">${crime.type}</span>
//                 </div>
//                 <div class="detail-row">
//                     <span class="detail-label">Location:</span>
//                     <span class="detail-value">${crime.location}</span>
//                 </div>
//                 <div class="detail-row">
//                     <span class="detail-label">Date & Time:</span>
//                     <span class="detail-value">${new Date(crime.dateTime).toLocaleString()}</span>
//                 </div>
//                 <div class="detail-row">
//                     <span class="detail-label">Status:</span>
//                     <span class="detail-value"><span class="status ${crime.status}">${crime.status.charAt(0).toUpperCase() + crime.status.slice(1)}</span></span>
//                 </div>
//                 <div class="detail-row">
//                     <span class="detail-label">Reporter:</span>
//                     <span class="detail-value">${crime.reporter}</span>
//                 </div>
//                 <div class="detail-row">
//                     <span class="detail-label">Description:</span>
//                     <span class="detail-value">${crime.description}</span>
//                 </div>
//             `;
//
//     document.getElementById('viewContent').innerHTML = content;
//     openModal('viewModal');
// }
//
// function editCrime(id) {
//     const crime = crimes.find(c => c.id === id);
//     if (!crime) return;
//
//     document.getElementById('editId').value = crime.id;
//     document.getElementById('editCrimeType').value = crime.type;
//     document.getElementById('editLocation').value = crime.location;
//     document.getElementById('editDateTime').value = crime.dateTime;
//     document.getElementById('editStatus').value = crime.status;
//     document.getElementById('editDescription').value = crime.description;
//
//     openModal('editModal');
// }
//
// function updateReport(event) {
//     event.preventDefault();
//
//     const id = parseInt(document.getElementById('editId').value);
//     const crimeIndex = crimes.findIndex(c => c.id === id);
//
//     if (crimeIndex !== -1) {
//         crimes[crimeIndex].type = document.getElementById('editCrimeType').value;
//         crimes[crimeIndex].location = document.getElementById('editLocation').value;
//         crimes[crimeIndex].dateTime = document.getElementById('editDateTime').value;
//         crimes[crimeIndex].status = document.getElementById('editStatus').value;
//         crimes[crimeIndex].description = document.getElementById('editDescription').value;
//
//         saveCrimes();
//         alert('Crime report updated successfully!');
//         closeModal('editModal');
//         updateDashboard();
//         renderTable();
//     }
// }
//
// function deleteCrime(id) {
//     if (confirm('Are you sure you want to delete this crime report?')) {
//         crimes = crimes.filter(c => c.id !== id);
//         saveCrimes();
//         alert('Crime report deleted successfully!');
//         updateDashboard();
//         renderTable();
//     }
// }
//
// function searchTable() {
//     const input = document.getElementById('searchInput').value.toLowerCase();
//     const filteredCrimes = crimes.filter(crime =>
//         crime.caseId.toLowerCase().includes(input) ||
//         crime.type.toLowerCase().includes(input) ||
//         crime.location.toLowerCase().includes(input) ||
//         crime.status.toLowerCase().includes(input)
//     );
//
//     const tbody = document.getElementById('crimeTableBody');
//     const tableHTML = filteredCrimes.map(crime => `
//                 <tr>
//                     <td>${crime.caseId}</td>
//                     <td>${crime.type}</td>
//                     <td>${crime.location}</td>
//                     <td>${new Date(crime.dateTime).toLocaleDateString()}</td>
//                     <td><span class="status ${crime.status}">${crime.status.charAt(0).toUpperCase() + crime.status.slice(1)}</span></td>
//                     <td>
//                         <button class="action-btn view" onclick="viewCrime(${crime.id})">View</button>
//                         <button class="action-btn edit" onclick="editCrime(${crime.id})">Edit</button>
//                         <button class="action-btn delete" onclick="deleteCrime(${crime.id})">Delete</button>
//                     </td>
//                 </tr>
//             `).join('');
//
//     tbody.innerHTML = tableHTML;
// }
//
// function openModal(modalId) {
//     document.getElementById(modalId).classList.add('active');
// }
//
// function closeModal(modalId) {
//     document.getElementById(modalId).classList.remove('active');
// }
//
// window.onclick = function (event) {
//     if (event.target.classList.contains('modal')) {
//         event.target.classList.remove('active');
//     }
// }
//
// // Check for existing session on page load
// window.onload = function () {
//     const savedUser = sessionStorage.getItem('currentUser');
//     if (savedUser) {
//         currentUser = JSON.parse(savedUser);
//         loadCrimes();
//         showPage('dashboardPage');
//     }
// }

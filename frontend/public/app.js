// Main Application Logic

let currentView = 'dashboard';
let currentCompanyId = null;
let currentTeamId = null;

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    loadDashboard();
});

// Navigation
function loadDashboard() {
    currentView = 'dashboard';
    updateActiveNav('dashboard');
    renderDashboard();
}

function loadTasks() {
    currentView = 'tasks';
    updateActiveNav('tasks');
    renderTasks();
}

function loadCompanies() {
    currentView = 'companies';
    updateActiveNav('companies');
    renderCompanies();
}

function loadTeams() {
    currentView = 'teams';
    updateActiveNav('teams');
    renderTeams();
}

function loadProfile() {
    currentView = 'profile';
    updateActiveNav('profile');
    renderProfile();
}

function updateActiveNav(page) {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    document.querySelector(`[onclick="load${page.charAt(0).toUpperCase() + page.slice(1)}()"]`).classList.add('active');
}

// Dashboard
function renderDashboard() {
    const content = document.getElementById('content-area');
    content.innerHTML = `
        <div class="dashboard">
            <h2>Dashboard</h2>
            <div class="dashboard-stats">
                <div class="stat-card">
                    <h3>📌 Total Tasks</h3>
                    <p id="total-tasks">Loading...</p>
                </div>
                <div class="stat-card">
                    <h3>✅ Completed</h3>
                    <p id="completed-tasks">Loading...</p>
                </div>
                <div class="stat-card">
                    <h3>🏢 Companies</h3>
                    <p id="total-companies">Loading...</p>
                </div>
                <div class="stat-card">
                    <h3>👥 Teams</h3>
                    <p id="total-teams">Loading...</p>
                </div>
            </div>

            <div class="dashboard-section">
                <h3>Recent Tasks</h3>
                <div id="recent-tasks" class="tasks-list">
                    Loading tasks...
                </div>
            </div>
        </div>
    `;

    loadDashboardData();
}

async function loadDashboardData() {
    try {
        const tasks = await apiClient.getTasks();
        const companies = await apiClient.getCompanies();

        const completedTasks = tasks.filter(t => t.status === 'done').length;

        document.getElementById('total-tasks').textContent = tasks.length;
        document.getElementById('completed-tasks').textContent = completedTasks;
        document.getElementById('total-companies').textContent = companies.length;
        document.getElementById('total-teams').textContent = '0'; // Would need teams endpoint

        const recentTasksHtml = tasks.slice(0, 5).map(task => `
            <div class="task-item">
                <div class="task-header">
                    <h4>${task.title}</h4>
                    <span class="priority ${task.priority}">${task.priority}</span>
                </div>
                <p class="task-status">${task.status}</p>
            </div>
        `).join('');

        document.getElementById('recent-tasks').innerHTML = recentTasksHtml || '<p>No tasks yet</p>';
    } catch (error) {
        console.error('Error loading dashboard:', error);
        document.getElementById('content-area').innerHTML = '<p class="error">Error loading dashboard</p>';
    }
}

// Tasks View
async function renderTasks() {
    const content = document.getElementById('content-area');
    content.innerHTML = `
        <div class="tasks-container">
            <div class="tasks-header">
                <h2>Tasks</h2>
                <button class="btn btn-primary" onclick="showCreateTaskForm()">+ New Task</button>
            </div>

            <div class="tasks-filters">
                <input type="text" id="task-search" placeholder="Search tasks..." onkeyup="filterTasks()">
                <select id="status-filter" onchange="filterTasks()">
                    <option value="">All Status</option>
                    <option value="backlog">Backlog</option>
                    <option value="in_progress">In Progress</option>
                    <option value="review">Review</option>
                    <option value="done">Done</option>
                </select>
                <select id="priority-filter" onchange="filterTasks()">
                    <option value="">All Priority</option>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                </select>
            </div>

            <div id="tasks-list" class="tasks-board">
                Loading tasks...
            </div>

            <div id="create-task-modal" class="modal" style="display: none;">
                <div class="modal-content">
                    <span class="close" onclick="closeCreateTaskForm()">&times;</span>
                    <h3>Create New Task</h3>
                    <form id="create-task-form" onsubmit="handleCreateTask(event)">
                        <input type="text" id="task-title" placeholder="Task Title" required>
                        <textarea id="task-description" placeholder="Description"></textarea>
                        <select id="task-status">
                            <option value="backlog">Backlog</option>
                            <option value="in_progress">In Progress</option>
                            <option value="review">Review</option>
                            <option value="done">Done</option>
                        </select>
                        <select id="task-priority">
                            <option value="low">Low</option>
                            <option value="medium" selected>Medium</option>
                            <option value="high">High</option>
                            <option value="critical">Critical</option>
                        </select>
                        <input type="date" id="task-due-date">
                        <button type="submit" class="btn btn-primary">Create Task</button>
                    </form>
                </div>
            </div>
        </div>
    `;

    loadTasksList();
}

async function loadTasksList() {
    try {
        const tasks = await apiClient.getTasks();
        displayTasks(tasks);
    } catch (error) {
        console.error('Error loading tasks:', error);
        document.getElementById('tasks-list').innerHTML = '<p class="error">Error loading tasks</p>';
    }
}

function displayTasks(tasks) {
    const tasksList = document.getElementById('tasks-list');

    if (tasks.length === 0) {
        tasksList.innerHTML = '<p>No tasks found</p>';
        return;
    }

    const html = tasks.map(task => `
        <div class="task-card" onclick="showTaskDetails('${task.id}')">
            <h4>${task.title}</h4>
            <p class="task-desc">${task.description || 'No description'}</p>
            <div class="task-meta">
                <span class="badge status-${task.status}">${task.status}</span>
                <span class="badge priority-${task.priority}">${task.priority}</span>
                ${task.dueDate ? `<span class="badge">📅 ${new Date(task.dueDate).toLocaleDateString()}</span>` : ''}
            </div>
        </div>
    `).join('');

    tasksList.innerHTML = html;
}

function filterTasks() {
    // Implement filtering logic
    console.log('Filtering tasks...');
    loadTasksList();
}

function showCreateTaskForm() {
    document.getElementById('create-task-modal').style.display = 'block';
}

function closeCreateTaskForm() {
    document.getElementById('create-task-modal').style.display = 'none';
}

async function handleCreateTask(event) {
    event.preventDefault();

    const task = {
        title: document.getElementById('task-title').value,
        description: document.getElementById('task-description').value,
        status: document.getElementById('task-status').value,
        priority: document.getElementById('task-priority').value,
        dueDate: document.getElementById('task-due-date').value,
        companyId: currentCompanyId || '00000000-0000-0000-0000-000000000000',
        createdBy: '00000000-0000-0000-0000-000000000000' // Would be current user
    };

    try {
        await apiClient.createTask(task);
        closeCreateTaskForm();
        loadTasksList();
        alert('Task created successfully!');
    } catch (error) {
        alert('Error creating task: ' + error.message);
    }
}

// Companies View
async function renderCompanies() {
    const content = document.getElementById('content-area');
    content.innerHTML = `
        <div class="companies-container">
            <div class="companies-header">
                <h2>Companies</h2>
                <button class="btn btn-primary" onclick="showCreateCompanyForm()">+ New Company</button>
            </div>
            <div id="companies-list" class="companies-grid">
                Loading companies...
            </div>
        </div>
    `;

    await loadCompaniesList();
}

async function loadCompaniesList() {
    try {
        const companies = await apiClient.getCompanies();
        displayCompanies(companies);
    } catch (error) {
        console.error('Error loading companies:', error);
        document.getElementById('companies-list').innerHTML = '<p class="error">Error loading companies</p>';
    }
}

function displayCompanies(companies) {
    const companiesList = document.getElementById('companies-list');

    if (companies.length === 0) {
        companiesList.innerHTML = '<p>No companies found</p>';
        return;
    }

    const html = companies.map(company => `
        <div class="company-card">
            <h3>${company.name}</h3>
            <p>${company.description || 'No description'}</p>
            <div class="company-actions">
                <button class="btn btn-small" onclick="selectCompany('${company.id}')">Select</button>
                <button class="btn btn-small btn-danger" onclick="deleteCompany('${company.id}')">Delete</button>
            </div>
        </div>
    `).join('');

    companiesList.innerHTML = html;
}

function showCreateCompanyForm() {
    const name = prompt('Company name:');
    if (!name) return;

    const description = prompt('Company description:');

    createCompany(name, description);
}

async function createCompany(name, description) {
    try {
        await apiClient.createCompany({
            name,
            description,
            ownerId: '00000000-0000-0000-0000-000000000000' // Would be current user
        });
        loadCompaniesList();
        alert('Company created successfully!');
    } catch (error) {
        alert('Error creating company: ' + error.message);
    }
}

function selectCompany(id) {
    currentCompanyId = id;
    alert('Company selected: ' + id);
}

async function deleteCompany(id) {
    if (!confirm('Are you sure?')) return;

    try {
        await apiClient.deleteCompany(id);
        loadCompaniesList();
        alert('Company deleted!');
    } catch (error) {
        alert('Error deleting company: ' + error.message);
    }
}

// Teams View
async function renderTeams() {
    const content = document.getElementById('content-area');
    content.innerHTML = `
        <div class="teams-container">
            <h2>Teams</h2>
            <p>Teams management will be implemented here</p>
        </div>
    `;
}

// Profile View
function renderProfile() {
    const content = document.getElementById('content-area');
    content.innerHTML = `
        <div class="profile-container">
            <h2>Profile</h2>
            <div class="profile-card">
                <p><strong>Email:</strong> <span id="user-email">user@example.com</span></p>
                <p><strong>Name:</strong> <span id="user-name">User Name</span></p>
                <p><strong>Member Since:</strong> <span id="user-joined">2024-01-01</span></p>
                <button class="btn btn-primary" onclick="editProfile()">Edit Profile</button>
                <button class="btn btn-danger" onclick="logout()">Logout</button>
            </div>
        </div>
    `;
}

function editProfile() {
    alert('Profile editing will be implemented');
}

function logout() {
    localStorage.removeItem('token');
    alert('Logged out');
    location.reload();
}

function showTaskDetails(id) {
    alert('Task details for ' + id);
}

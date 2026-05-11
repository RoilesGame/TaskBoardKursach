// Main Application Logic

const STATUS_LABELS = {
    backlog: 'Бэклог',
    in_progress: 'В работе',
    review: 'На проверке',
    done: 'Готово'
};

const PRIORITY_LABELS = {
    low: 'Низкий',
    medium: 'Средний',
    high: 'Высокий',
    critical: 'Критический'
};

let currentView = 'dashboard';
let currentCompanyId = null;
let currentTeamId = null;
let tasksCache = [];
let companiesCache = [];
let teamsCache = [];

function getCurrentUserId() {
    return localStorage.getItem('userId');
}

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    if (!getCurrentUserId()) {
        window.location.href = 'login.html';
        return;
    }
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
    const selector = `[onclick="load${page.charAt(0).toUpperCase() + page.slice(1)}()"]`;
    const activeLink = document.querySelector(selector);
    if (activeLink) {
        activeLink.classList.add('active');
    }
}

// Dashboard
function renderDashboard() {
    const content = document.getElementById('content-area');
    content.innerHTML = `
        <div class="dashboard">
            <div class="dashboard-header">
                <div>
                    <h2>Панель управления</h2>
                    <p>Обзор текущего состояния задач, компаний и команд</p>
                </div>
            </div>
            <div class="dashboard-stats">
                <div class="stat-card">
                    <h3>Всего задач</h3>
                    <p id="total-tasks">Загрузка...</p>
                </div>
                <div class="stat-card">
                    <h3>Выполнено</h3>
                    <p id="completed-tasks">Загрузка...</p>
                </div>
                <div class="stat-card">
                    <h3>Компаний</h3>
                    <p id="total-companies">Загрузка...</p>
                </div>
                <div class="stat-card">
                    <h3>Команд</h3>
                    <p id="total-teams">Загрузка...</p>
                </div>
            </div>

            <div class="dashboard-section">
                <h3>Последние задачи</h3>
                <div id="recent-tasks" class="tasks-list">
                    Загрузка задач...
                </div>
            </div>
        </div>
    `;

    loadDashboardData();
}

async function loadDashboardData() {
    try {
        const [tasks, companies, teams] = await Promise.all([
            apiClient.getTasks(),
            apiClient.getCompanies(),
            apiClient.getTeams()
        ]);

        const completedTasks = tasks.filter(t => t.status === 'done').length;

        document.getElementById('total-tasks').textContent = tasks.length;
        document.getElementById('completed-tasks').textContent = completedTasks;
        document.getElementById('total-companies').textContent = companies.length;
        document.getElementById('total-teams').textContent = teams.length;

        const recentTasksHtml = tasks.slice(0, 5).map(task => `
            <div class="task-card small">
                <div class="task-header">
                    <h4>${task.title}</h4>
                    <span class="badge status-${task.status}">${STATUS_LABELS[task.status] || task.status}</span>
                </div>
                <p class="task-desc">${task.description || 'Описание отсутствует'}</p>
                <div class="task-meta">
                    <span class="badge priority-${task.priority}">${PRIORITY_LABELS[task.priority] || task.priority}</span>
                    ${task.dueDate ? `<span class="badge badge-date">${new Date(task.dueDate).toLocaleDateString()}</span>` : ''}
                </div>
            </div>
        `).join('');

        document.getElementById('recent-tasks').innerHTML = recentTasksHtml || '<p>Задач пока нет</p>';
    } catch (error) {
        console.error('Error loading dashboard:', error);
        document.getElementById('content-area').innerHTML = '<p class="error">Ошибка загрузки панели управления</p>';
    }
}

// Tasks View
async function renderTasks() {
    const content = document.getElementById('content-area');
    content.innerHTML = `
        <div class="tasks-container">
            <div class="tasks-header">
                <div>
                    <h2>Задачи</h2>
                    <p>Создавайте, фильтруйте и отслеживайте рабочие задачи</p>
                </div>
                <button class="btn btn-primary" onclick="showCreateTaskForm()">+ Новая задача</button>
            </div>

            <div class="tasks-filters">
                <input type="text" id="task-search" placeholder="Поиск задач..." onkeyup="filterTasks()">
                <select id="status-filter" onchange="filterTasks()">
                    <option value="">Все статусы</option>
                    <option value="backlog">Бэклог</option>
                    <option value="in_progress">В работе</option>
                    <option value="review">На проверке</option>
                    <option value="done">Готово</option>
                </select>
                <select id="priority-filter" onchange="filterTasks()">
                    <option value="">Все приоритеты</option>
                    <option value="low">Низкий</option>
                    <option value="medium">Средний</option>
                    <option value="high">Высокий</option>
                    <option value="critical">Критический</option>
                </select>
            </div>

            <div id="tasks-list" class="tasks-board">
                Загрузка задач...
            </div>

            <div id="create-task-modal" class="modal" style="display: none;">
                <div class="modal-content">
                    <span class="close" onclick="closeCreateTaskForm()">&times;</span>
                    <h3>Новая задача</h3>
                    <form id="create-task-form" onsubmit="handleCreateTask(event)">
                        <input type="text" id="task-title" placeholder="Название задачи" required>
                        <textarea id="task-description" placeholder="Описание задачи"></textarea>
                        <select id="task-status">
                            <option value="backlog">Бэклог</option>
                            <option value="in_progress">В работе</option>
                            <option value="review">На проверке</option>
                            <option value="done">Готово</option>
                        </select>
                        <select id="task-priority">
                            <option value="low">Низкий</option>
                            <option value="medium" selected>Средний</option>
                            <option value="high">Высокий</option>
                            <option value="critical">Критический</option>
                        </select>
                        <input type="date" id="task-due-date">
                        <button type="submit" class="btn btn-primary">Сохранить</button>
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
        tasksCache = tasks;
        displayTasks(tasksCache);
    } catch (error) {
        console.error('Error loading tasks:', error);
        document.getElementById('tasks-list').innerHTML = '<p class="error">Ошибка загрузки задач</p>';
    }
}

function displayTasks(tasks) {
    const tasksList = document.getElementById('tasks-list');

    if (tasks.length === 0) {
        tasksList.innerHTML = '<p>Задачи не найдены</p>';
        return;
    }

    const html = tasks.map(task => `
        <div class="task-card" onclick="showTaskDetails('${task.id}')">
            <h4>${task.title}</h4>
            <p class="task-desc">${task.description || 'Описание отсутствует'}</p>
            <div class="task-meta">
                <span class="badge status-${task.status}">${STATUS_LABELS[task.status] || task.status}</span>
                <span class="badge priority-${task.priority}">${PRIORITY_LABELS[task.priority] || task.priority}</span>
                ${task.dueDate ? `<span class="badge badge-date">${new Date(task.dueDate).toLocaleDateString()}</span>` : ''}
            </div>
        </div>
    `).join('');

    tasksList.innerHTML = html;
}

function filterTasks() {
    const search = document.getElementById('task-search').value.toLowerCase();
    const status = document.getElementById('status-filter').value;
    const priority = document.getElementById('priority-filter').value;

    const filtered = tasksCache.filter(task => {
        const matchesSearch = task.title.toLowerCase().includes(search) || (task.description || '').toLowerCase().includes(search);
        const matchesStatus = !status || task.status === status;
        const matchesPriority = !priority || task.priority === priority;
        return matchesSearch && matchesStatus && matchesPriority;
    });

    displayTasks(filtered);
}

function showCreateTaskForm() {
    document.getElementById('create-task-modal').style.display = 'block';
}

function closeCreateTaskForm() {
    document.getElementById('create-task-modal').style.display = 'none';
}

async function handleCreateTask(event) {
    event.preventDefault();

    if (!currentCompanyId) {
        Toast.warning('Сначала выберите или создайте компанию на вкладке «Компании».');
        return;
    }

    const uid = getCurrentUserId() || '00000000-0000-0000-0000-000000000000';
    const task = {
        title: document.getElementById('task-title').value,
        description: document.getElementById('task-description').value,
        status: document.getElementById('task-status').value,
        priority: document.getElementById('task-priority').value,
        dueDate: document.getElementById('task-due-date').value || null,
        companyId: currentCompanyId,
        createdBy: uid
    };

    try {
        await apiClient.createTask(task);
        closeCreateTaskForm();
        loadTasksList();
        Toast.success('Задача создана.');
    } catch (error) {
        Toast.error('Не удалось создать задачу: ' + error.message);
    }
}

// Companies View
async function renderCompanies() {
    const content = document.getElementById('content-area');
    content.innerHTML = `
        <div class="companies-container">
            <div class="companies-header">
                <div>
                    <h2>Компании</h2>
                    <p>Список организаций и управление доступом</p>
                </div>
                <button class="btn btn-primary" onclick="showCreateCompanyForm()">+ Новая компания</button>
            </div>
            <div id="companies-list" class="companies-grid">
                Загрузка компаний...
            </div>
        </div>
    `;

    await loadCompaniesList();
}

async function loadCompaniesList() {
    try {
        const companies = await apiClient.getCompanies();
        companiesCache = companies;
        displayCompanies(companies);
    } catch (error) {
        console.error('Error loading companies:', error);
        document.getElementById('companies-list').innerHTML = '<p class="error">Ошибка загрузки компаний</p>';
    }
}

function displayCompanies(companies) {
    const companiesList = document.getElementById('companies-list');

    if (companies.length === 0) {
        companiesList.innerHTML = '<p>Компании не найдены</p>';
        return;
    }

    const html = companies.map(company => `
        <div class="company-card">
            <h3>${company.name}</h3>
            <p>${company.description || 'Описание отсутствует'}</p>
            <div class="company-actions">
                <button class="btn btn-small" onclick="selectCompany('${company.id}')">Выбрать</button>
                <button class="btn btn-small btn-danger" onclick="deleteCompany('${company.id}')">Удалить</button>
            </div>
        </div>
    `).join('');

    companiesList.innerHTML = html;
}

async function showCreateCompanyForm() {
    const name = await promptDialog({
        title: 'Новая компания',
        label: 'Название',
        placeholder: 'Например, ООО Ромашка',
        okText: 'Далее'
    });
    if (name === null || !name) return;

    const description = await promptDialog({
        title: 'Описание компании',
        label: 'Описание (необязательно)',
        placeholder: 'Кратко о компании',
        multiline: true,
        okText: 'Создать'
    });
    if (description === null) return;

    createCompany(name, description);
}

async function createCompany(name, description) {
    try {
        const uid = getCurrentUserId() || '00000000-0000-0000-0000-000000000000';
        await apiClient.createCompany({
            name,
            description,
            ownerId: uid
        });
        loadCompaniesList();
        Toast.success('Компания создана.');
    } catch (error) {
        Toast.error('Не удалось создать компанию: ' + error.message);
    }
}

function selectCompany(id) {
    currentCompanyId = id;
    Toast.success('Компания выбрана для задач и команд.');
}

async function deleteCompany(id) {
    const ok = await confirmDialog('Удалить компанию и связанные данные? Это действие нельзя отменить.', {
        title: 'Удаление компании',
        okText: 'Удалить',
        cancelText: 'Отмена'
    });
    if (!ok) return;

    try {
        await apiClient.deleteCompany(id);
        loadCompaniesList();
        Toast.success('Компания удалена.');
    } catch (error) {
        Toast.error('Не удалось удалить компанию: ' + error.message);
    }
}

// Teams View
async function renderTeams() {
    const content = document.getElementById('content-area');
    content.innerHTML = `
        <div class="teams-container">
            <div class="teams-header">
                <div>
                    <h2>Команды</h2>
                    <p>Список команд и распределение по компаниям</p>
                </div>
                <button class="btn btn-primary" onclick="showCreateTeamForm()">+ Новая команда</button>
            </div>
            <div id="teams-list" class="teams-grid">
                Загрузка команд...
            </div>
        </div>
    `;

    await loadTeamsList();
}

async function loadTeamsList() {
    try {
        const [teams, companies] = await Promise.all([apiClient.getTeams(), apiClient.getCompanies()]);
        teamsCache = teams;
        companiesCache = companies;
        displayTeams(teams, companies);
    } catch (error) {
        console.error('Error loading teams:', error);
        document.getElementById('teams-list').innerHTML = '<p class="error">Ошибка загрузки команд</p>';
    }
}

function displayTeams(teams, companies) {
    const teamsList = document.getElementById('teams-list');

    if (teams.length === 0) {
        teamsList.innerHTML = '<p>Команды не найдены</p>';
        return;
    }

    const companyMap = companies.reduce((acc, company) => {
        acc[company.id] = company.name;
        return acc;
    }, {});

    const html = teams.map(team => `
        <div class="team-card">
            <div class="team-header">
                <div>
                    <h3>${team.name}</h3>
                    <span class="team-company">${companyMap[team.companyId] || 'Без компании'}</span>
                </div>
                <div class="company-actions">
                    <button class="btn btn-small" onclick="selectTeam('${team.id}')">Выбрать</button>
                    <button class="btn btn-small btn-danger" onclick="deleteTeam('${team.id}')">Удалить</button>
                </div>
            </div>
            <p>${team.description || 'Описание отсутствует'}</p>
        </div>
    `).join('');

    teamsList.innerHTML = html;
}

async function showCreateTeamForm() {
    if (!currentCompanyId) {
        Toast.warning('Сначала выберите компанию на вкладке «Компании».');
        return;
    }

    const name = await promptDialog({
        title: 'Новая команда',
        label: 'Название команды',
        placeholder: 'Например, Разработка',
        okText: 'Создать'
    });
    if (name === null || !name) return;

    createTeam(name, currentCompanyId);
}

async function createTeam(name, companyId) {
    if (!companyId) {
        Toast.warning('Сначала выберите компанию.');
        return;
    }

    try {
        const uid = getCurrentUserId() || '00000000-0000-0000-0000-000000000000';
        await apiClient.createTeam({
            name,
            description: '',
            companyId: companyId,
            createdBy: uid
        });
        loadTeamsList();
        Toast.success('Команда создана.');
    } catch (error) {
        Toast.error('Не удалось создать команду: ' + error.message);
    }
}


function selectTeam(id) {
    currentTeamId = id;
    Toast.success('Команда выбрана.');
}

async function deleteTeam(id) {
    const ok = await confirmDialog('Удалить команду? Это действие нельзя отменить.', {
        title: 'Удаление команды',
        okText: 'Удалить',
        cancelText: 'Отмена'
    });
    if (!ok) return;

    try {
        await apiClient.deleteTeam(id);
        loadTeamsList();
        Toast.success('Команда удалена.');
    } catch (error) {
        Toast.error('Не удалось удалить команду: ' + error.message);
    }
}

// Profile View
async function renderProfile() {
    const content = document.getElementById('content-area');
    const email = localStorage.getItem('userEmail') || '—';
    const name = localStorage.getItem('userFullName') || '—';

    content.innerHTML = `
        <div class="profile-container">
            <h2>Профиль</h2>
            <div class="profile-card">
                <p><strong>Email:</strong> <span id="user-email">${escapeHtml(email)}</span></p>
                <p><strong>Имя:</strong> <span id="user-name">${escapeHtml(name)}</span></p>
                <p><strong>ID:</strong> <span id="user-id" class="muted">${escapeHtml(getCurrentUserId() || '—')}</span></p>
                <p id="user-avatar-row" style="display:none"><strong>Аватар:</strong> <span id="user-avatar"></span></p>
                <button class="btn btn-primary" onclick="editProfile()">Редактировать</button>
                <button class="btn btn-danger" onclick="logout()">Выйти</button>
            </div>
        </div>
    `;

    const uid = getCurrentUserId();
    if (!uid) return;

    try {
        const me = await apiClient.getCurrentUser(uid);
        document.getElementById('user-email').textContent = me.email || email;
        document.getElementById('user-name').textContent = me.fullName || name;
        if (me.avatarUrl) {
            const row = document.getElementById('user-avatar-row');
            row.style.display = 'block';
            document.getElementById('user-avatar').textContent = me.avatarUrl;
        }
    } catch (e) {
        console.warn('Не удалось обновить профиль с сервера:', e);
    }
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function editProfile() {
    Toast.info('Редактирование профиля скоро будет доступно.');
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userFullName');
    window.location.href = 'login.html';
}

function showTaskDetails(id) {
    Toast.info('Карточка задачи: ' + id + ' (детальный просмотр в разработке).');
}

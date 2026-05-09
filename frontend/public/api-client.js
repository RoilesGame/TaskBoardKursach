// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';

class ApiClient {
    constructor(baseUrl = API_BASE_URL) {
        this.baseUrl = baseUrl;
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseUrl}${endpoint}`;
        const defaultOptions = {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
        };

        try {
            const response = await fetch(url, { ...defaultOptions, ...options });

            if (!response.ok) {
                throw new Error(`API Error: ${response.status} ${response.statusText}`);
            }

            if (response.status === 204) {
                return null;
            }

            return await response.json();
        } catch (error) {
            console.error('API Request Error:', error);
            throw error;
        }
    }

    // Tasks
    async getTasks(companyId = null, teamId = null) {
        let endpoint = '/tasks';
        const params = new URLSearchParams();
        if (companyId) params.append('companyId', companyId);
        if (teamId) params.append('teamId', teamId);

        if (params.toString()) {
            endpoint += '?' + params.toString();
        }

        return this.request(endpoint);
    }

    async getTask(id) {
        return this.request(`/tasks/${id}`);
    }

    async createTask(task) {
        return this.request('/tasks', {
            method: 'POST',
            body: JSON.stringify(task)
        });
    }

    async updateTask(id, task) {
        return this.request(`/tasks/${id}`, {
            method: 'PUT',
            body: JSON.stringify(task)
        });
    }

    async deleteTask(id) {
        return this.request(`/tasks/${id}`, {
            method: 'DELETE'
        });
    }

    // Companies
    async getCompanies() {
        return this.request('/companies');
    }

    async getCompany(id) {
        return this.request(`/companies/${id}`);
    }

    async createCompany(company) {
        return this.request('/companies', {
            method: 'POST',
            body: JSON.stringify(company)
        });
    }

    async updateCompany(id, company) {
        return this.request(`/companies/${id}`, {
            method: 'PUT',
            body: JSON.stringify(company)
        });
    }

    async deleteCompany(id) {
        return this.request(`/companies/${id}`, {
            method: 'DELETE'
        });
    }
}

// Export for use in other files
const apiClient = new ApiClient();

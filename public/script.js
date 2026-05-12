// public/script.js

const state = {
    isLogin: true,
    token: localStorage.getItem('token'),
    user: JSON.parse(localStorage.getItem('user')),
    tasks: [],
    filter: 'all',
    search: ''
};

// DOM Elements
const authView = document.getElementById('auth-view');
const dashboardView = document.getElementById('dashboard-view');
const authForm = document.getElementById('auth-form');
const authTitle = document.getElementById('auth-title');
const authSubtitle = document.getElementById('auth-subtitle');
const authBtn = document.getElementById('auth-btn');
const toggleAuth = document.getElementById('toggle-auth');
const switchText = document.getElementById('switch-text');
const userEmail = document.getElementById('user-email');
const logoutBtn = document.getElementById('logout-btn');
const taskForm = document.getElementById('task-form');
const taskList = document.getElementById('task-list');
const searchInput = document.getElementById('search-input');
const filterBtns = document.querySelectorAll('.filter-btn');
const toast = document.getElementById('toast');

// Initialize
function init() {
    if (state.token) {
        showDashboard();
    } else {
        showAuth();
    }
}

// UI Transitions
function showAuth() {
    authView.classList.remove('hidden');
    dashboardView.classList.add('hidden');
}

function showDashboard() {
    authView.classList.add('hidden');
    dashboardView.classList.remove('hidden');
    userEmail.textContent = state.user.email;
    fetchTasks();
}

function showToast(message, isError = false) {
    toast.textContent = message;
    toast.style.background = isError ? 'var(--danger)' : 'var(--primary)';
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

// Auth Logic
toggleAuth.addEventListener('click', () => {
    state.isLogin = !state.isLogin;
    authTitle.textContent = state.isLogin ? 'Welcome Back' : 'Create Account';
    authSubtitle.textContent = state.isLogin ? 'Login to manage your tasks' : 'Join us to stay organized';
    authBtn.textContent = state.isLogin ? 'Sign In' : 'Get Started';
    switchText.innerHTML = state.isLogin 
        ? 'Don\'t have an account? <span id="toggle-auth">Create one</span>'
        : 'Already have an account? <span id="toggle-auth">Sign In</span>';
    
    // Re-attach listener because we replaced the innerHTML
    document.getElementById('toggle-auth').addEventListener('click', arguments.callee);
});

authForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const endpoint = state.isLogin ? '/api/auth/login' : '/api/auth/register';

    try {
        const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();

        if (res.ok) {
            if (state.isLogin) {
                state.token = data.token;
                state.user = data.user;
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                showDashboard();
                showToast('Welcome back!');
            } else {
                state.isLogin = true;
                toggleAuth.click();
                showToast('Account created! Please login.');
            }
        } else {
            showToast(data.message || 'Authentication failed', true);
        }
    } catch (err) {
        showToast('Server error', true);
    }
});

logoutBtn.addEventListener('click', () => {
    state.token = null;
    state.user = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    showAuth();
});

// Task Logic
async function fetchTasks() {
    let url = `/api/tasks?search=${state.search}`;
    if (state.filter !== 'all') {
        url += `&completed=${state.filter === 'completed'}`;
    }

    try {
        const res = await fetch(url, {
            headers: { 'Authorization': `Bearer ${state.token}` }
        });
        const data = await res.json();
        if (res.ok) {
            state.tasks = data.data;
            renderTasks();
        } else if (res.status === 401) {
            logoutBtn.click();
        }
    } catch (err) {
        showToast('Failed to fetch tasks', true);
    }
}

function renderTasks() {
    if (state.tasks.length === 0) {
        taskList.innerHTML = '<p class="subtitle">No tasks found. Add one above!</p>';
        return;
    }

    taskList.innerHTML = state.tasks.map(task => `
        <div class="task-item">
            <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} onchange="toggleTask('${task.id}')">
            <div class="task-content">
                <div class="task-title ${task.completed ? 'completed' : ''}">${task.title}</div>
                ${task.description ? `<div class="task-desc">${task.description}</div>` : ''}
            </div>
            <button class="delete-task" onclick="deleteTask('${task.id}')">
                <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
            </button>
        </div>
    `).join('');
}

taskForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('task-title').value;
    
    try {
        const res = await fetch('/api/tasks', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${state.token}`
            },
            body: JSON.stringify({ title })
        });
        if (res.ok) {
            document.getElementById('task-title').value = '';
            fetchTasks();
            showToast('Task added');
        }
    } catch (err) {
        showToast('Failed to add task', true);
    }
});

window.toggleTask = async (id) => {
    try {
        const res = await fetch(`/api/tasks/${id}/complete`, {
            method: 'PATCH',
            headers: { 'Authorization': `Bearer ${state.token}` }
        });
        if (res.ok) fetchTasks();
    } catch (err) {
        showToast('Update failed', true);
    }
};

window.deleteTask = async (id) => {
    if (!confirm('Are you sure?')) return;
    try {
        const res = await fetch(`/api/tasks/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${state.token}` }
        });
        if (res.ok) {
            fetchTasks();
            showToast('Task deleted');
        }
    } catch (err) {
        showToast('Delete failed', true);
    }
};

// Controls
searchInput.addEventListener('input', (e) => {
    state.search = e.target.value;
    fetchTasks();
});

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.filter = btn.dataset.filter;
        fetchTasks();
    });
});

init();

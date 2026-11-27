/**
 * UserPulse - Enterprise User Management System
 * Vanilla JavaScript Frontend Architecture using Fetch API
 */

// Global State
let allUsers = [];
let pendingDeleteId = null;

// DOM Elements
const userForm = document.getElementById('userForm');
const formTitle = document.getElementById('formTitle');
const formSubtitle = document.getElementById('formSubtitle');
const formModeBadge = document.getElementById('formModeBadge');
const submitBtnText = document.getElementById('submitBtnText');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancelBtn');

const userIdInput = document.getElementById('userId');
const nameInput = document.getElementById('userName');
const emailInput = document.getElementById('userEmail');
const phoneInput = document.getElementById('userPhone');

const nameError = document.getElementById('nameError');
const emailError = document.getElementById('emailError');
const phoneError = document.getElementById('phoneError');

const usersTableBody = document.getElementById('usersTableBody');
const tableLoading = document.getElementById('tableLoading');
const tableEmpty = document.getElementById('tableEmpty');
const recordCountInfo = document.getElementById('recordCountInfo');
const statTotalUsers = document.getElementById('statTotalUsers');

const searchInput = document.getElementById('searchInput');
const clearSearchBtn = document.getElementById('clearSearchBtn');
const refreshBtn = document.getElementById('refreshBtn');

const deleteModal = document.getElementById('deleteModal');
const deleteTargetName = document.getElementById('deleteTargetName');
const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
const toastContainer = document.getElementById('toastContainer');

const apiStatusBadge = document.getElementById('apiStatusBadge');
const apiStatusText = document.getElementById('apiStatusText');

const API_BASE_URL = '/api/users';

// Initialize application on DOM ready
document.addEventListener('DOMContentLoaded', () => {
    loadUsers();
    setupEventListeners();
});

/**
 * Register all event listeners
 */
function setupEventListeners() {
    // Form submission
    userForm.addEventListener('submit', handleFormSubmit);

    // Cancel edit mode
    cancelBtn.addEventListener('click', resetForm);

    // Search input
    searchInput.addEventListener('input', handleSearch);
    clearSearchBtn.addEventListener('click', () => {
        searchInput.value = '';
        clearSearchBtn.classList.add('hidden');
        renderUsersTable(allUsers);
    });

    // Refresh button
    refreshBtn.addEventListener('click', () => {
        loadUsers(true);
    });

    // Modal delete confirmation actions
    cancelDeleteBtn.addEventListener('click', closeDeleteModal);
    confirmDeleteBtn.addEventListener('click', executeDelete);
    deleteModal.addEventListener('click', (e) => {
        if (e.target === deleteModal) closeDeleteModal();
    });

    // Real-time input validation clearers
    nameInput.addEventListener('input', () => clearFieldError(nameInput, nameError));
    emailInput.addEventListener('input', () => clearFieldError(emailInput, emailError));
    phoneInput.addEventListener('input', () => {
        // Only allow digits
        phoneInput.value = phoneInput.value.replace(/\D/g, '');
        clearFieldError(phoneInput, phoneError);
    });
}

/**
 * Fetch all users from Spring Boot REST API: GET /api/users
 */
async function loadUsers(showToastOnSuccess = false) {
    showTableState('loading');
    try {
        const response = await fetch(API_BASE_URL);
        if (!response.ok) {
            throw new Error(`Server returned HTTP ${response.status}`);
        }
        allUsers = await response.json();
        updateSystemStatus(true);
        renderUsersTable(allUsers);
        updateStats();

        if (showToastOnSuccess) {
            showToast('User list refreshed successfully', 'info');
        }
    } catch (err) {
        console.error('Error fetching users:', err);
        updateSystemStatus(false);
        showTableState('empty');
        showToast('Could not connect to backend server. Make sure Spring Boot is running.', 'error');
    }
}

/**
 * Handle Add or Update form submission
 */
async function handleFormSubmit(e) {
    e.preventDefault();

    const id = userIdInput.value.trim();
    const isEditMode = Boolean(id);

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const phone = phoneInput.value.trim();

    // Client-side validations
    if (!validateForm(name, email, phone, isEditMode ? Number(id) : null)) {
        return;
    }

    const payload = { name, email, phone };
    const url = isEditMode ? `${API_BASE_URL}/${id}` : API_BASE_URL;
    const method = isEditMode ? 'PUT' : 'POST';

    setFormLoading(true);

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (!response.ok) {
            handleApiError(response.status, data);
            return;
        }

        showToast(
            isEditMode ? `User "${data.name}" updated successfully` : `User "${data.name}" added successfully`,
            'success'
        );

        resetForm();
        await loadUsers();
    } catch (err) {
        console.error('API submission error:', err);
        showToast('Network error: Unable to communicate with the server.', 'error');
    } finally {
        setFormLoading(false);
    }
}

/**
 * Validate form inputs
 */
function validateForm(name, email, phone, currentUserId = null) {
    let isValid = true;

    // Validate Name
    if (!name) {
        setFieldError(nameInput, nameError, 'Name cannot be empty');
        isValid = false;
    } else if (name.length < 2 || name.length > 100) {
        setFieldError(nameInput, nameError, 'Name must be between 2 and 100 characters');
        isValid = false;
    }

    // Validate Email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
        setFieldError(emailInput, emailError, 'Email cannot be empty');
        isValid = false;
    } else if (!emailRegex.test(email)) {
        setFieldError(emailInput, emailError, 'Email must have a valid email format (e.g. user@example.com)');
        isValid = false;
    } else {
        // Prevent duplicate email check on client side
        const duplicate = allUsers.find(
            u => u.email.toLowerCase() === email.toLowerCase() && u.id !== currentUserId
        );
        if (duplicate) {
            setFieldError(emailInput, emailError, 'This email address is already registered');
            isValid = false;
        }
    }

    // Validate Phone number: exactly 10 digits
    const phoneRegex = /^[0-9]{10}$/;
    if (!phone) {
        setFieldError(phoneInput, phoneError, 'Phone number cannot be empty');
        isValid = false;
    } else if (!phoneRegex.test(phone)) {
        setFieldError(phoneInput, phoneError, 'Phone number must contain exactly 10 digits');
        isValid = false;
    }

    return isValid;
}

/**
 * Handle API error responses from GlobalExceptionHandler
 */
function handleApiError(status, data) {
    if (status === 400 && data.validationErrors) {
        // Map field validation errors
        for (const [field, msg] of Object.entries(data.validationErrors)) {
            if (field === 'name') setFieldError(nameInput, nameError, msg);
            if (field === 'email') setFieldError(emailInput, emailError, msg);
            if (field === 'phone') setFieldError(phoneInput, phoneError, msg);
        }
        showToast('Please fix the validation errors below', 'error');
    } else if (status === 409) {
        setFieldError(emailInput, emailError, data.message || 'Email already exists');
        showToast(data.message || 'Duplicate email detected', 'error');
    } else {
        showToast(data.message || 'An unexpected error occurred', 'error');
    }
}

/**
 * Render users list in the table
 */
function renderUsersTable(users) {
    usersTableBody.innerHTML = '';

    if (!users || users.length === 0) {
        showTableState('empty');
        recordCountInfo.textContent = 'Showing 0 users';
        return;
    }

    showTableState('table');
    recordCountInfo.textContent = `Showing ${users.length} of ${allUsers.length} total users`;

    users.forEach(user => {
        const tr = document.createElement('tr');

        // Extract initials for avatar
        const initials = user.name
            .split(' ')
            .filter(Boolean)
            .map(n => n[0].toUpperCase())
            .slice(0, 2)
            .join('') || 'U';

        tr.innerHTML = `
            <td>
                <span class="id-badge">#${user.id}</span>
            </td>
            <td>
                <div class="user-cell">
                    <div class="avatar">${escapeHtml(initials)}</div>
                    <div>
                        <div class="user-name">${escapeHtml(user.name)}</div>
                    </div>
                </div>
            </td>
            <td>
                <span class="user-email">${escapeHtml(user.email)}</span>
            </td>
            <td>
                <span>${escapeHtml(user.phone)}</span>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="btn-action-edit" onclick="startEditUser(${user.id})" title="Edit user">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                        Edit
                    </button>
                    <button class="btn-action-delete" onclick="promptDeleteUser(${user.id}, '${escapeQuotes(user.name)}')" title="Delete user">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                        Delete
                    </button>
                </div>
            </td>
        `;
        usersTableBody.appendChild(tr);
    });
}

/**
 * Load existing user details into the form for editing: GET /api/users/{id}
 */
window.startEditUser = async function(id) {
    try {
        const response = await fetch(`${API_BASE_URL}/${id}`);
        if (!response.ok) {
            throw new Error(`Failed to load user with ID ${id}`);
        }
        const user = await response.json();

        // Populate form inputs
        userIdInput.value = user.id;
        nameInput.value = user.name;
        emailInput.value = user.email;
        phoneInput.value = user.phone;

        // Switch form UI to Edit Mode
        formTitle.textContent = 'Edit User Details';
        formSubtitle.textContent = `Updating record for User #${user.id}`;
        formModeBadge.textContent = 'Edit Mode';
        formModeBadge.classList.add('edit-mode');
        submitBtnText.textContent = 'Save Changes';
        cancelBtn.classList.remove('hidden');

        // Scroll to form smoothly
        userForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
        nameInput.focus();

        clearAllFieldErrors();
    } catch (err) {
        console.error('Error loading user for edit:', err);
        showToast('Could not load user details', 'error');
    }
};

/**
 * Reset form back to Add User (Create Mode)
 */
function resetForm() {
    userForm.reset();
    userIdInput.value = '';
    formTitle.textContent = 'Add New User';
    formSubtitle.textContent = 'Enter user details below.';
    formModeBadge.textContent = 'Create Mode';
    formModeBadge.classList.remove('edit-mode');
    submitBtnText.textContent = 'Add User';
    cancelBtn.classList.add('hidden');
    clearAllFieldErrors();
}

/**
 * Open confirmation modal before deleting
 */
window.promptDeleteUser = function(id, name) {
    pendingDeleteId = id;
    deleteTargetName.textContent = name ? `"${name}"` : `User #${id}`;
    deleteModal.classList.remove('hidden');
};

function closeDeleteModal() {
    pendingDeleteId = null;
    deleteModal.classList.add('hidden');
}

/**
 * Execute user deletion: DELETE /api/users/{id}
 */
async function executeDelete() {
    if (!pendingDeleteId) return;

    const id = pendingDeleteId;
    closeDeleteModal();

    try {
        const response = await fetch(`${API_BASE_URL}/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            const data = await response.json().catch(() => ({}));
            throw new Error(data.message || 'Failed to delete user');
        }

        showToast('User has been deleted successfully', 'success');

        // If user being edited was deleted, reset the form
        if (userIdInput.value === String(id)) {
            resetForm();
        }

        await loadUsers();
    } catch (err) {
        console.error('Error during deletion:', err);
        showToast(err.message || 'Failed to delete user', 'error');
    }
}

/**
 * Instant client-side search filtering
 */
function handleSearch() {
    const query = searchInput.value.trim().toLowerCase();

    if (query) {
        clearSearchBtn.classList.remove('hidden');
    } else {
        clearSearchBtn.classList.add('hidden');
    }

    const filtered = allUsers.filter(user => {
        return (
            user.name.toLowerCase().includes(query) ||
            user.email.toLowerCase().includes(query) ||
            user.phone.toLowerCase().includes(query) ||
            String(user.id).includes(query)
        );
    });

    renderUsersTable(filtered);
}

/**
 * Update top metric stat numbers
 */
function updateStats() {
    statTotalUsers.textContent = allUsers.length;
}

/**
 * Set and clear field validation errors
 */
function setFieldError(input, errorSpan, message) {
    input.classList.add('is-invalid');
    errorSpan.textContent = message;
}

function clearFieldError(input, errorSpan) {
    input.classList.remove('is-invalid');
    errorSpan.textContent = '';
}

function clearAllFieldErrors() {
    clearFieldError(nameInput, nameError);
    clearFieldError(emailInput, emailError);
    clearFieldError(phoneInput, phoneError);
}

/**
 * Set form loading state during submit
 */
function setFormLoading(isLoading) {
    submitBtn.disabled = isLoading;
    cancelBtn.disabled = isLoading;
    if (isLoading) {
        submitBtnText.textContent = 'Processing...';
    } else {
        submitBtnText.textContent = userIdInput.value ? 'Save Changes' : 'Add User';
    }
}

/**
 * Control table state (loading / empty / table)
 */
function showTableState(state) {
    if (state === 'loading') {
        tableLoading.classList.remove('hidden');
        tableEmpty.classList.add('hidden');
    } else if (state === 'empty') {
        tableLoading.classList.add('hidden');
        tableEmpty.classList.remove('hidden');
    } else {
        tableLoading.classList.add('hidden');
        tableEmpty.classList.add('hidden');
    }
}

/**
 * Update navbar API connection status badge
 */
function updateSystemStatus(isOnline) {
    const indicator = apiStatusBadge.querySelector('.status-indicator');
    if (isOnline) {
        indicator.className = 'status-indicator online';
        apiStatusText.textContent = 'System Online';
    } else {
        indicator.className = 'status-indicator offline';
        apiStatusText.textContent = 'Backend Offline';
    }
}

/**
 * Toast alert notification
 */
function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    let iconSvg = '';
    if (type === 'success') {
        iconSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
    } else if (type === 'error') {
        iconSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`;
    } else {
        iconSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4f46e5" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`;
    }

    toast.innerHTML = `
        ${iconSvg}
        <div class="toast-message">${escapeHtml(message)}</div>
        <button class="toast-close" onclick="this.parentElement.remove()">&times;</button>
    `;

    toastContainer.appendChild(toast);

    setTimeout(() => {
        if (toast.parentElement) {
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(-10px)';
            setTimeout(() => toast.remove(), 250);
        }
    }, 4000);
}

function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function escapeQuotes(str) {
    if (!str) return '';
    return String(str).replace(/'/g, "\\'").replace(/"/g, '&quot;');
}

// Application data structure
let applications = [];
let editingId = null;

// DOM Elements
const form = document.getElementById('applicationForm');
const tableBody = document.getElementById('tableBody');
const emptyState = document.getElementById('emptyState');
const formTitle = document.getElementById('formTitle');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancelBtn');

// Dashboard elements
const totalCount = document.getElementById('totalCount');
const pendingCount = document.getElementById('pendingCount');
const acceptedCount = document.getElementById('acceptedCount');
const rejectedCount = document.getElementById('rejectedCount');

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    loadApplications();
    renderTable();
    updateDashboard();
    
    // Set default date to today
    document.getElementById('dateApplied').valueAsDate = new Date();
});

// Load applications from localStorage
function loadApplications() {
    const stored = localStorage.getItem('internshipApplications');
    if (stored) {
        applications = JSON.parse(stored);
    }
}

// Save applications to localStorage
function saveApplications() {
    localStorage.setItem('internshipApplications', JSON.stringify(applications));
}

// Form submission handler
form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const companyName = document.getElementById('companyName').value.trim();
    const position = document.getElementById('position').value.trim();
    const dateApplied = document.getElementById('dateApplied').value;
    const status = document.getElementById('status').value;
    const notes = document.getElementById('notes').value.trim();
    
    if (editingId !== null) {
        // Update existing application
        const index = applications.findIndex(app => app.id === editingId);
        if (index !== -1) {
            applications[index] = {
                id: editingId,
                companyName,
                position,
                dateApplied,
                status,
                notes
            };
        }
        editingId = null;
        submitBtn.textContent = 'Add Application';
        formTitle.textContent = 'Add New Application';
        cancelBtn.style.display = 'none';
    } else {
        // Add new application
        const newApplication = {
            id: Date.now().toString(),
            companyName,
            position,
            dateApplied,
            status,
            notes
        };
        applications.push(newApplication);
    }
    
    saveApplications();
    renderTable();
    updateDashboard();
    form.reset();
    document.getElementById('dateApplied').valueAsDate = new Date();
});

// Cancel edit
cancelBtn.addEventListener('click', () => {
    editingId = null;
    form.reset();
    submitBtn.textContent = 'Add Application';
    formTitle.textContent = 'Add New Application';
    cancelBtn.style.display = 'none';
    document.getElementById('dateApplied').valueAsDate = new Date();
});

// Edit application
function editApplication(id) {
    const application = applications.find(app => app.id === id);
    if (!application) return;
    
    editingId = id;
    document.getElementById('companyName').value = application.companyName;
    document.getElementById('position').value = application.position;
    document.getElementById('dateApplied').value = application.dateApplied;
    document.getElementById('status').value = application.status;
    document.getElementById('notes').value = application.notes;
    
    submitBtn.textContent = 'Update Application';
    formTitle.textContent = 'Edit Application';
    cancelBtn.style.display = 'inline-block';
    
    // Scroll to form
    document.querySelector('.form-section').scrollIntoView({ behavior: 'smooth' });
}

// Delete application
function deleteApplication(id) {
    if (confirm('Are you sure you want to delete this application?')) {
        applications = applications.filter(app => app.id !== id);
        saveApplications();
        renderTable();
        updateDashboard();
        
        // If deleting the one being edited, reset form
        if (editingId === id) {
            cancelBtn.click();
        }
    }
}

// Update status directly
function updateStatus(id, newStatus) {
    const index = applications.findIndex(app => app.id === id);
    if (index !== -1) {
        applications[index].status = newStatus;
        saveApplications();
        renderTable();
        updateDashboard();
    }
}

// Render table
function renderTable() {
    if (applications.length === 0) {
        tableBody.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }
    
    emptyState.style.display = 'none';
    
    tableBody.innerHTML = applications.map(app => `
        <tr>
            <td><strong>${escapeHtml(app.companyName)}</strong></td>
            <td>${escapeHtml(app.position)}</td>
            <td>${formatDate(app.dateApplied)}</td>
            <td>
                <select class="status-select" onchange="updateStatus('${app.id}', this.value)" 
                        style="padding: 6px 12px; border-radius: 6px; border: 2px solid #e5e7eb; cursor: pointer;">
                    <option value="pending" ${app.status === 'pending' ? 'selected' : ''}>Pending</option>
                    <option value="accepted" ${app.status === 'accepted' ? 'selected' : ''}>Accepted</option>
                    <option value="rejected" ${app.status === 'rejected' ? 'selected' : ''}>Rejected</option>
                </select>
            </td>
            <td class="notes-cell" title="${escapeHtml(app.notes)}">${escapeHtml(app.notes || '-')}</td>
            <td>
                <button class="btn btn-edit" onclick="editApplication('${app.id}')">Edit</button>
                <button class="btn btn-delete" onclick="deleteApplication('${app.id}')">Delete</button>
            </td>
        </tr>
    `).join('');
}

// Update dashboard
function updateDashboard() {
    const total = applications.length;
    const pending = applications.filter(app => app.status === 'pending').length;
    const accepted = applications.filter(app => app.status === 'accepted').length;
    const rejected = applications.filter(app => app.status === 'rejected').length;
    
    totalCount.textContent = total;
    pendingCount.textContent = pending;
    acceptedCount.textContent = accepted;
    rejectedCount.textContent = rejected;
}

// Format date for display
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

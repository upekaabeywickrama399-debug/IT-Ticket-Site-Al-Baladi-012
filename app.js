// ================= APPLICATION STATE =================
let state = {
    activeRole: 'employee', // 'employee' or 'agent'
    currentUser: {
        name: 'Nishan Perera',
        role: 'Employee',
        avatar: 'NP'
    },
    tickets: [],
    selectedTicketId: null,
    employeeFilter: 'all',
    employeeSearchQuery: '',
    agentSearchQuery: '',
    agentFilterCategory: 'All',
    agentFilterPriority: 'All',
    agentFilterStatus: 'All',
    attachmentData: null, // Temporary store for base64 uploaded files
    employeesList: [
        { name: 'Nishan Perera', initials: 'NP' },
        { name: 'Dilshan Silva', initials: 'DS' },
        { name: 'Menaka Jayasinghe', initials: 'MJ' },
        { name: 'Priyantha Kumara', initials: 'PK' },
        { name: 'Sanduni Cooray', initials: 'SC' }
    ],
    agentsList: [
        { name: 'Kasun Fernando', initials: 'KF', activeTickets: 0, status: 'Online', ratings: [5, 4] },
        { name: 'Amara Silva', initials: 'AS', activeTickets: 0, status: 'Online', ratings: [5, 5, 4] },
        { name: 'Nimal Perera', initials: 'NP', activeTickets: 0, status: 'Away', ratings: [4] },
        { name: 'Dilini Wickramasinghe', initials: 'DW', activeTickets: 0, status: 'Offline', ratings: [] }
    ],
    activityLog: [
        { id: 'act1', user: 'Kasun Fernando', text: 'changed status of **TKT-1001** to **In Progress**', time: new Date(Date.now() - 15 * 60000).toISOString() },
        { id: 'act2', user: 'Nishan Perera', text: 'submitted new ticket **TKT-1005**', time: new Date(Date.now() - 40 * 60000).toISOString() },
        { id: 'act3', user: 'Amara Silva', text: 'resolved ticket **TKT-1003**', time: new Date(Date.now() - 18 * 3600000).toISOString() }
    ]
};


// ================= SYSTEM INITIALIZATION =================
document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize Theme from localstorage or preferences
    initTheme();

    // 2. Load Tickets from LocalStorage or seed with Mock Data
    initTickets();

    // 3. Load Users directory from LocalStorage
    initUsers();

    // 4. Initialize UI Components
    lucide.createIcons();
    initFileUpload();
    
    // 5. Render Layout
    switchRole(state.activeRole);
    
    // Event listener for theme button
    document.getElementById('btn-theme-toggle').addEventListener('click', toggleTheme);
});

// ================= THEME MANAGER =================
function initTheme() {
    const savedTheme = localStorage.getItem('it-resolve-theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('it-resolve-theme', newTheme);
    
    // Re-render charts to match new theme colors if in agent mode
    if (state.activeRole === 'agent') {
        renderAgentAnalytics();
    }
}

// ================= TICKET STORE MANAGEMENT =================
const MOCK_TICKETS = [
    {
        id: 'TKT-1001',
        title: 'VPN connection fails on macOS Sequoia',
        submitter: 'Nishan Perera',
        category: 'Network',
        priority: 'High',
        status: 'In Progress',
        assignee: 'Kasun Fernando',
        description: "Since updating to macOS Sequoia last night, the GlobalProtect VPN client gets stuck at 'Connecting' and eventually times out. I have tried restarting the system and reinstalling the client but the issue persists. Need this fixed to access production servers.",
        dateCreated: new Date(Date.now() - 3 * 3600000).toISOString(), // 3 hours ago
        attachment: null,
        comments: [
            {
                id: 'c1',
                author: 'Nishan Perera',
                role: 'employee',
                text: 'Please assist quickly, I have several client deployments today.',
                time: new Date(Date.now() - 2.5 * 3600000).toISOString(),
                isInternal: false
            },
            {
                id: 'c2',
                author: 'Kasun Fernando',
                role: 'agent',
                text: 'Hi Nishan, this is a known compatibility issue. Let me send you the updated configurations file for macOS Sequoia. Please verify if your system settings allow the new extension.',
                time: new Date(Date.now() - 1.5 * 3600000).toISOString(),
                isInternal: false
            }
        ]
    },
    {
        id: 'TKT-1002',
        title: 'Laptop screen flickering after system update',
        submitter: 'Dilshan Silva',
        category: 'Hardware',
        priority: 'Urgent',
        status: 'Open',
        assignee: 'Unassigned',
        description: 'My laptop (HP EliteBook 840) screen starts flickering severely after about 15 minutes of usage. It becomes completely unusable. I tried connecting to an external monitor and the external monitor works fine, so it seems like a hardware panel failure.',
        dateCreated: new Date(Date.now() - 5 * 3600000).toISOString(), // 5 hours ago
        attachment: null,
        comments: []
    },
    {
        id: 'TKT-1003',
        title: 'Access requested for production DB reporting schema (Read-Only)',
        submitter: 'Menaka Jayasinghe',
        category: 'Access',
        priority: 'Medium',
        status: 'Resolved',
        assignee: 'Amara Silva',
        description: 'Need read-only access to the reporting database schemas for preparing monthly metrics. Approved by HOD. My DB username is menaka_j.',
        dateCreated: new Date(Date.now() - 26 * 3600000).toISOString(), // 26 hours ago
        attachment: null,
        comments: [
            {
                id: 'c3',
                author: 'Amara Silva',
                role: 'agent',
                text: 'Access has been provisioned under read-only reporting policy. Please test your login and confirm.',
                time: new Date(Date.now() - 24 * 3600000).toISOString(),
                isInternal: false
            },
            {
                id: 'c4',
                author: 'Menaka Jayasinghe',
                role: 'employee',
                text: 'Works perfectly. Checked the schema and was able to pull data. Thanks for the quick support!',
                time: new Date(Date.now() - 20 * 3600000).toISOString(),
                isInternal: false
            },
            {
                id: 'c5',
                author: 'Amara Silva',
                role: 'agent',
                text: 'Great. Marking this ticket as resolved.',
                time: new Date(Date.now() - 18 * 3600000).toISOString(),
                isInternal: false
            }
        ]
    },
    {
        id: 'TKT-1004',
        title: 'Office printer jam on 3rd floor',
        submitter: 'Priyantha Kumara',
        category: 'Printer',
        priority: 'Low',
        status: 'Closed',
        assignee: 'Nimal Perera',
        description: 'The LaserJet printer on the 3rd floor (near the pantry) has a paper jam in Tray 2. Screen displays Error 13.02.',
        dateCreated: new Date(Date.now() - 48 * 3600000).toISOString(), // 2 days ago
        attachment: null,
        comments: [
            {
                id: 'c6',
                author: 'Nimal Perera',
                role: 'agent',
                text: 'Paper jam cleared, roller cleaned. Tested test print jobs successfully.',
                time: new Date(Date.now() - 44 * 3600000).toISOString(),
                isInternal: false
            }
        ]
    },
    {
        id: 'TKT-1005',
        title: 'Slack App installation authorization',
        submitter: 'Nishan Perera',
        category: 'Software',
        priority: 'Medium',
        status: 'Open',
        assignee: 'Unassigned',
        description: 'I need authorization to install the Figma Integration app inside our Slack workspace. It requires IT Admin permission to install apps.',
        dateCreated: new Date(Date.now() - 1 * 3600000).toISOString(), // 1 hour ago
        attachment: null,
        comments: []
    }
];

function initTickets() {
    const savedTickets = localStorage.getItem('it-resolve-tickets');
    if (savedTickets) {
        state.tickets = JSON.parse(savedTickets);
    } else {
        state.tickets = [...MOCK_TICKETS];
        saveTicketsToStorage();
    }
}

function saveTicketsToStorage() {
    localStorage.setItem('it-resolve-tickets', JSON.stringify(state.tickets));
}

// ================= ROLE SWITCHER =================
function switchRole(role) {
    state.activeRole = role;
    
    // Update active button state
    document.getElementById('btn-role-employee').classList.toggle('active', role === 'employee');
    document.getElementById('btn-role-agent').classList.toggle('active', role === 'agent');
    
    // Show/hide view sections
    document.getElementById('view-employee').classList.toggle('active', role === 'employee');
    document.getElementById('view-agent').classList.toggle('active', role === 'agent');
    
    // Update UI profile display
    const userAvatar = document.getElementById('user-avatar');
    const userRole = document.getElementById('user-display-role');
    const profileSelect = document.getElementById('user-profile-select');
    
    // Populate profile selector dropdown depending on current portal role
    profileSelect.innerHTML = '';
    
    if (role === 'employee') {
        state.employeesList.forEach(emp => {
            const opt = document.createElement('option');
            opt.value = emp.name;
            opt.textContent = emp.name;
            profileSelect.appendChild(opt);
        });
        
        // Set first employee in list as active current user
        const firstEmp = state.employeesList[0] || { name: 'Nishan Perera', initials: 'NP' };
        state.currentUser = { name: firstEmp.name, role: 'Employee', avatar: firstEmp.initials || getInitials(firstEmp.name) };
        profileSelect.value = firstEmp.name;
        
        userAvatar.style.background = 'linear-gradient(135deg, #10b981, #059669)';
        userRole.textContent = 'Employee';
        
        // Hide internal note checkbox
        document.getElementById('internal-note-container').classList.add('hide');
        document.getElementById('agent-assignment-card').classList.add('hide');
        
        renderEmployeeTickets();
    } else {
        state.agentsList.forEach(ag => {
            const opt = document.createElement('option');
            opt.value = ag.name;
            opt.textContent = ag.name;
            profileSelect.appendChild(opt);
        });
        
        // Set first agent in list as active current user
        const firstAgent = state.agentsList[0] || { name: 'Amara Silva', initials: 'AS' };
        state.currentUser = { name: firstAgent.name, role: 'IT Support Team', avatar: firstAgent.initials || getInitials(firstAgent.name) };
        profileSelect.value = firstAgent.name;
        
        userAvatar.style.background = 'linear-gradient(135deg, var(--primary), #8b5cf6)';
        userRole.textContent = 'IT Agent';
        
        // Show internal note checkbox
        document.getElementById('internal-note-container').classList.remove('hide');
        document.getElementById('agent-assignment-card').classList.remove('hide');
        
        renderAgentDashboard();
        renderUserDirectory();
    }
    
    userAvatar.textContent = state.currentUser.avatar;
    
    // Auto-update assignment control selectors inside drawer if open
    populateAgentDropdown();
    
    // Close drawer if open during switch to prevent view state mismatch
    closeDetailsDrawer();
    
    lucide.createIcons();
}

// ================= FILE UPLOAD SYSTEM =================
function initFileUpload() {
    const uploadZone = document.getElementById('upload-zone');
    const fileInput = document.getElementById('ticket-attachment');
    const previewInfo = document.getElementById('file-preview-info');
    
    uploadZone.addEventListener('click', (e) => {
        // Prevent trigger loop when clicking remove button
        if (e.target.closest('.btn-remove-file')) return;
        fileInput.click();
    });
    
    uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadZone.style.borderColor = 'var(--primary)';
    });
    
    uploadZone.addEventListener('dragleave', () => {
        uploadZone.style.borderColor = 'var(--border-input)';
    });
    
    uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadZone.style.borderColor = 'var(--border-input)';
        if (e.dataTransfer.files.length) {
            handleFileSelection(e.dataTransfer.files[0]);
        }
    });
    
    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length) {
            handleFileSelection(e.target.files[0]);
        }
    });
}

function handleFileSelection(file) {
    const previewInfo = document.getElementById('file-preview-info');
    const fileNameSpan = previewInfo.querySelector('.file-name');
    
    if (file.size > 5 * 1024 * 1024) {
        showToast('File size exceeds 5MB limit.', 'error');
        return;
    }
    
    fileNameSpan.textContent = file.name;
    previewInfo.classList.remove('hide');
    
    // Convert to Base64 to save in LocalStorage
    const reader = new FileReader();
    reader.onload = function(e) {
        state.attachmentData = {
            name: file.name,
            data: e.target.result // Base64 url
        };
    };
    reader.readAsDataURL(file);
}

function removeAttachment() {
    const fileInput = document.getElementById('ticket-attachment');
    const previewInfo = document.getElementById('file-preview-info');
    
    fileInput.value = '';
    state.attachmentData = null;
    previewInfo.classList.add('hide');
}

// ================= EMPLOYEE VIEWS LOGIC =================
function renderEmployeeTickets() {
    const listContainer = document.getElementById('employee-tickets-list');
    listContainer.innerHTML = '';
    
    // Filter tickets owned by active user (or matches query)
    let filtered = state.tickets.filter(t => t.submitter === state.currentUser.name);
    
    // Status Filter
    if (state.employeeFilter !== 'all') {
        filtered = filtered.filter(t => t.status === state.employeeFilter);
    }
    
    // Search Query Filter
    if (state.employeeSearchQuery) {
        const query = state.employeeSearchQuery.toLowerCase();
        filtered = filtered.filter(t => 
            t.title.toLowerCase().includes(query) || 
            t.id.toLowerCase().includes(query) ||
            t.description.toLowerCase().includes(query)
        );
    }
    
    if (filtered.length === 0) {
        listContainer.innerHTML = `
            <div class="empty-state">
                <i data-lucide="inbox"></i>
                <p>No tickets found matching current criteria.</p>
            </div>
        `;
        lucide.createIcons();
        return;
    }
    
    // Sort tickets - Newest first
    filtered.sort((a, b) => new Date(b.dateCreated) - new Date(a.dateCreated));
    
    filtered.forEach(ticket => {
        const card = document.createElement('div');
        card.className = 'ticket-card';
        card.onclick = () => openDetailsDrawer(ticket.id);
        
        const relativeTime = getRelativeTime(new Date(ticket.dateCreated));
        const statusClass = ticket.status.toLowerCase().replace(' ', '');
        const priorityClass = ticket.priority.toLowerCase();
        
        card.innerHTML = `
            <div class="ticket-card-header">
                <span class="ticket-id">${ticket.id}</span>
                <div class="ticket-status-row">
                    <span class="status-badge ${statusClass}">${ticket.status}</span>
                    <span class="priority-badge ${priorityClass}">${ticket.priority}</span>
                </div>
            </div>
            <h3>${escapeHTML(ticket.title)}</h3>
            <p class="ticket-card-desc">${escapeHTML(ticket.description)}</p>
            <div class="ticket-card-footer">
                <span class="ticket-category-tag">
                    <i data-lucide="tag"></i> ${ticket.category}
                </span>
                <span>${relativeTime}</span>
            </div>
        `;
        listContainer.appendChild(card);
    });
    
    lucide.createIcons();
}

function handleCreateTicket(e) {
    e.preventDefault();
    
    const titleInput = document.getElementById('ticket-title');
    const categorySelect = document.getElementById('ticket-category');
    const prioritySelect = document.getElementById('ticket-priority');
    const descTextarea = document.getElementById('ticket-desc');
    
    // Ticket ID structure TKT-1000 + length + random
    const newId = `TKT-${1000 + state.tickets.length + 1}`;
    
    const newTicket = {
        id: newId,
        title: titleInput.value,
        submitter: state.currentUser.name,
        category: categorySelect.value,
        priority: prioritySelect.value,
        status: 'Open',
        assignee: 'Unassigned',
        description: descTextarea.value,
        dateCreated: new Date().toISOString(),
        attachment: state.attachmentData,
        comments: [
            {
                id: `sys-${Date.now()}`,
                author: 'System',
                role: 'system',
                text: `Ticket created by ${state.currentUser.name} in category ${categorySelect.value} with ${prioritySelect.value} priority.`,
                time: new Date().toISOString(),
                isInternal: false
            }
        ]
    };
    
    state.tickets.push(newTicket);
    saveTicketsToStorage();
    
    // Reset Form
    titleInput.value = '';
    categorySelect.value = '';
    prioritySelect.value = 'Medium';
    descTextarea.value = '';
    removeAttachment();
    
    pushActivity(state.currentUser.name, `submitted new ticket **${newId}** (${categorySelect.value}, ${prioritySelect.value})`);
    showToast(`Ticket ${newId} submitted successfully!`, 'success');
    renderEmployeeTickets();
}

function filterEmployeeTickets() {
    state.employeeSearchQuery = document.getElementById('employee-search').value;
    renderEmployeeTickets();
}

function setEmployeeFilter(btn, filter) {
    // Toggle active chip
    document.querySelectorAll('.filter-chips .chip').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    
    state.employeeFilter = filter;
    renderEmployeeTickets();
}

// ================= IT AGENT VIEWS LOGIC =================
function renderAgentDashboard() {
    // Read current queries & select filters
    state.agentSearchQuery = document.getElementById('agent-search').value;
    state.agentFilterCategory = document.getElementById('filter-category').value;
    state.agentFilterPriority = document.getElementById('filter-priority').value;
    state.agentFilterStatus = document.getElementById('filter-status').value;
    
    // 1. Calculate & Render Stats Widgets
    calculateStats();
    
    // 2. Render Data Table Rows
    renderAgentTable();
    
    // 3. Render Dashboard Graphs
    renderAgentAnalytics();

    // 4. Render Staff Workload Info
    renderStaffWorkload();

    // 5. Render Activity Feed Logs
    renderActivityFeed();
}

function calculateStats() {
    const total = state.tickets.length;
    const open = state.tickets.filter(t => t.status === 'Open').length;
    const progress = state.tickets.filter(t => t.status === 'In Progress').length;
    const resolved = state.tickets.filter(t => t.status === 'Resolved').length;
    
    document.getElementById('stat-total-tickets').textContent = total;
    document.getElementById('stat-pending-tickets').textContent = open;
    document.getElementById('stat-in-progress').textContent = progress;
    document.getElementById('stat-resolved').textContent = resolved;
}

function renderAgentTable() {
    const tbody = document.getElementById('agent-tickets-table-body');
    tbody.innerHTML = '';
    
    let filtered = [...state.tickets];
    
    // Apply Category Filter
    if (state.agentFilterCategory !== 'All') {
        filtered = filtered.filter(t => t.category === state.agentFilterCategory);
    }
    // Apply Priority Filter
    if (state.agentFilterPriority !== 'All') {
        filtered = filtered.filter(t => t.priority === state.agentFilterPriority);
    }
    // Apply Status Filter
    if (state.agentFilterStatus !== 'All') {
        filtered = filtered.filter(t => t.status === state.agentFilterStatus);
    }
    // Apply Search Query
    if (state.agentSearchQuery) {
        const query = state.agentSearchQuery.toLowerCase();
        filtered = filtered.filter(t => 
            t.title.toLowerCase().includes(query) ||
            t.id.toLowerCase().includes(query) ||
            t.submitter.toLowerCase().includes(query) ||
            t.assignee.toLowerCase().includes(query)
        );
    }
    
    if (filtered.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" style="text-align: center; padding: 40px; color: var(--text-muted);">
                    <div style="display:flex; flex-direction:column; align-items:center; gap:8px;">
                        <i data-lucide="database-backup" style="width:36px; height:36px;"></i>
                        No tickets matching filters found.
                    </div>
                </td>
            </tr>
        `;
        lucide.createIcons();
        return;
    }
    
    // Sort - Open & Urgent first, then by date newest
    const priorityWeight = { 'Urgent': 4, 'High': 3, 'Medium': 2, 'Low': 1 };
    filtered.sort((a, b) => {
        if (a.status === 'Open' && b.status !== 'Open') return -1;
        if (a.status !== 'Open' && b.status === 'Open') return 1;
        
        const weightA = priorityWeight[a.priority] || 0;
        const weightB = priorityWeight[b.priority] || 0;
        if (weightB !== weightA) return weightB - weightA;
        
        return new Date(b.dateCreated) - new Date(a.dateCreated);
    });
    
    filtered.forEach(ticket => {
        const tr = document.createElement('tr');
        tr.onclick = () => openDetailsDrawer(ticket.id);
        
        const statusClass = ticket.status.toLowerCase().replace(' ', '');
        const priorityClass = ticket.priority.toLowerCase();
        const dateStr = new Date(ticket.dateCreated).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        tr.innerHTML = `
            <td><strong class="text-primary">${ticket.id}</strong></td>
            <td>
                <div class="table-ticket-title">
                    <span class="table-title-text">${escapeHTML(ticket.title)}</span>
                    <span class="table-submitter-text">by ${ticket.submitter}</span>
                </div>
            </td>
            <td><span class="ticket-category-tag"><i data-lucide="tag" style="width:12px;"></i> ${ticket.category}</span></td>
            <td><span class="priority-badge ${priorityClass}">${ticket.priority}</span></td>
            <td><span class="status-badge ${statusClass}">${ticket.status}</span></td>
            <td>
                <div style="display:flex; align-items:center; gap:6px;">
                    <div class="staff-avatar" style="width:24px; height:24px; font-size:9px;">
                        ${getInitials(ticket.assignee)}
                    </div>
                    <span>${ticket.assignee}</span>
                </div>
            </td>
            <td><span style="font-size:12px; color:var(--text-secondary);">${dateStr}</span></td>
            <td>
                <button class="table-action-btn" title="View details" onclick="event.stopPropagation(); openDetailsDrawer('${ticket.id}')">
                    <i data-lucide="eye"></i>
                </button>
            </td>
        `;
        tbody.appendChild(tr);
    });
    
    lucide.createIcons();
}

let categoriesChart = null;
let statusChart = null;
let workloadChart = null;

function renderAgentAnalytics() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const textThemeColor = isDark ? '#9ca3af' : '#475569';
    const gridThemeColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
    
    // Count Category stats
    const categories = ['Hardware', 'Software', 'Network', 'Access', 'Printer', 'Other'];
    const categoryCounts = categories.map(cat => state.tickets.filter(t => t.category === cat).length);
    
    // Count Status stats
    const statuses = ['Open', 'In Progress', 'Resolved', 'Closed'];
    const statusCounts = statuses.map(stat => state.tickets.filter(t => t.status === stat).length);
    
    // Category Doughnut Chart
    const ctxCat = document.getElementById('chart-categories').getContext('2d');
    if (categoriesChart) categoriesChart.destroy();
    
    categoriesChart = new Chart(ctxCat, {
        type: 'doughnut',
        data: {
            labels: categories,
            datasets: [{
                data: categoryCounts,
                backgroundColor: [
                    '#3b82f6', // Hardware - Blue
                    '#8b5cf6', // Software - Purple
                    '#06b6d4', // Network - Cyan
                    '#f59e0b', // Access - Amber
                    '#10b981', // Printer - Green
                    '#6b7280'  // Other - Gray
                ],
                borderWidth: isDark ? 2 : 1,
                borderColor: isDark ? '#111827' : '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        color: textThemeColor,
                        font: { family: 'Outfit', size: 11 }
                    }
                },
                title: {
                    display: true,
                    text: 'Tickets by Category',
                    color: isDark ? '#f3f4f6' : '#0f172a',
                    font: { family: 'Outfit', size: 14, weight: 'bold' }
                }
            }
        }
    });
    
    // Status Bar Chart
    const ctxStat = document.getElementById('chart-status').getContext('2d');
    if (statusChart) statusChart.destroy();
    
    statusChart = new Chart(ctxStat, {
        type: 'bar',
        data: {
            labels: statuses,
            datasets: [{
                label: 'Count',
                data: statusCounts,
                backgroundColor: [
                    'rgba(59, 130, 246, 0.7)',
                    'rgba(245, 158, 11, 0.7)',
                    'rgba(16, 185, 129, 0.7)',
                    'rgba(107, 114, 128, 0.7)'
                ],
                borderColor: [
                    '#3b82f6', '#f59e0b', '#10b981', '#6b7280'
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                title: {
                    display: true,
                    text: 'Ticket Status distribution',
                    color: isDark ? '#f3f4f6' : '#0f172a',
                    font: { family: 'Outfit', size: 14, weight: 'bold' }
                }
            },
            scales: {
                x: {
                    ticks: { color: textThemeColor, font: { family: 'Outfit' } },
                    grid: { display: false }
                },
                y: {
                    ticks: { color: textThemeColor, font: { family: 'Outfit' }, stepSize: 1 },
                    grid: { color: gridThemeColor }
                }
            }
        }
    });

    // Agent Workload Chart (Horizontal Bar Chart)
    const ctxWorkload = document.getElementById('chart-workload').getContext('2d');
    if (workloadChart) workloadChart.destroy();
    
    const agentNames = state.agentsList.map(a => a.name);
    const agentLoads = state.agentsList.map(a => {
        return state.tickets.filter(t => t.assignee === a.name && (t.status === 'Open' || t.status === 'In Progress')).length;
    });
    
    workloadChart = new Chart(ctxWorkload, {
        type: 'bar',
        data: {
            labels: agentNames.map(name => name.split(' ')[0]), // Use short names
            datasets: [{
                label: 'Active Tickets',
                data: agentLoads,
                backgroundColor: 'rgba(139, 92, 246, 0.7)',
                borderColor: '#8b5cf6',
                borderWidth: 1
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                title: {
                    display: true,
                    text: 'Active Tickets by Agent',
                    color: isDark ? '#f3f4f6' : '#0f172a',
                    font: { family: 'Outfit', size: 14, weight: 'bold' }
                }
            },
            scales: {
                x: {
                    ticks: { color: textThemeColor, font: { family: 'Outfit' }, stepSize: 1 },
                    grid: { color: gridThemeColor }
                },
                y: {
                    ticks: { color: textThemeColor, font: { family: 'Outfit' } },
                    grid: { display: false }
                }
            }
        }
    });
}

function renderStaffWorkload() {
    const container = document.getElementById('staff-list-container');
    container.innerHTML = '';
    
    // Count active tickets (Open + In Progress) per agent
    state.agentsList.forEach(agent => {
        const count = state.tickets.filter(t => 
            t.assignee === agent.name && 
            (t.status === 'Open' || t.status === 'In Progress')
        ).length;
        
        agent.activeTickets = count;
    });
    
    state.agentsList.forEach(agent => {
        const div = document.createElement('div');
        div.className = 'staff-item';
        
        let loadText = `${agent.activeTickets} Active`;
        let loadClass = '';
        if (agent.activeTickets > 3) {
            loadClass = 'high-load';
            loadText += ' - High Load';
        }
        
        const statusDotColor = agent.status === 'Online' ? '#10b981' : (agent.status === 'Away' ? '#f59e0b' : '#6b7280');
        
        // Calculate average rating
        const ratings = agent.ratings || [];
        let ratingHTML = '';
        if (ratings.length > 0) {
            const avg = (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1);
            ratingHTML = `<span class="rating-display-badge">⭐ ${avg} (${ratings.length})</span>`;
        } else {
            ratingHTML = `<span class="rating-display-badge" style="opacity:0.5;">No ratings</span>`;
        }
        
        div.innerHTML = `
            <div class="staff-info">
                <div class="staff-avatar">${agent.initials}</div>
                <div class="staff-meta">
                    <span class="staff-name">${agent.name}</span>
                    <span class="staff-status" style="display:flex; align-items:center; gap:4px;">
                        <span style="width:6px; height:6px; background-color:${statusDotColor}; border-radius:50%; display:inline-block;"></span>
                        ${agent.status}
                    </span>
                    ${ratingHTML}
                </div>
            </div>
            <span class="staff-load-badge ${loadClass}">${loadText}</span>
        `;
        container.appendChild(div);
    });
}

// ================= DETAILS DRAWER CONTROLLER =================
function openDetailsDrawer(ticketId) {
    const ticket = state.tickets.find(t => t.id === ticketId);
    if (!ticket) return;
    
    state.selectedTicketId = ticketId;
    
    // Fill Drawer Header info
    document.getElementById('drawer-ticket-id').textContent = ticket.id;
    document.getElementById('drawer-title').textContent = ticket.title;
    document.getElementById('drawer-desc').textContent = ticket.description;
    document.getElementById('drawer-category').textContent = ticket.category;
    document.getElementById('drawer-submitted-by').textContent = ticket.submitter;
    
    // Fill Badges
    const statusClass = ticket.status.toLowerCase().replace(' ', '');
    const priorityClass = ticket.priority.toLowerCase();
    
    document.getElementById('drawer-status-container').innerHTML = `
        <span class="status-badge ${statusClass}">${ticket.status}</span>
    `;
    document.getElementById('drawer-priority-container').innerHTML = `
        <span class="priority-badge ${priorityClass}">${ticket.priority}</span>
    `;
    
    // Attachment Check
    const attachSection = document.getElementById('drawer-attachment-section');
    if (ticket.attachment) {
        const link = document.getElementById('drawer-attachment-link');
        const name = document.getElementById('drawer-attachment-name');
        
        link.href = ticket.attachment.data;
        link.download = ticket.attachment.name;
        name.textContent = ticket.attachment.name;
        
        attachSection.classList.remove('hide');
    } else {
        attachSection.classList.add('hide');
    }
    
    // Urgent Escalation Card Display
    const escalationCard = document.getElementById('escalation-actions-card');
    if (escalationCard) {
        if (ticket.priority === 'Urgent') {
            escalationCard.classList.remove('hide');
            escalationCard.classList.add('urgent-highlight');
            escalationCard.querySelector('.escalation-header p').textContent = 'Attention: This urgent request requires immediate action. Alert support leadership now!';
        } else if (ticket.priority === 'High') {
            escalationCard.classList.remove('hide');
            escalationCard.classList.remove('urgent-highlight');
            escalationCard.querySelector('.escalation-header p').textContent = 'High priority ticket. You can notify the support team directly.';
        } else {
            escalationCard.classList.add('hide');
        }
    }
    
    // Star Rating Card Display (Employee sees it on Resolved tickets)
    const ratingCard = document.getElementById('drawer-rating-card');
    if (ratingCard) {
        const alreadyRated = ticket.rating && ticket.rating > 0;
        if (state.activeRole === 'employee' && ticket.status === 'Resolved' && ticket.submitter === state.currentUser.name && !alreadyRated) {
            ratingCard.classList.remove('hide');
            // Reset stars
            document.getElementById('selected-rating-val').value = '0';
            document.getElementById('rating-comment').value = '';
            document.querySelectorAll('.star-rating-icon').forEach(s => s.classList.remove('selected', 'hovered'));
        } else {
            ratingCard.classList.add('hide');
        }
    }
    
    // Populate dropdown selectors inside Drawer (Agent Only)
    if (state.activeRole === 'agent') {
        document.getElementById('control-status').value = ticket.status;
        document.getElementById('control-priority').value = ticket.priority;
        document.getElementById('control-assignee').value = ticket.assignee;
    }
    
    // Render Comment Thread
    renderComments();
    
    // Open Drawer Animation
    document.getElementById('details-drawer').classList.add('active');
    
    // Clear comment input field
    document.getElementById('comment-input-text').value = '';
    const internalCheck = document.getElementById('check-internal-note');
    if (internalCheck) internalCheck.checked = false;
    
    lucide.createIcons();
}

function closeDetailsDrawer() {
    document.getElementById('details-drawer').classList.remove('active');
    state.selectedTicketId = null;
}

function populateAgentDropdown() {
    const select = document.getElementById('control-assignee');
    if (!select) return;
    
    select.innerHTML = '<option value="Unassigned">Unassigned</option>';
    state.agentsList.forEach(agent => {
        const opt = document.createElement('option');
        opt.value = agent.name;
        opt.textContent = agent.name;
        select.appendChild(opt);
    });
}

function renderComments() {
    const list = document.getElementById('drawer-comments-list');
    list.innerHTML = '';
    
    const ticket = state.tickets.find(t => t.id === state.selectedTicketId);
    if (!ticket) return;
    
    // Filter comments: employee view only sees public (isInternal = false) comment logs
    let visibleComments = ticket.comments || [];
    if (state.activeRole === 'employee') {
        visibleComments = visibleComments.filter(c => !c.isInternal);
    }
    
    if (visibleComments.length === 0) {
        list.innerHTML = `
            <div style="text-align: center; color: var(--text-muted); font-size: 13px; padding: 20px 0;">
                No comments or activity logs yet.
            </div>
        `;
        return;
    }
    
    visibleComments.forEach(comment => {
        const card = document.createElement('div');
        
        if (comment.role === 'system') {
            card.className = 'comment-card system';
            card.innerHTML = `<span>${escapeHTML(comment.text)} &bull; ${getRelativeTime(new Date(comment.time))}</span>`;
        } else {
            const isInternal = comment.isInternal;
            const authorRole = isInternal ? 'internal' : (comment.role === 'employee' ? 'employee' : 'agent');
            card.className = `comment-card ${authorRole}`;
            
            const internalBadge = isInternal ? '<span style="color:#d97706; font-size:10px; font-weight:800; text-transform:uppercase;">[INTERNAL NOTE]</span> ' : '';
            const relativeTime = getRelativeTime(new Date(comment.time));
            
            card.innerHTML = `
                <div class="comment-header">
                    <span class="comment-author">${internalBadge}${comment.author}</span>
                    <span class="comment-time">${relativeTime}</span>
                </div>
                <div class="comment-text">${escapeHTML(comment.text)}</div>
            `;
        }
        list.appendChild(card);
    });
    
    // Auto-scroll comment container to bottom
    setTimeout(() => {
        list.scrollTop = list.scrollHeight;
    }, 50);
}

function handleAddComment() {
    const textarea = document.getElementById('comment-input-text');
    const commentText = textarea.value.trim();
    if (!commentText) return;
    
    const ticket = state.tickets.find(t => t.id === state.selectedTicketId);
    if (!ticket) return;
    
    const isInternal = state.activeRole === 'agent' && document.getElementById('check-internal-note').checked;
    
    const newComment = {
        id: `c-${Date.now()}`,
        author: state.currentUser.name,
        role: state.activeRole,
        text: commentText,
        time: new Date().toISOString(),
        isInternal: isInternal
    };
    
    ticket.comments.push(newComment);
    saveTicketsToStorage();
    
    textarea.value = '';
    if (document.getElementById('check-internal-note')) {
        document.getElementById('check-internal-note').checked = false;
    }
    
    showToast(isInternal ? 'Internal note added.' : 'Reply posted successfully.', 'success');
    renderComments();
    
    // If ticket was "Open" and agent replies, auto-suggest changing to "In Progress"
    if (state.activeRole === 'agent' && ticket.status === 'Open' && !isInternal) {
        ticket.status = 'In Progress';
        ticket.comments.push({
            id: `sys-${Date.now()}`,
            author: 'System',
            role: 'system',
            text: `Status automatically updated to In Progress by ${state.currentUser.name}'s reply.`,
            time: new Date().toISOString(),
            isInternal: false
        });
        saveTicketsToStorage();
        
        // Re-render views
        renderAgentDashboard();
        
        // Update Drawer view
        const statusClass = ticket.status.toLowerCase().replace(' ', '');
        document.getElementById('drawer-status-container').innerHTML = `
            <span class="status-badge ${statusClass}">${ticket.status}</span>
        `;
        document.getElementById('control-status').value = ticket.status;
        renderComments();
    }
}

// ================= AGENT ACTION UPDATES =================
function updateTicketAssignee() {
    const ticket = state.tickets.find(t => t.id === state.selectedTicketId);
    const select = document.getElementById('control-assignee');
    if (!ticket || !select) return;
    
    const oldAssignee = ticket.assignee;
    const newAssignee = select.value;
    
    if (oldAssignee === newAssignee) return;
    
    ticket.assignee = newAssignee;
    
    // Add system log comment
    ticket.comments.push({
        id: `sys-${Date.now()}`,
        author: 'System',
        role: 'system',
        text: `Assignee changed from ${oldAssignee} to ${newAssignee} by ${state.currentUser.name}.`,
        time: new Date().toISOString(),
        isInternal: false
    });
    
    saveTicketsToStorage();
    pushActivity(state.currentUser.name, `assigned **${ticket.id}** to **${newAssignee}**`);
    showToast(`Ticket assigned to ${newAssignee}`, 'info');
    
    renderAgentDashboard();
    renderComments();
}

function updateTicketStatus() {
    const ticket = state.tickets.find(t => t.id === state.selectedTicketId);
    const select = document.getElementById('control-status');
    if (!ticket || !select) return;
    
    const oldStatus = ticket.status;
    const newStatus = select.value;
    
    if (oldStatus === newStatus) return;
    
    ticket.status = newStatus;
    
    // Add system log comment
    ticket.comments.push({
        id: `sys-${Date.now()}`,
        author: 'System',
        role: 'system',
        text: `Status changed from ${oldStatus} to ${newStatus} by ${state.currentUser.name}.`,
        time: new Date().toISOString(),
        isInternal: false
    });
    
    saveTicketsToStorage();
    pushActivity(state.currentUser.name, `changed **${ticket.id}** status to **${newStatus}**`);
    showToast(`Status updated to ${newStatus}`, 'info');
    
    // Update Badge in drawer
    const statusClass = newStatus.toLowerCase().replace(' ', '');
    document.getElementById('drawer-status-container').innerHTML = `
        <span class="status-badge ${statusClass}">${newStatus}</span>
    `;
    
    renderAgentDashboard();
    renderComments();
}

function updateTicketPriority() {
    const ticket = state.tickets.find(t => t.id === state.selectedTicketId);
    const select = document.getElementById('control-priority');
    if (!ticket || !select) return;
    
    const oldPriority = ticket.priority;
    const newPriority = select.value;
    
    if (oldPriority === newPriority) return;
    
    ticket.priority = newPriority;
    
    // Add system log comment
    ticket.comments.push({
        id: `sys-${Date.now()}`,
        author: 'System',
        role: 'system',
        text: `Priority changed from ${oldPriority} to ${newPriority} by ${state.currentUser.name}.`,
        time: new Date().toISOString(),
        isInternal: false
    });
    
    saveTicketsToStorage();
    pushActivity(state.currentUser.name, `changed **${ticket.id}** priority to **${newPriority}**`);
    showToast(`Priority updated to ${newPriority}`, 'info');
    
    // Update Badge in drawer
    const priorityClass = newPriority.toLowerCase();
    document.getElementById('drawer-priority-container').innerHTML = `
        <span class="priority-badge ${priorityClass}">${newPriority}</span>
    `;
    
    renderAgentDashboard();
    renderComments();
}

// ================= TOAST SYSTEM UTILITY =================
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let iconName = 'check-circle';
    if (type === 'error') iconName = 'alert-triangle';
    if (type === 'info') iconName = 'info';
    if (type === 'warning') iconName = 'alert-circle';
    
    toast.innerHTML = `
        <div class="toast-icon"><i data-lucide="${iconName}"></i></div>
        <div class="toast-message">${escapeHTML(message)}</div>
    `;
    
    container.appendChild(toast);
    lucide.createIcons();
    
    // Trigger Slide-in Animation
    setTimeout(() => {
        toast.classList.add('active');
    }, 10);
    
    // Self-destruct timer
    setTimeout(() => {
        toast.classList.remove('active');
        setTimeout(() => {
            toast.remove();
        }, 400);
    }, 4000);
}

// ================= CONVENIENCE HELPER FUNCTIONS =================
function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}

function getInitials(name) {
    if (!name || name === 'Unassigned') return 'UA';
    const parts = name.split(' ');
    if (parts.length > 1) {
        return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
}

function getRelativeTime(date) {
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return 'yesterday';
    return `${diffDays} days ago`;
}

// ================= USER ACCOUNT MANAGEMENT =================
function initUsers() {
    const savedEmployees = localStorage.getItem('it-resolve-employees');
    const savedAgents = localStorage.getItem('it-resolve-agents');
    
    if (savedEmployees) {
        state.employeesList = JSON.parse(savedEmployees);
    } else {
        localStorage.setItem('it-resolve-employees', JSON.stringify(state.employeesList));
    }
    
    if (savedAgents) {
        state.agentsList = JSON.parse(savedAgents);
    } else {
        localStorage.setItem('it-resolve-agents', JSON.stringify(state.agentsList));
    }
}

function handleUserSwitch() {
    const select = document.getElementById('user-profile-select');
    const selectedName = select.value;
    
    const userAvatar = document.getElementById('user-avatar');
    
    if (state.activeRole === 'employee') {
        const emp = state.employeesList.find(e => e.name === selectedName);
        if (emp) {
            state.currentUser = {
                name: emp.name,
                role: 'Employee',
                avatar: emp.initials || getInitials(emp.name)
            };
            userAvatar.style.background = 'linear-gradient(135deg, #10b981, #059669)';
            renderEmployeeTickets();
        }
    } else {
        const ag = state.agentsList.find(a => a.name === selectedName);
        if (ag) {
            state.currentUser = {
                name: ag.name,
                role: 'IT Support Team',
                avatar: ag.initials || getInitials(ag.name)
            };
            userAvatar.style.background = 'linear-gradient(135deg, var(--primary), #8b5cf6)';
            renderAgentDashboard();
        }
    }
    
    userAvatar.textContent = state.currentUser.avatar;
    showToast(`Switched active profile to ${state.currentUser.name}`, 'info');
}

function toggleAgentStatusField() {
    const roleSelect = document.getElementById('acc-role');
    const statusGroup = document.getElementById('group-agent-status');
    if (roleSelect.value === 'Agent') {
        statusGroup.classList.remove('hide');
    } else {
        statusGroup.classList.add('hide');
    }
}

function handleCreateAccount(e) {
    e.preventDefault();
    
    const nameInput = document.getElementById('acc-name');
    const roleSelect = document.getElementById('acc-role');
    const statusSelect = document.getElementById('acc-status');
    
    const name = nameInput.value.trim();
    const role = roleSelect.value;
    
    if (!name) return;
    
    // Check if name already exists
    const nameExists = [...state.employeesList, ...state.agentsList].some(u => u.name.toLowerCase() === name.toLowerCase());
    if (nameExists) {
        showToast('An account with this name already exists!', 'error');
        return;
    }
    
    const initials = getInitials(name);
    
    if (role === 'Employee') {
        state.employeesList.push({ name, initials });
        localStorage.setItem('it-resolve-employees', JSON.stringify(state.employeesList));
        showToast(`Employee account "${name}" created successfully.`, 'success');
    } else {
        const status = statusSelect.value;
        state.agentsList.push({
            name,
            initials,
            activeTickets: 0,
            status: status
        });
        localStorage.setItem('it-resolve-agents', JSON.stringify(state.agentsList));
        showToast(`IT Agent account "${name}" created successfully.`, 'success');
        
        // Populate assignees in dropdowns
        populateAgentDropdown();
    }
    
    // Reset Form
    nameInput.value = '';
    roleSelect.value = 'Employee';
    statusSelect.value = 'Online';
    toggleAgentStatusField();
    
    // Re-render UI
    switchRole(state.activeRole); // Refreshes dropdown selectors
    renderUserDirectory();
}

function renderUserDirectory() {
    const employeesContainer = document.getElementById('dir-employees-list');
    const agentsContainer = document.getElementById('dir-agents-list');
    
    if (!employeesContainer || !agentsContainer) return;
    
    employeesContainer.innerHTML = '';
    agentsContainer.innerHTML = '';
    
    // Render Employees list
    state.employeesList.forEach(emp => {
        const item = document.createElement('div');
        item.className = 'directory-item';
        item.innerHTML = `
            <div class="directory-item-info">
                <div class="staff-avatar" style="width:28px; height:28px; font-size:10px; background:#10b981;">${emp.initials || getInitials(emp.name)}</div>
                <span class="directory-item-name">${escapeHTML(emp.name)}</span>
            </div>
            <button class="btn-delete-acc" title="Remove employee" onclick="deleteAccount('employee', '${escapeHTML(emp.name)}')">
                <i data-lucide="trash-2"></i>
            </button>
        `;
        employeesContainer.appendChild(item);
    });
    
    // Render Agents list
    state.agentsList.forEach(ag => {
        const item = document.createElement('div');
        item.className = 'directory-item';
        
        const statusColor = ag.status === 'Online' ? '#10b981' : (ag.status === 'Away' ? '#f59e0b' : '#6b7280');
        
        item.innerHTML = `
            <div class="directory-item-info">
                <div class="staff-avatar" style="width:28px; height:28px; font-size:10px; background:var(--primary);">${ag.initials || getInitials(ag.name)}</div>
                <div style="display:flex; flex-direction:column;">
                    <span class="directory-item-name">${escapeHTML(ag.name)}</span>
                    <span class="directory-item-details" style="display:flex; align-items:center; gap:4px;">
                        <span style="width:5px; height:5px; background:${statusColor}; border-radius:50%; display:inline-block;"></span>
                        ${ag.status}
                    </span>
                </div>
            </div>
            <button class="btn-delete-acc" title="Remove agent" onclick="deleteAccount('agent', '${escapeHTML(ag.name)}')">
                <i data-lucide="trash-2"></i>
            </button>
        `;
        agentsContainer.appendChild(item);
    });
    
    lucide.createIcons();
}

function deleteAccount(type, name) {
    if (confirm(`Are you sure you want to remove the ${type} account "${name}"?`)) {
        if (type === 'employee') {
            state.employeesList = state.employeesList.filter(e => e.name !== name);
            localStorage.setItem('it-resolve-employees', JSON.stringify(state.employeesList));
        } else {
            state.agentsList = state.agentsList.filter(a => a.name !== name);
            localStorage.setItem('it-resolve-agents', JSON.stringify(state.agentsList));
            populateAgentDropdown();
        }
        
        showToast(`Account "${name}" removed successfully.`, 'info');
        switchRole(state.activeRole);
        renderUserDirectory();
    }
}

// ================= URGENT TICKET ESCALATION (EMAIL & WHATSAPP) =================
function getCategoryTips(category) {
    const tips = {
        'Network': `
💡 *Quick Troubleshooting Steps:*
1. Restart your router/modem
2. Run "ipconfig /release" then "ipconfig /renew" in Command Prompt
3. Flush DNS with "ipconfig /flushdns"
4. Check VPN client version compatibility
5. Try connecting to a different Wi-Fi network`,
        'Hardware': `
💡 *Quick Troubleshooting Steps:*
1. Power cycle the device completely (hold power 10s)
2. Check all cable connections
3. Run built-in hardware diagnostics (F12 at boot)
4. Test with an external monitor/keyboard if applicable
5. Note any error codes or beep patterns`,
        'Software': `
💡 *Quick Troubleshooting Steps:*
1. Close and reopen the application
2. Clear application cache/temp files
3. Check for available software updates
4. Try running the app as Administrator
5. Reinstall the application if issue persists`,
        'Access': `
💡 *Required Information:*
1. Confirm your employee ID and department
2. Specify exact system/database name needed
3. Provide HOD/Manager approval reference
4. State the access level required (Read/Write/Admin)
5. Note any deadline for access provisioning`,
        'Printer': `
💡 *Quick Troubleshooting Steps:*
1. Power cycle the printer
2. Clear any paper jams (check all trays)
3. Check toner/ink levels
4. Remove and re-add the printer in Settings
5. Print a test page from the printer menu`,
        'Other': `
💡 *General Steps:*
1. Restart your computer
2. Clear browser cache if web-based
3. Check internet connectivity
4. Screenshot any error messages
5. Note the exact time the issue started`
    };
    return tips[category] || tips['Other'];
}

function escalateViaWhatsApp() {
    const ticket = state.tickets.find(t => t.id === state.selectedTicketId);
    if (!ticket) return;
    
    const categoryTips = getCategoryTips(ticket.category);
    
    const textMsg = 
`🚨 *URGENT SUPPORT REQUEST* 🚨
--------------------------------------
*Ticket ID:* ${ticket.id}
*Title:* ${ticket.title}
*Category:* ${ticket.category}
*Submitted By:* ${ticket.submitter}
*Priority:* ${ticket.priority}

*Issue Description:*
${ticket.description}
${categoryTips}
--------------------------------------
_Shared via IT-Resolve Support Portal_`;

    const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(textMsg)}`;
    window.open(waUrl, '_blank');
    
    pushActivity(state.currentUser.name, `escalated **${ticket.id}** via WhatsApp`);
    showToast('Opening WhatsApp to send alert...', 'info');
}

function escalateViaEmail() {
    const ticket = state.tickets.find(t => t.id === state.selectedTicketId);
    if (!ticket) return;
    
    const categoryTips = getCategoryTips(ticket.category).replace(/\*/g, '').replace(/💡/g, '>>');
    
    const emailTo = 'it-support-leads@company.com';
    const subject = `[URGENT IT ESCALATION] - ${ticket.id}: ${ticket.title}`;
    const body = 
`IT SUPPORT PORTAL ESCALATION

Ticket Details:
----------------------------------------------------
Ticket ID: ${ticket.id}
Priority: ${ticket.priority}
Category: ${ticket.category}
Submitted By: ${ticket.submitter}
Date Created: ${new Date(ticket.dateCreated).toLocaleString()}

Issue Title:
${ticket.title}

Detailed Description:
${ticket.description}

Suggested Troubleshooting (${ticket.category}):
${categoryTips}

----------------------------------------------------
This request was marked as URGENT and has been escalated by the submitter. 
Please review and assign an IT Engineer immediately.

Portal Link: ${window.location.href}
`;

    const mailtoUrl = `mailto:${emailTo}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(mailtoUrl, '_blank');
    
    pushActivity(state.currentUser.name, `escalated **${ticket.id}** via Email`);
    showToast('Opening your default Email client...', 'info');
}

// ================= STAR RATING SYSTEM =================
function setStarRating(value) {
    document.getElementById('selected-rating-val').value = value;
    
    const stars = document.querySelectorAll('.star-rating-icon');
    stars.forEach(star => {
        const starVal = parseInt(star.getAttribute('data-value'));
        if (starVal <= value) {
            star.classList.add('selected');
        } else {
            star.classList.remove('selected');
        }
    });
}

function submitTicketRating() {
    const ticket = state.tickets.find(t => t.id === state.selectedTicketId);
    if (!ticket) return;
    
    const ratingVal = parseInt(document.getElementById('selected-rating-val').value);
    const feedbackComment = document.getElementById('rating-comment').value.trim();
    
    if (ratingVal < 1 || ratingVal > 5) {
        showToast('Please select a star rating (1–5) before submitting.', 'warning');
        return;
    }
    
    // Save rating on ticket
    ticket.rating = ratingVal;
    ticket.ratingComment = feedbackComment;
    ticket.status = 'Closed';
    
    // Add system log
    ticket.comments.push({
        id: `sys-${Date.now()}`,
        author: 'System',
        role: 'system',
        text: `${state.currentUser.name} rated this ticket ⭐ ${ratingVal}/5${feedbackComment ? ` — "${feedbackComment}"` : ''}. Ticket automatically closed.`,
        time: new Date().toISOString(),
        isInternal: false
    });
    
    // Add rating to the assigned agent's profile
    const agent = state.agentsList.find(a => a.name === ticket.assignee);
    if (agent) {
        if (!agent.ratings) agent.ratings = [];
        agent.ratings.push(ratingVal);
        localStorage.setItem('it-resolve-agents', JSON.stringify(state.agentsList));
    }
    
    saveTicketsToStorage();
    
    // Push activity log
    pushActivity(state.currentUser.name, `rated **${ticket.id}** ⭐ ${ratingVal}/5 — ticket closed`);
    
    showToast(`Thank you! You rated this support ⭐ ${ratingVal}/5. Ticket is now closed.`, 'success');
    
    // Hide rating card
    document.getElementById('drawer-rating-card').classList.add('hide');
    
    // Update drawer badges
    document.getElementById('drawer-status-container').innerHTML = `<span class="status-badge closed">Closed</span>`;
    
    renderComments();
    renderEmployeeTickets();
}

// ================= CSV EXPORT =================
function exportTicketsToCSV() {
    let filtered = [...state.tickets];
    
    // Apply same filters as the agent table
    if (state.agentFilterCategory !== 'All') {
        filtered = filtered.filter(t => t.category === state.agentFilterCategory);
    }
    if (state.agentFilterPriority !== 'All') {
        filtered = filtered.filter(t => t.priority === state.agentFilterPriority);
    }
    if (state.agentFilterStatus !== 'All') {
        filtered = filtered.filter(t => t.status === state.agentFilterStatus);
    }
    if (state.agentSearchQuery) {
        const query = state.agentSearchQuery.toLowerCase();
        filtered = filtered.filter(t => 
            t.title.toLowerCase().includes(query) ||
            t.id.toLowerCase().includes(query) ||
            t.submitter.toLowerCase().includes(query) ||
            t.assignee.toLowerCase().includes(query)
        );
    }
    
    if (filtered.length === 0) {
        showToast('No tickets to export with current filters.', 'warning');
        return;
    }
    
    // CSV Header
    const headers = ['Ticket ID', 'Title', 'Submitter', 'Category', 'Priority', 'Status', 'Assignee', 'Date Created', 'Rating', 'Comments Count'];
    
    const csvRows = [headers.join(',')];
    
    filtered.forEach(ticket => {
        const row = [
            ticket.id,
            `"${(ticket.title || '').replace(/"/g, '""')}"`,
            `"${(ticket.submitter || '').replace(/"/g, '""')}"`,
            ticket.category,
            ticket.priority,
            ticket.status,
            `"${(ticket.assignee || '').replace(/"/g, '""')}"`,
            new Date(ticket.dateCreated).toLocaleString(),
            ticket.rating || 'N/A',
            (ticket.comments || []).length
        ];
        csvRows.push(row.join(','));
    });
    
    const csvContent = csvRows.join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' }); // BOM for Excel
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `IT-Resolve_Tickets_${new Date().toISOString().slice(0,10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    pushActivity(state.currentUser.name, `exported **${filtered.length} tickets** to CSV`);
    showToast(`Exported ${filtered.length} tickets to CSV successfully!`, 'success');
}

// ================= ACTIVITY FEED =================
function pushActivity(user, text) {
    const entry = {
        id: `act-${Date.now()}`,
        user: user,
        text: text,
        time: new Date().toISOString()
    };
    state.activityLog.unshift(entry); // newest first
    
    // Keep only last 50 entries
    if (state.activityLog.length > 50) {
        state.activityLog = state.activityLog.slice(0, 50);
    }
    
    // Re-render feed if the container is visible
    renderActivityFeed();
}

function renderActivityFeed() {
    const container = document.getElementById('activity-feed-list');
    if (!container) return;
    
    container.innerHTML = '';
    
    if (state.activityLog.length === 0) {
        container.innerHTML = `
            <div style="text-align:center; padding:30px; color:var(--text-muted); font-size:13px;">
                <i data-lucide="activity" style="width:32px; height:32px; margin-bottom:8px;"></i>
                <p>No recent activity to display.</p>
            </div>
        `;
        lucide.createIcons();
        return;
    }
    
    // Show newest first, limit to 20 visible
    const visibleLogs = state.activityLog.slice(0, 20);
    
    visibleLogs.forEach(entry => {
        const item = document.createElement('div');
        item.className = 'activity-feed-item';
        
        const initials = getInitials(entry.user);
        const timeStr = getRelativeTime(new Date(entry.time));
        // Parse **bold** markdown to <strong> for display
        const formattedText = entry.text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
        
        item.innerHTML = `
            <div class="activity-feed-avatar">${initials}</div>
            <div class="activity-feed-details">
                <span class="activity-feed-text"><strong>${escapeHTML(entry.user)}</strong> ${formattedText}</span>
                <span class="activity-feed-time">${timeStr}</span>
            </div>
        `;
        container.appendChild(item);
    });
    
    lucide.createIcons();
}


// ============================================
// STATE MANAGEMENT
// ============================================
let appState = {
    user: null,
    emailConnected: false,
    emailConfig: null,
    fbConnected: false,
    fbConfig: null,
    bots: [],
    selectedFbPage: null
};

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    loadState();
    checkAuth();
    initDashboardCounters();
    generateChart();
    generateBots();
});

function loadState() {
    const saved = localStorage.getItem('botsales_admin_state');
    if (saved) {
        appState = { ...appState, ...JSON.parse(saved) };
    }
}

function saveState() {
    localStorage.setItem('botsales_admin_state', JSON.stringify(appState));
}

function checkAuth() {
    const params = new URLSearchParams(window.location.search);
    const forceLogin = params.get('login') === '1';

    if (forceLogin) {
        localStorage.removeItem('botsales_admin_session');

        document.getElementById('adminLoginGate').style.display = 'flex';
        document.getElementById('adminDashboard').style.display = 'none';

        // Remove the query parameter without refreshing the page
        window.history.replaceState({}, document.title, 'admin.html');
        return;
    }

    const session = localStorage.getItem('botsales_admin_session');

    if (session) {
        try {
            const user = JSON.parse(session);
            appState.user = user;
            showDashboard();
        } catch (error) {
            localStorage.removeItem('botsales_admin_session');
        }
    }
}

// ============================================
// ADMIN LOGIN
// ============================================
function handleAdminLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('adminEmail').value;
    const password = document.getElementById('adminPassword').value;
    const btn = document.getElementById('loginBtn');
    const error = document.getElementById('loginError');
    
    error.classList.remove('show');
    btn.classList.add('loading');
    
    setTimeout(() => {
        btn.classList.remove('loading');
        
        // Check registered users from landing page
        const users = JSON.parse(localStorage.getItem('botsales_users') || '[]');
        const user = users.find(u => u.email === email);
        
        // Accept any valid email for demo, or match registered user
        if (email && password.length >= 4) {
            const userData = user || {
                name: email.split('@')[0].replace(/[^a-zA-Z]/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
                email: email,
                company: email.split('@')[1]?.split('.')[0]?.replace(/\b\w/g, l => l.toUpperCase()) || 'My Company',
                industry: 'technology',
                companySize: '11-50'
            };
            
            appState.user = userData;
            localStorage.setItem('botsales_admin_session', JSON.stringify(userData));
            saveState();
            showDashboard();
            showAdminToast('Welcome back, ' + userData.name + '! 🎉', 'success');
        } else {
            error.querySelector('span').textContent = 'Invalid email or password. Please try again.';
            error.classList.add('show');
        }
    }, 1500);
}

function toggleAdminPassword() {
    const input = document.getElementById('adminPassword');
    const icon = document.getElementById('passToggleIcon');
    
    if (input.type === 'password') {
        input.type = 'text';
        icon.className = 'fas fa-eye-slash';
    } else {
        input.type = 'password';
        icon.className = 'fas fa-eye';
    }
}

function showDashboard() {
    document.getElementById('adminLoginGate').style.display = 'none';
    document.getElementById('adminDashboard').style.display = 'flex';
    
    updateUserUI();
    updateConnectionStatuses();
    loadSettings();
}

function updateUserUI() {
    if (!appState.user) return;
    
    const initials = appState.user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
    
    document.getElementById('sidebarAvatar').textContent = initials;
    document.getElementById('sidebarUserName').textContent = appState.user.name;
    document.getElementById('sidebarCompany').textContent = appState.user.company;
    document.getElementById('topbarAvatar').textContent = initials;
    document.getElementById('topbarName').textContent = appState.user.name.split(' ')[0];
}

function handleLogout() {
    localStorage.removeItem('botsales_admin_session');
    appState.user = null;
    document.getElementById('adminDashboard').style.display = 'none';
    document.getElementById('adminLoginGate').style.display = 'flex';
    document.getElementById('adminLoginForm').reset();
    showAdminToast('Logged out successfully', 'info');
}

// ============================================
// NAVIGATION
// ============================================
function navigateTo(page, clickedEl) {
    // Update pages
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    const targetPage = document.getElementById('page-' + page);
    if (targetPage) targetPage.classList.add('active');
    
    // Update nav
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    if (clickedEl) {
        clickedEl.classList.add('active');
    } else {
        document.querySelector(`[data-page="${page}"]`)?.classList.add('active');
    }
    
    // Update breadcrumb
    const pageNames = {
        dashboard: 'Dashboard',
        chatbots: 'Chatbot Management',
        conversations: 'Conversations',
        email: 'Email Connection',
        facebook: 'Facebook Page',
        integrations: 'Other Integrations',
        analytics: 'Analytics',
        settings: 'Settings',
        team: 'Team Members'
    };
    
    document.getElementById('breadcrumbPage').textContent = pageNames[page] || page;
    
    // Close dropdowns
    closeDropdowns();
    
    // Close sidebar on mobile
    document.getElementById('sidebar').classList.remove('open');
    
    return false;
}

function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('open');
}

// ============================================
// DROPDOWNS
// ============================================
function toggleUserMenu() {
    document.getElementById('notifDropdown').classList.remove('show');
    document.getElementById('userDropdown').classList.toggle('show');
}

function toggleNotifications() {
    document.getElementById('userDropdown').classList.remove('show');
    document.getElementById('notifDropdown').classList.toggle('show');
}

function closeDropdowns() {
    document.getElementById('userDropdown')?.classList.remove('show');
    document.getElementById('notifDropdown')?.classList.remove('show');
}

document.addEventListener('click', function(e) {
    if (!e.target.closest('.topbar-user') && !e.target.closest('.user-dropdown')) {
        document.getElementById('userDropdown')?.classList.remove('show');
    }
    if (!e.target.closest('.topbar-icon') && !e.target.closest('.notif-dropdown')) {
        document.getElementById('notifDropdown')?.classList.remove('show');
    }
});

// ============================================
// EMAIL CONNECTION
// ============================================
function fillEmailDefaults() {
    const provider = document.getElementById('emailProvider').value;
    const smtpSettings = document.getElementById('smtpSettings');
    
    const configs = {
        gmail: { smtp: 'smtp.gmail.com', smtpPort: 587, imap: 'imap.gmail.com', imapPort: 993, enc: 'tls' },
        outlook: { smtp: 'smtp.office365.com', smtpPort: 587, imap: 'outlook.office365.com', imapPort: 993, enc: 'tls' },
        yahoo: { smtp: 'smtp.mail.yahoo.com', smtpPort: 587, imap: 'imap.mail.yahoo.com', imapPort: 993, enc: 'tls' },
        custom: { smtp: '', smtpPort: '', imap: '', imapPort: '', enc: 'tls' }
    };
    
    if (provider && configs[provider]) {
        smtpSettings.style.display = 'block';
        const c = configs[provider];
        document.getElementById('smtpHost').value = c.smtp;
        document.getElementById('smtpPort').value = c.smtpPort;
        document.getElementById('imapHost').value = c.imap;
        document.getElementById('imapPort').value = c.imapPort;
    } else {
        smtpSettings.style.display = 'none';
    }
}

function testEmailConnection() {
    const email = document.getElementById('emailAddress').value;
    const password = document.getElementById('emailPassword').value;
    
    if (!email || !password) {
        showAdminToast('Please fill in email and password first', 'warning');
        return;
    }
    
    showAdminToast('Testing connection...', 'info');
    
    setTimeout(() => {
        showAdminToast('Connection test successful! ✅', 'success');
    }, 2000);
}

function connectEmail(e) {
    e.preventDefault();
    
    const btn = document.getElementById('connectEmailBtn');
    btn.classList.add('loading');
    
    setTimeout(() => {
        btn.classList.remove('loading');
        
        appState.emailConnected = true;
        appState.emailConfig = {
            provider: document.getElementById('emailProvider').value,
            email: document.getElementById('emailAddress').value,
            displayName: document.getElementById('emailDisplayName').value,
            smtpHost: document.getElementById('smtpHost').value,
            smtpPort: document.getElementById('smtpPort').value,
            imapHost: document.getElementById('imapHost').value,
            imapPort: document.getElementById('imapPort').value,
            autoRespond: document.getElementById('autoRespond').checked,
            forwardTeam: document.getElementById('forwardTeam').checked,
            leadNotif: document.getElementById('leadNotif').checked,
            connectedAt: new Date().toISOString()
        };
        
        saveState();
        updateConnectionStatuses();
        
        document.getElementById('disconnectEmailBtn').style.display = 'inline-block';
        
        showAdminToast('Email connected successfully! 📧', 'success');
    }, 2000);
}

function disconnectEmail() {
    if (!confirm('Are you sure you want to disconnect your email?')) return;
    
    appState.emailConnected = false;
    appState.emailConfig = null;
    saveState();
    updateConnectionStatuses();
    
    document.getElementById('disconnectEmailBtn').style.display = 'none';
    document.getElementById('emailForm').reset();
    document.getElementById('smtpSettings').style.display = 'none';
    
    showAdminToast('Email disconnected', 'info');
}

// ============================================
// FACEBOOK CONNECTION
// ============================================
function connectFacebook() {
    openAdminModal('fbLoginModal');
}

function completeFbLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('fbLoginEmail').value;
    
    if (email) {
        document.getElementById('fbPageSelect').style.display = 'block';
        
        // Pre-fill with company name if available
        if (appState.user?.company) {
            document.querySelector('.fb-page-option.active strong').textContent = appState.user.company;
        }
    }
}

function selectFbPage(el, name, id) {
    document.querySelectorAll('.fb-page-option').forEach(o => o.classList.remove('active'));
    el.classList.add('active');
    appState.selectedFbPage = { name, id };
}

function confirmFbPage() {
    const page = appState.selectedFbPage || {
        name: appState.user?.company || 'My Business Page',
        id: '123456789'
    };
    
    closeAdminModal('fbLoginModal');
    
    showAdminToast('Connecting Facebook page...', 'info');
    
    setTimeout(() => {
        appState.fbConnected = true;
        appState.fbConfig = {
            pageName: page.name,
            pageId: page.id,
            pageUrl: 'facebook.com/' + page.name.toLowerCase().replace(/\s/g, ''),
            accessToken: 'EAA' + generateToken(),
            likes: Math.floor(Math.random() * 5000) + 1000,
            followers: Math.floor(Math.random() * 8000) + 2000,
            autoReply: true,
            commentReply: false,
            leadGen: true,
            readReceipts: true,
            connectedAt: new Date().toISOString()
        };
        
        saveState();
        updateConnectionStatuses();
        updateFbUI();
        
        showAdminToast('Facebook page connected successfully! 🎉', 'success');
    }, 1500);
}

function updateFbUI() {
    if (!appState.fbConnected || !appState.fbConfig) return;
    
    const config = appState.fbConfig;
    
    // Show connected section, hide connect prompt
    document.getElementById('fbConnectSection').style.display = 'none';
    document.getElementById('fbConnectedSection').style.display = 'block';
    
    // Update page info
    document.getElementById('fbPageName').textContent = config.pageName;
    document.getElementById('fbPageUrl').textContent = config.pageUrl;
    document.getElementById('fbPageId').value = config.pageId;
    document.getElementById('fbAccessToken').value = config.accessToken;
    document.getElementById('fbLikes').textContent = config.likes.toLocaleString();
    document.getElementById('fbFollowers').textContent = config.followers.toLocaleString();
    
    // Update banner
    document.getElementById('fbBannerTitle').textContent = config.pageName + ' Connected';
    document.getElementById('fbBannerDesc').textContent = 'Your Facebook page is connected and receiving messages.';
    document.getElementById('fbBannerBadge').innerHTML = '<span class="badge-connected">Connected</span>';
    
    // Update stats
    document.getElementById('fbMsgReceived').textContent = Math.floor(Math.random() * 500) + 100;
    document.getElementById('fbMsgReplied').textContent = Math.floor(Math.random() * 400) + 50;
    document.getElementById('fbLeadsCapt').textContent = Math.floor(Math.random() * 50) + 10;
    
    // Update toggles
    document.getElementById('fbAutoReply').checked = config.autoReply;
    document.getElementById('fbCommentReply').checked = config.commentReply;
    document.getElementById('fbLeadGen').checked = config.leadGen;
    document.getElementById('fbReadReceipts').checked = config.readReceipts;
}

function saveFbSettings() {
    if (!appState.fbConfig) return;
    
    appState.fbConfig.welcomeMsg = document.getElementById('fbWelcomeMsg').value;
    appState.fbConfig.awayMsg = document.getElementById('fbAwayMsg').value;
    appState.fbConfig.autoReply = document.getElementById('fbAutoReply').checked;
    appState.fbConfig.commentReply = document.getElementById('fbCommentReply').checked;
    appState.fbConfig.leadGen = document.getElementById('fbLeadGen').checked;
    appState.fbConfig.readReceipts = document.getElementById('fbReadReceipts').checked;
    
    saveState();
    showAdminToast('Facebook settings saved! ✅', 'success');
}

function disconnectFacebook() {
    if (!confirm('Are you sure you want to disconnect your Facebook page?')) return;
    
    appState.fbConnected = false;
    appState.fbConfig = null;
    saveState();
    updateConnectionStatuses();
    
    // Reset UI
    document.getElementById('fbConnectSection').style.display = 'block';
    document.getElementById('fbConnectedSection').style.display = 'none';
    document.getElementById('fbBannerTitle').textContent = 'Facebook Page Not Connected';
    document.getElementById('fbBannerDesc').textContent = 'Link your Facebook page to automate Messenger responses and capture leads.';
    document.getElementById('fbBannerBadge').innerHTML = '<span class="badge-disconnected">Disconnected</span>';
    
    showAdminToast('Facebook page disconnected', 'info');
}

// ============================================
// CONNECTION STATUS UPDATES
// ============================================
function updateConnectionStatuses() {
    // Email
    const emailDot = document.getElementById('emailStatusDot');
    const dashEmailStatus = document.getElementById('dashEmailStatus');
    const dashEmailBadge = document.getElementById('dashEmailBadge');
    const emailBanner = document.getElementById('emailBannerBadge');
    const emailBannerTitle = document.getElementById('emailBannerTitle');
    const emailBannerDesc = document.getElementById('emailBannerDesc');
    
    if (appState.emailConnected && appState.emailConfig) {
        emailDot?.classList.add('connected');
        if (dashEmailStatus) dashEmailStatus.textContent = appState.emailConfig.email;
        if (dashEmailBadge) dashEmailBadge.innerHTML = '<i class="fas fa-check-circle"></i>';
        if (emailBanner) emailBanner.innerHTML = '<span class="badge-connected">Connected</span>';
        if (emailBannerTitle) emailBannerTitle.textContent = 'Email Connected';
        if (emailBannerDesc) emailBannerDesc.textContent = 'Connected as ' + appState.emailConfig.email;
        
        document.getElementById('emailsSent').textContent = Math.floor(Math.random() * 200) + 50;
        document.getElementById('emailsReceived').textContent = Math.floor(Math.random() * 300) + 100;
        document.getElementById('emailsAutoReplied').textContent = Math.floor(Math.random() * 150) + 30;
        
        if (document.getElementById('disconnectEmailBtn')) {
            document.getElementById('disconnectEmailBtn').style.display = 'inline-block';
        }
        
        // Pre-fill form
        if (appState.emailConfig.email) {
            document.getElementById('emailAddress').value = appState.emailConfig.email;
            document.getElementById('emailDisplayName').value = appState.emailConfig.displayName || '';
            document.getElementById('emailProvider').value = appState.emailConfig.provider || '';
            if (appState.emailConfig.provider) fillEmailDefaults();
        }
    } else {
        emailDot?.classList.remove('connected');
        if (dashEmailStatus) dashEmailStatus.textContent = 'Not connected';
        if (dashEmailBadge) dashEmailBadge.innerHTML = '<i class="fas fa-times-circle"></i>';
    }
    
    // Facebook
    const fbDot = document.getElementById('fbStatusDot');
    const dashFbStatus = document.getElementById('dashFbStatus');
    const dashFbBadge = document.getElementById('dashFbBadge');
    
    if (appState.fbConnected && appState.fbConfig) {
        fbDot?.classList.add('connected');
        if (dashFbStatus) dashFbStatus.textContent = appState.fbConfig.pageName;
        if (dashFbBadge) dashFbBadge.innerHTML = '<i class="fas fa-check-circle"></i>';
        updateFbUI();
    } else {
        fbDot?.classList.remove('connected');
        if (dashFbStatus) dashFbStatus.textContent = 'Not connected';
        if (dashFbBadge) dashFbBadge.innerHTML = '<i class="fas fa-times-circle"></i>';
    }
}

// ============================================
// CHATBOT MANAGEMENT
// ============================================
function generateBots() {
    if (appState.bots.length === 0) {
        appState.bots = [
            { id: 1, name: 'Sales Assistant', channel: 'web', personality: 'friendly', chats: 1205, leads: 89, rate: 78, color: '#4f46e5' },
            { id: 2, name: 'FB Support Bot', channel: 'facebook', personality: 'professional', chats: 843, leads: 56, rate: 65, color: '#1877f2' },
            { id: 3, name: 'Email Responder', channel: 'email', personality: 'formal', chats: 411, leads: 34, rate: 52, color: '#10b981' }
        ];
    }
    renderBots();
}

function renderBots() {
    const grid = document.getElementById('botGrid');
    if (!grid) return;
    
    grid.innerHTML = appState.bots.map(bot => {
        const channelIcon = bot.channel === 'facebook' ? 'fab fa-facebook-messenger' : 
                           bot.channel === 'email' ? 'fas fa-envelope' : 'fas fa-robot';
        const channelLabel = bot.channel === 'facebook' ? 'Facebook Messenger' : 
                            bot.channel === 'email' ? 'Email' : 'Web Chat';
        
        return `
        <div class="col-lg-4 col-md-6">
            <div class="bot-card">
                <div class="bot-card-header">
                    <div class="bot-card-avatar" style="background: ${bot.color}">
                        <i class="${channelIcon}"></i>
                    </div>
                    <span class="status-badge active">Active</span>
                </div>
                <h5 class="bot-card-name">${bot.name}</h5>
                <p class="bot-card-channel">${channelLabel} · ${bot.personality}</p>
                <div class="bot-card-stats">
                    <div>
                        <strong>${bot.chats.toLocaleString()}</strong>
                        <small>Chats</small>
                    </div>
                    <div>
                        <strong>${bot.leads}</strong>
                        <small>Leads</small>
                    </div>
                    <div>
                        <strong>${bot.rate}%</strong>
                        <small>Success</small>
                    </div>
                </div>
                <div class="bot-card-actions">
                    <button class="btn-edit"><i class="fas fa-edit me-1"></i>Edit</button>
                    <button class="btn-delete" onclick="deleteBot(${bot.id})"><i class="fas fa-trash me-1"></i>Delete</button>
                </div>
            </div>
        </div>`;
    }).join('');
}

function openCreateBot() {
    openAdminModal('createBotModal');
}

function createBot(e) {
    e.preventDefault();
    
    const channelColors = { web: '#4f46e5', facebook: '#1877f2', email: '#10b981' };
    const channel = document.getElementById('botChannel').value;
    
    const newBot = {
        id: Date.now(),
        name: document.getElementById('botName').value,
        channel: channel,
        personality: document.getElementById('botPersonality').value,
        chats: 0,
        leads: 0,
        rate: 0,
        color: channelColors[channel]
    };
    
    appState.bots.push(newBot);
    saveState();
    renderBots();
    closeAdminModal('createBotModal');
    document.getElementById('createBotForm').reset();
    
    showAdminToast('Chatbot "' + newBot.name + '" created! 🤖', 'success');
}

function deleteBot(id) {
    if (!confirm('Are you sure you want to delete this chatbot?')) return;
    
    appState.bots = appState.bots.filter(b => b.id !== id);
    saveState();
    renderBots();
    showAdminToast('Chatbot deleted', 'info');
}

// ============================================
// DASHBOARD CHART
// ============================================
function generateChart() {
    const chart = document.getElementById('mainChart');
    if (!chart) return;
    
    const data = [
        { conv: 65, sales: 30 },
        { conv: 80, sales: 45 },
        { conv: 55, sales: 25 },
        { conv: 90, sales: 60 },
        { conv: 70, sales: 40 },
        { conv: 95, sales: 55 },
        { conv: 85, sales: 50 }
    ];
    
    chart.innerHTML = data.map(d => `
        <div class="bar-group">
            <div class="bar primary" style="height: ${d.conv}%"></div>
            <div class="bar success" style="height: ${d.sales}%"></div>
        </div>
    `).join('');
}

// ============================================
// DASHBOARD COUNTERS
// ============================================
function initDashboardCounters() {
    const counters = document.querySelectorAll('.counter-up');
    
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const target = parseInt(el.getAttribute('data-count'));
                animateCount(el, target);
                observer.unobserve(el);
            }
        });
    }, { threshold: 0.5 });
    
    counters.forEach(c => observer.observe(c));
}

function animateCount(el, target) {
    let current = 0;
    const increment = target / 50;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        el.textContent = Math.floor(current).toLocaleString();
    }, 30);
}

// ============================================
// SETTINGS
// ============================================
function loadSettings() {
    if (!appState.user) return;
    
    const el = id => document.getElementById(id);
    if (el('setCompanyName')) el('setCompanyName').value = appState.user.company || '';
    if (el('setEmail')) el('setEmail').value = appState.user.email || '';
    if (el('setPhone')) el('setPhone').value = appState.user.phone || '';
}

function saveSettings(e) {
    e.preventDefault();
    
    appState.user.company = document.getElementById('setCompanyName').value;
    appState.user.email = document.getElementById('setEmail').value;
    appState.user.phone = document.getElementById('setPhone').value;
    appState.user.website = document.getElementById('setWebsite').value;
    appState.user.description = document.getElementById('setDescription').value;
    
    localStorage.setItem('botsales_admin_session', JSON.stringify(appState.user));
    saveState();
    updateUserUI();
    
    showAdminToast('Settings saved successfully! ✅', 'success');
}

// ============================================
// MODAL HELPERS
// ============================================
function openAdminModal(id) {
    document.getElementById(id).classList.add('show');
}

function closeAdminModal(id) {
    document.getElementById(id).classList.remove('show');
}

// Close modal on overlay click
document.querySelectorAll('.admin-modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', function(e) {
        if (e.target === this) this.classList.remove('show');
    });
});

// ============================================
// UTILITY FUNCTIONS
// ============================================
function toggleField(fieldId) {
    const input = document.getElementById(fieldId);
    const icon = input.parentElement.querySelector('i');
    
    if (input.type === 'password') {
        input.type = 'text';
        icon.className = 'fas fa-eye-slash';
    } else {
        input.type = 'password';
        icon.className = 'fas fa-eye';
    }
}

function generateToken() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < 40; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

function showAdminToast(message, type = 'info') {
    const container = document.getElementById('adminToast');
    const toast = document.createElement('div');
    
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        info: 'fa-info-circle',
        warning: 'fa-exclamation-triangle'
    };
    
    toast.className = `admin-toast ${type}`;
    toast.innerHTML = `<i class="fas ${icons[type]}"></i><span>${message}</span>`;
    container.appendChild(toast);
    
    setTimeout(() => toast.remove(), 3500);
}

// Keyboard shortcut
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        document.querySelectorAll('.admin-modal-overlay.show').forEach(m => m.classList.remove('show'));
    }
});

function openInviteMemberModal() {
    const modal = document.getElementById('inviteMemberModal');
    const nameInput = document.getElementById('inviteName');

    if (!modal) {
        console.error('Invite Member modal was not found.');
        return;
    }

    modal.classList.add('show');
    document.body.style.overflow = 'hidden';

    setTimeout(() => {
        nameInput?.focus();
    }, 100);
}

function closeInviteMemberModal() {
    const modal = document.getElementById('inviteMemberModal');

    if (!modal) return;

    modal.classList.remove('show');
    document.body.style.overflow = '';
}

/* Submit invitation */
document
    .getElementById('inviteMemberForm')
    ?.addEventListener('submit', function (event) {
        event.preventDefault();

        const name = document
            .getElementById('inviteName')
            .value
            .trim();

        const email = document
            .getElementById('inviteEmail')
            .value
            .trim()
            .toLowerCase();

        const role = document
            .getElementById('inviteRole')
            .value;

        const message = document
            .getElementById('inviteMessage')
            .value
            .trim();

        const button =
            document.getElementById('sendInvitationButton');

        if (!name || !email || !role) {
            showAdminToast(
                'Please complete all required fields.',
                'warning'
            );
            return;
        }

        if (!isValidTeamEmail(email)) {
            showAdminToast(
                'Please enter a valid email address.',
                'error'
            );
            return;
        }

        button.classList.add('loading');
        button.disabled = true;

        setTimeout(() => {
            saveTeamInvitation({
                id: Date.now(),
                name: name,
                email: email,
                role: role,
                message: message,
                status: 'Invited',
                invitedAt: new Date().toISOString()
            });

            button.classList.remove('loading');
            button.disabled = false;

            event.target.reset();
            closeInviteMemberModal();

            showAdminToast(
                `Invitation sent to ${email}`,
                'success'
            );
        }, 1000);
    });

function isValidTeamEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function saveTeamInvitation(member) {
    const savedMembers = JSON.parse(
        localStorage.getItem('botsales_team_invitations') || '[]'
    );

    savedMembers.push(member);

    localStorage.setItem(
        'botsales_team_invitations',
        JSON.stringify(savedMembers)
    );
}

/* Close when clicking the dark background */
document
    .getElementById('inviteMemberModal')
    ?.addEventListener('click', function (event) {
        if (event.target === this) {
            closeInviteMemberModal();
        }
    });

/* Close using Escape */
document.addEventListener('keydown', function (event) {
    const modal = document.getElementById('inviteMemberModal');

    if (
        event.key === 'Escape' &&
        modal?.classList.contains('show')
    ) {
        closeInviteMemberModal();
    }
});

// ============================================
// UNIFIED INBOX LOGIC
// ============================================
const inboxMessages = [];

function renderInbox() {
    const container = document.getElementById('inboxConversations');
    if (!container) return;

    const filtered = currentInboxChannel === 'all' 
        ? inboxMessages 
        : inboxMessages.filter(m => m.channel === currentInboxChannel);

    if (filtered.length === 0) {
        container.innerHTML = `<div style="padding:40px 20px; text-align:center; color: var(--gray);"><p>No messages in this channel</p></div>`;
        return;
    }

    container.innerHTML = filtered.map(msg => `
        <div class="inbox-msg-item ${msg.unread ? 'unread' : ''} ${currentActiveMsgId === msg.id ? 'active' : ''}" 
             onclick="openInboxChat(${msg.id})">
            <div class="inbox-msg-avatar ${msg.avatarClass}">
                ${msg.initials}
                <span class="channel-icon-mini ${msg.channelIcon}">
                    <i class="fab fa-${msg.channelIcon === 'fb' ? 'facebook-messenger' : msg.channelIcon === 'ig' ? 'instagram' : msg.channelIcon === 'wa' ? 'whatsapp' : ''}"></i>
                    ${msg.channelIcon === 'em' ? '<i class="fas fa-envelope"></i>' : ''}
                </span>
            </div>
            <div class="inbox-msg-content">
                <div class="inbox-msg-header">
                    <span class="inbox-msg-name">${msg.name}</span>
                    <span class="inbox-msg-time">${msg.time}</span>
                </div>
                <p class="inbox-msg-preview">${msg.preview}</p>
                ${msg.badge ? `<span class="inbox-msg-badge">${msg.badge} new</span>` : ''}
            </div>
        </div>
    `).join('');
}

function switchInboxChannel(el, channel) {
    document.querySelectorAll('.inbox-tab').forEach(t => t.classList.remove('active'));
    el.classList.add('active');
    currentInboxChannel = channel;
    currentActiveMsgId = null;
    document.getElementById('inboxEmpty').style.display = 'flex';
    document.getElementById('inboxChatView').style.display = 'none';
    renderInbox();
}

function filterByStatus(el, status) {
    document.querySelectorAll('.inbox-filter').forEach(f => f.classList.remove('active'));
    el.classList.add('active');
}

function filterInboxMessages() {
    const query = document.getElementById('inboxSearchInput').value.toLowerCase();
    document.querySelectorAll('.inbox-msg-item').forEach(item => {
        item.style.display = item.textContent.toLowerCase().includes(query) ? 'flex' : 'none';
    });
}

function openInboxChat(id) {
    const msg = inboxMessages.find(m => m.id === id);
    if (!msg) return;

    currentActiveMsgId = id;
    msg.unread = false;
    msg.badge = 0;
    renderInbox();

    document.getElementById('inboxEmpty').style.display = 'none';
    document.getElementById('inboxChatView').style.display = 'flex';

    document.getElementById('chatAvatar').textContent = msg.initials;
    document.getElementById('chatAvatar').className = 'chat-avatar ' + msg.avatarClass;
    document.getElementById('chatUserName').textContent = msg.name;
    document.getElementById('chatUserChannel').innerHTML = `<i class="fas fa-circle text-success" style="font-size:8px;"></i> ${msg.channelLabel} · Online`;

    const chatBox = document.getElementById('chatMessages');
    chatBox.innerHTML = sampleChat.map(m => `
        <div class="chat-msg ${m.from}">
            ${m.text}
            <span class="chat-msg-time">${m.time}</span>
        </div>
    `).join('');
    chatBox.scrollTop = chatBox.scrollHeight;
}

function sendChatMessage() {
    const input = document.getElementById('chatInputField');
    const text = input.value.trim();
    if (!text) return;

    const chatBox = document.getElementById('chatMessages');
    const time = new Date().toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
    
    chatBox.innerHTML += `<div class="chat-msg sent">${text}<span class="chat-msg-time">${time}</span></div>`;
    input.value = '';
    chatBox.scrollTop = chatBox.scrollHeight;

    setTimeout(() => {
        chatBox.innerHTML += `<div class="chat-msg received">Thanks for your message! Our AI is processing your request. 🤖<span class="chat-msg-time">${time}</span></div>`;
        chatBox.scrollTop = chatBox.scrollHeight;
    }, 1500);
}

function toggleConnectCard() {
    document.getElementById('connectCardBody').classList.toggle('collapsed');
    document.getElementById('connectCardArrow').classList.toggle('fa-chevron-up');
    document.getElementById('connectCardArrow').classList.toggle('fa-chevron-down');
}

function openMessagingAd() {
    alert("Messaging Ad Wizard coming soon!");
}

document.addEventListener('DOMContentLoaded', () => setTimeout(renderInbox, 100));

// ============================================
// WHATSAPP & INSTAGRAM FUNCTIONS
// ============================================
function connectWhatsApp() {
    showAdminToast('Opening WhatsApp Business authorization...', 'info');
    setTimeout(() => {
        showAdminToast('WhatsApp API Integration coming soon!', 'warning');
    }, 1500);
}

function connectInstagram() {
    showAdminToast('Opening Instagram login portal...', 'info');
    setTimeout(() => {
        showAdminToast('Instagram API Integration coming soon!', 'warning');
    }, 1500);
}
// ============================================
// BotSales AI - Member Dashboard Scripts
// ============================================

document.addEventListener('DOMContentLoaded', () => {

    // ============= Data =============
    const conversations = [
        {
            id: 1,
            name: 'Sarah Mitchell',
            initials: 'SM',
            email: 'sarah@tech.com',
            color: '#4361ee',
            channel: 'web',
            channelLabel: 'Web',
            lastMessage: 'I want to know about pricing...',
            status: 'active',
            duration: '5:23',
            messages: [
                { type: 'visitor', text: 'Hi! I want to know about your pricing plans.', time: '10:30 AM' },
                { type: 'agent', text: 'Hello Sarah! We have several pricing options available.', time: '10:31 AM' },
                { type: 'visitor', text: 'I want to know about pricing for enterprise use.', time: '10:32 AM' },
                { type: 'agent', text: 'Our enterprise plan starts at $99/month with unlimited conversations.', time: '10:33 AM' }
            ]
        },
        {
            id: 2,
            name: 'James Rodriguez',
            initials: 'JR',
            email: 'james@sales.co',
            color: '#2dc653',
            channel: 'fb',
            channelLabel: 'FB',
            lastMessage: 'Do you offer enterprise plans?',
            status: 'active',
            duration: '3:15',
            messages: [
                { type: 'visitor', text: 'Do you offer enterprise plans?', time: '11:00 AM' },
                { type: 'agent', text: 'Yes! Our enterprise plan includes advanced analytics and priority support.', time: '11:02 AM' },
                { type: 'visitor', text: 'That sounds great. Can I get a demo?', time: '11:03 AM' }
            ]
        },
        {
            id: 3,
            name: 'Amy Kim',
            initials: 'AK',
            email: 'amy@store.io',
            color: '#06b6d4',
            channel: 'email',
            channelLabel: 'Email',
            lastMessage: 'Thanks for the quick response!',
            status: 'resolved',
            duration: '8:42',
            messages: [
                { type: 'visitor', text: 'I had an issue with my integration. Can you help?', time: '9:00 AM' },
                { type: 'agent', text: 'Of course! Let me look into that for you.', time: '9:05 AM' },
                { type: 'agent', text: 'I found the issue. Please try reconnecting your API key.', time: '9:15 AM' },
                { type: 'visitor', text: 'Thanks for the quick response!', time: '9:20 AM' }
            ]
        },
        {
            id: 4,
            name: 'Mike Johnson',
            initials: 'MJ',
            email: 'mike@corp.net',
            color: '#f5a623',
            channel: 'web',
            channelLabel: 'Web',
            lastMessage: 'Can I integrate with Shopify?',
            status: 'pending',
            duration: '2:10',
            messages: [
                { type: 'visitor', text: 'Can I integrate with Shopify?', time: '2:00 PM' },
                { type: 'agent', text: 'Yes! We have a native Shopify integration. Let me send you the docs.', time: '2:02 PM' }
            ]
        },
        {
            id: 5,
            name: 'Lisa Park',
            initials: 'LP',
            email: 'lisa@design.co',
            color: '#7c3aed',
            channel: 'fb',
            channelLabel: 'FB',
            lastMessage: 'What languages do you support?',
            status: 'resolved',
            duration: '4:55',
            messages: [
                { type: 'visitor', text: 'What languages do you support?', time: '3:00 PM' },
                { type: 'agent', text: 'We support over 50 languages including English, Spanish, French, and more!', time: '3:02 PM' },
                { type: 'visitor', text: 'Perfect, that covers what we need.', time: '3:05 PM' }
            ]
        },
        {
            id: 6,
            name: 'David Chen',
            initials: 'DC',
            email: 'david@tech.io',
            color: '#ef4444',
            channel: 'email',
            channelLabel: 'Email',
            lastMessage: 'Need help with API integration',
            status: 'active',
            duration: '12:30',
            messages: [
                { type: 'visitor', text: 'I need help with API integration.', time: '8:00 AM' },
                { type: 'agent', text: 'Sure! What specific API endpoint are you having trouble with?', time: '8:05 AM' },
                { type: 'visitor', text: 'The webhook endpoint keeps returning 403 errors.', time: '8:10 AM' },
                { type: 'agent', text: 'That\'s likely an authentication issue. Let me check your API key permissions.', time: '8:15 AM' }
            ]
        },
        {
            id: 7,
            name: 'Emma Wilson',
            initials: 'EW',
            email: 'emma@startup.com',
            color: '#ec4899',
            channel: 'web',
            channelLabel: 'Web',
            lastMessage: 'How do I customize the chatbot widget?',
            status: 'pending',
            duration: '1:45',
            messages: [
                { type: 'visitor', text: 'How do I customize the chatbot widget?', time: '4:00 PM' },
                { type: 'agent', text: 'You can customize it from Settings > Widget > Appearance.', time: '4:02 PM' }
            ]
        },
        {
            id: 8,
            name: 'Robert Lee',
            initials: 'RL',
            email: 'robert@agency.com',
            color: '#0891b2',
            channel: 'email',
            channelLabel: 'Email',
            lastMessage: 'Invoice request for last month',
            status: 'resolved',
            duration: '6:20',
            messages: [
                { type: 'visitor', text: 'Can I get the invoice for last month?', time: '1:00 PM' },
                { type: 'agent', text: 'Sure! I\'ve sent the invoice to your email.', time: '1:10 PM' },
                { type: 'visitor', text: 'Invoice request for last month - received, thanks!', time: '1:15 PM' }
            ]
        }
    ];

    // ============= DOM Elements =============
    const sidebar = document.getElementById('sidebar');
    const sidebarOverlay = document.getElementById('sidebarOverlay');
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebarClose = document.getElementById('sidebarClose');
    const navLinks = document.querySelectorAll('.sidebar-nav .nav-link');
    const pages = document.querySelectorAll('.page-content');
    const breadcrumbTitle = document.getElementById('currentPageTitle');
    const searchInput = document.getElementById('searchInput');
    const channelFilter = document.getElementById('channelFilter');
    const conversationBody = document.getElementById('conversationBody');
    const emptyState = document.getElementById('emptyState');
    const refreshBtn = document.getElementById('refreshBtn');
    const notificationBtn = document.getElementById('notificationBtn');
    const notificationPanel = document.getElementById('notificationPanel');
    const clearNotifsBtn = document.getElementById('clearNotifs');
    const logoutBtn = document.getElementById('logoutBtn');
    const saveSettingsBtn = document.getElementById('saveSettingsBtn');
    const toastContainer = document.getElementById('toastContainer');
    const chatModal = new bootstrap.Modal(document.getElementById('chatModal'));
    const chatMessages = document.getElementById('chatMessages');
    const chatInput = document.getElementById('chatInput');
    const sendMsgBtn = document.getElementById('sendMsgBtn');

    let currentChatData = null;
    let adInterval = null;
    let currentSlide = 0;

    // ============= Sidebar Toggle (Mobile) =============
    function openSidebar() {
        sidebar.classList.add('open');
        sidebarOverlay.classList.add('show');
        document.body.style.overflow = 'hidden';
    }

    function closeSidebar() {
        sidebar.classList.remove('open');
        sidebarOverlay.classList.remove('show');
        document.body.style.overflow = '';
    }

    if (sidebarToggle) sidebarToggle.addEventListener('click', openSidebar);
    if (sidebarClose) sidebarClose.addEventListener('click', closeSidebar);
    if (sidebarOverlay) sidebarOverlay.addEventListener('click', closeSidebar);

    // ============= Navigation =============
    const pageNames = {
        conversations: 'Conversations',
        email: 'Email Connection',
        facebook: 'Facebook Page',
        analytics: 'Analytics',
        settings: 'Settings'
    };

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = link.getAttribute('data-page');

            // Update active nav
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');

            // Show page
            pages.forEach(p => p.classList.remove('active'));
            const targetPage = document.getElementById(`page-${page}`);
            if (targetPage) {
                targetPage.classList.add('active');
                // Re-trigger animations
                targetPage.querySelectorAll('.fade-in').forEach(el => {
                    el.style.animation = 'none';
                    el.offsetHeight; // Trigger reflow
                    el.style.animation = '';
                });
            }

            // Update breadcrumb
            breadcrumbTitle.textContent = pageNames[page] || page;

            // Close sidebar on mobile
            closeSidebar();

            // Trigger page-specific animations
            if (page === 'analytics') {
                setTimeout(animateAnalytics, 300);
            }
        });
    });

    // ============= Render Conversations Table =============
    function renderConversations(data) {
        conversationBody.innerHTML = '';
        const tableContainer = document.querySelector('.table-responsive');

        if (data.length === 0) {
            emptyState.classList.remove('d-none');
            tableContainer.style.display = 'none';
            return;
        }

        emptyState.classList.add('d-none');
        tableContainer.style.display = '';

        data.forEach((conv, index) => {
            const tr = document.createElement('tr');
            tr.classList.add('row-enter');
            tr.style.animationDelay = `${index * 0.08}s`;

            const channelClass = `channel-${conv.channel}`;
            const statusClass = `status-${conv.status}`;
            const channelIcon = conv.channel === 'web' ? 'bi-globe' :
                               conv.channel === 'fb' ? 'bi-facebook' : 'bi-envelope-fill';

            tr.innerHTML = `
                <td>
                    <div class="visitor-cell">
                        <div class="avatar" style="background: ${conv.color}; color: #fff;">${conv.initials}</div>
                        <div class="visitor-info">
                            <div class="visitor-name">${conv.name}</div>
                            <div class="visitor-email">${conv.email}</div>
                        </div>
                    </div>
                </td>
                <td>
                    <span class="channel-badge ${channelClass}">
                        <i class="bi ${channelIcon}"></i> ${conv.channelLabel}
                    </span>
                </td>
                <td><span class="last-message">${conv.lastMessage}</span></td>
                <td>
                    <span class="status-badge ${statusClass}">
                        ${conv.status.charAt(0).toUpperCase() + conv.status.slice(1)}
                    </span>
                </td>
                <td><span class="duration-cell">${conv.duration}</span></td>
                <td>
                    <button class="action-btn view-chat-btn" data-id="${conv.id}" title="View Chat">
                        <i class="bi bi-eye"></i>
                    </button>
                </td>
            `;

            conversationBody.appendChild(tr);
        });

        // Attach view chat events
        document.querySelectorAll('.view-chat-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = parseInt(btn.getAttribute('data-id'));
                openChat(id);
            });
        });

        // Row click to open chat
        conversationBody.querySelectorAll('tr').forEach((tr, i) => {
            tr.addEventListener('click', () => {
                openChat(data[i].id);
            });
        });
    }

    // ============= Filter & Search =============
    function filterConversations() {
        const search = searchInput.value.toLowerCase().trim();
        const channel = channelFilter.value;

        let filtered = conversations.filter(conv => {
            const matchSearch = !search ||
                conv.name.toLowerCase().includes(search) ||
                conv.email.toLowerCase().includes(search) ||
                conv.lastMessage.toLowerCase().includes(search);
            const matchChannel = channel === 'all' || conv.channel === channel;
            return matchSearch && matchChannel;
        });

        renderConversations(filtered);
    }

    searchInput.addEventListener('input', filterConversations);
    channelFilter.addEventListener('change', filterConversations);

    // ============= Refresh Button =============
    refreshBtn.addEventListener('click', () => {
        const icon = refreshBtn.querySelector('i');
        icon.classList.add('spinning');
        refreshBtn.disabled = true;

        setTimeout(() => {
            filterConversations();
            icon.classList.remove('spinning');
            refreshBtn.disabled = false;
            showToast('Conversations refreshed', 'success');
        }, 800);
    });

    // ============= Chat Modal =============
    function openChat(id) {
        const conv = conversations.find(c => c.id === id);
        if (!conv) return;

        currentChatData = conv;
        document.getElementById('modalAvatar').textContent = conv.initials;
        document.getElementById('modalAvatar').style.background = conv.color;
        document.getElementById('modalName').textContent = conv.name;
        document.getElementById('modalEmail').textContent = conv.email;

        renderChatMessages(conv.messages);
        chatModal.show();
    }

    function renderChatMessages(messages) {
        chatMessages.innerHTML = '';
        messages.forEach((msg, i) => {
            const div = document.createElement('div');
            div.className = `chat-msg ${msg.type === 'visitor' ? 'visitor' : 'agent'}`;
            div.style.animationDelay = `${i * 0.1}s`;
            div.innerHTML = `
                ${msg.text}
                <span class="msg-time">${msg.time}</span>
            `;
            chatMessages.appendChild(div);
        });

        // Scroll to bottom
        setTimeout(() => {
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }, 100);
    }

    // Send Message
    function sendMessage() {
        const text = chatInput.value.trim();
        if (!text || !currentChatData) return;

        const now = new Date();
        const time = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });

        const newMsg = { type: 'agent', text: text, time: time };
        currentChatData.messages.push(newMsg);

        const div = document.createElement('div');
        div.className = 'chat-msg agent';
        div.innerHTML = `${text}<span class="msg-time">${time}</span>`;
        chatMessages.appendChild(div);

        chatInput.value = '';
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    sendMsgBtn.addEventListener('click', sendMessage);
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });

    // ============= Notifications =============
    notificationBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        notificationPanel.classList.toggle('show');
    });

    document.addEventListener('click', (e) => {
        if (!notificationPanel.contains(e.target) && !notificationBtn.contains(e.target)) {
            notificationPanel.classList.remove('show');
        }
    });

    clearNotifsBtn.addEventListener('click', () => {
        const list = document.getElementById('notificationList');
        list.innerHTML = `
            <div class="notification-item" style="justify-content: center; padding: 32px;">
                <p style="color: var(--gray-400); font-size: 13px; margin: 0;">No new notifications</p>
            </div>
        `;
        const badge = notificationBtn.querySelector('.notification-badge');
        if (badge) badge.style.display = 'none';
        showToast('Notifications cleared', 'success');
    });

    // ============= Ad Slider =============
    const slides = document.querySelectorAll('.ad-slide');

    function showSlide(index) {
        slides.forEach(s => s.classList.remove('active'));
        adDots.forEach(d => d.classList.remove('active'));
        slides[index].classList.add('active');
        adDots[index].classList.add('active');
        currentSlide = index;
    }

    function nextSlide() {
        currentSlide = (currentSlide + 1) % slides.length;
        showSlide(currentSlide);
    }

    adDots.forEach(dot => {
        dot.addEventListener('click', () => {
            const slideIndex = parseInt(dot.getAttribute('data-slide'));
            showSlide(slideIndex);
            resetAdInterval();
        });
    });

    function startAdInterval() {
        adInterval = setInterval(nextSlide, 5000);
    }

    function resetAdInterval() {
        clearInterval(adInterval);
        startAdInterval();
    }

    startAdInterval();

    adClose.addEventListener('click', () => {
        adBanner.style.transition = 'all 0.4s ease';
        adBanner.style.opacity = '0';
        adBanner.style.transform = 'translateY(-20px)';
        adBanner.style.maxHeight = '0';
        adBanner.style.marginBottom = '0';
        adBanner.style.padding = '0';
        adBanner.style.overflow = 'hidden';
        clearInterval(adInterval);
        setTimeout(() => {
            adBanner.style.display = 'none';
        }, 400);
    });

    // ============= Counter Animation =============
    function animateCounters() {
        document.querySelectorAll('.stat-number[data-count]').forEach(el => {
            const target = parseInt(el.getAttribute('data-count'));
            let current = 0;
            const step = Math.max(1, Math.floor(target / 30));
            const interval = setInterval(() => {
                current += step;
                if (current >= target) {
                    current = target;
                    clearInterval(interval);
                }
                el.textContent = current;
            }, 40);
        });
    }

    // ============= Analytics Animations =============
    function animateAnalytics() {
        // Progress bars
        document.querySelectorAll('.analytics-bar-fill').forEach(bar => {
            const width = bar.getAttribute('data-width');
            bar.style.width = '0';
            setTimeout(() => {
                bar.style.width = width + '%';
            }, 200);
        });

        // Chart bars
        document.querySelectorAll('.chart-bar').forEach(bar => {
            const height = bar.getAttribute('data-height');
            bar.style.height = '0';
            bar.setAttribute('data-value', height + '%');
            setTimeout(() => {
                bar.style.height = height + '%';
            }, 300);
        });
    }

    // ============= Toast Notifications =============
    function showToast(message, type = 'info') {
        const iconMap = {
            success: 'bi-check-circle-fill text-success',
            warning: 'bi-exclamation-triangle-fill text-warning',
            error: 'bi-x-circle-fill text-danger',
            info: 'bi-info-circle-fill text-primary'
        };

        const toast = document.createElement('div');
        toast.className = `custom-toast ${type}`;
        toast.innerHTML = `
            <i class="bi ${iconMap[type]} toast-icon"></i>
            <span class="toast-message">${message}</span>
            <button class="toast-close"><i class="bi bi-x"></i></button>
        `;

        toastContainer.appendChild(toast);

        toast.querySelector('.toast-close').addEventListener('click', () => {
            removeToast(toast);
        });

        setTimeout(() => removeToast(toast), 4000);
    }

    function removeToast(toast) {
        toast.classList.add('hiding');
        setTimeout(() => toast.remove(), 300);
    }

    // ============= Logout =============
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault(); // Stop instant jump
            showToast('Logging out...', 'info');
            
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 800);
        });
    }
    // ============= Save Settings =============
    saveSettingsBtn.addEventListener('click', () => {
        saveSettingsBtn.innerHTML = '<i class="bi bi-hourglass-split spinning"></i> Saving...';
        saveSettingsBtn.disabled = true;

        setTimeout(() => {
            saveSettingsBtn.innerHTML = '<i class="bi bi-check-lg"></i> Save Changes';
            saveSettingsBtn.disabled = false;
            showToast('Settings saved successfully!', 'success');
        }, 1200);
    });

    // ============= Intersection Observer for Animations =============
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.animationPlayState = 'running';
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.fade-in').forEach(el => {
        el.style.animationPlayState = 'paused';
        observer.observe(el);
    });

    // ============= Initialize =============
    renderConversations(conversations);
    setTimeout(animateCounters, 600);

    // Animate analytics bars if initially visible
    const analyticsPage = document.getElementById('page-analytics');
    if (analyticsPage && analyticsPage.classList.contains('active')) {
        setTimeout(animateAnalytics, 300);
    }

    // Handle initial page from hash
    const hash = window.location.hash.replace('#', '');
    if (hash && pageNames[hash]) {
        const targetLink = document.querySelector(`.nav-link[data-page="${hash}"]`);
        if (targetLink) targetLink.click();
    }

});
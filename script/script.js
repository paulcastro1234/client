// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    initParticles();
    initNavbar();
    initCounters();
    initScrollReveal();
    initStepInteraction();
    initPricingToggle();
    initPasswordStrength();
    
    // Welcome toast after delay
    setTimeout(() => {
        showToast('Welcome! 👋 Explore our AI chatbot solutions.', 'info');
    }, 2000);
});

// ============================================
// PARTICLE BACKGROUND
// ============================================
function initParticles() {
    const container = document.getElementById('particles');
    if (!container) return;
    
    for (let i = 0; i < 30; i++) {
        const particle = document.createElement('div');
        particle.classList.add('particle');
        
        const size = Math.random() * 6 + 2;
        particle.style.width = size + 'px';
        particle.style.height = size + 'px';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDuration = Math.random() * 15 + 10 + 's';
        particle.style.animationDelay = Math.random() * 10 + 's';
        
        container.appendChild(particle);
    }
}

// ============================================
// NAVBAR SCROLL EFFECT
// ============================================
function initNavbar() {
    const navbar = document.getElementById('mainNavbar');
    const navLinks = document.querySelectorAll('.nav-link');
    
    window.addEventListener('scroll', function() {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        
        // Active nav link based on scroll position
        const sections = document.querySelectorAll('section[id]');
        let current = '';
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 100;
            if (window.scrollY >= sectionTop) {
                current = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === '#' + current) {
                link.classList.add('active');
            }
        });
    });

    // Smooth scroll for nav links
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                
                // Close mobile nav
                const navCollapse = document.getElementById('navbarNav');
                const bsCollapse = bootstrap.Collapse.getInstance(navCollapse);
                if (bsCollapse) bsCollapse.hide();
            }
        });
    });
}

// ============================================
// COUNTER ANIMATION
// ============================================
function initCounters() {
    const counters = document.querySelectorAll('.counter');
    
    const observerOptions = {
        threshold: 0.5
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const counter = entry.target;
                const target = parseInt(counter.getAttribute('data-target'));
                animateCounter(counter, target);
                observer.unobserve(counter);
            }
        });
    }, observerOptions);
    
    counters.forEach(counter => observer.observe(counter));
}

function animateCounter(element, target) {
    let current = 0;
    const increment = target / 60;
    const suffix = target >= 10 ? 'M+' : '+';
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            current = target;
            clearInterval(timer);
        }
        
        if (target >= 100) {
            element.textContent = Math.floor(current) + '+';
        } else {
            element.textContent = Math.floor(current) + 'M+';
        }
    }, 30);
}

// ============================================
// SCROLL REVEAL ANIMATION
// ============================================
function initScrollReveal() {
    const elements = document.querySelectorAll('.feature-card, .pricing-card, .testimonial-card, .step-item, .contact-form');
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add('visible');
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }, index * 100);
            }
        });
    }, { threshold: 0.1 });
    
    elements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
        observer.observe(el);
    });
}

// ============================================
// STEP INTERACTION (How It Works)
// ============================================
function initStepInteraction() {
    const stepItems = document.querySelectorAll('.step-item');
    const screens = document.querySelectorAll('.step-screen');
    const progressLines = document.querySelectorAll('.progress-line');
    
    stepItems.forEach(item => {
        item.addEventListener('click', function() {
            const step = this.getAttribute('data-step');
            
            // Update active step
            stepItems.forEach(s => s.classList.remove('active'));
            this.classList.add('active');
            
            // Update screen
            screens.forEach(s => s.classList.remove('active'));
            document.getElementById('screen' + step).classList.add('active');
        });
    });
    
    // Auto-cycle steps
    let currentStep = 1;
    setInterval(() => {
        currentStep = currentStep >= 3 ? 1 : currentStep + 1;
        
        stepItems.forEach(s => s.classList.remove('active'));
        screens.forEach(s => s.classList.remove('active'));
        
        document.querySelector(`.step-item[data-step="${currentStep}"]`).classList.add('active');
        document.getElementById('screen' + currentStep).classList.add('active');
    }, 4000);
}

// ============================================
// PRICING TOGGLE
// ============================================
function initPricingToggle() {
    const toggle = document.getElementById('pricingToggle');
    if (!toggle) return;
    
    toggle.addEventListener('change', function() {
        const monthlyPrices = document.querySelectorAll('.monthly-price');
        const annualPrices = document.querySelectorAll('.annual-price');
        
        if (this.checked) {
            monthlyPrices.forEach(p => p.style.display = 'none');
            annualPrices.forEach(p => p.style.display = 'inline');
        } else {
            monthlyPrices.forEach(p => p.style.display = 'inline');
            annualPrices.forEach(p => p.style.display = 'none');
        }
    });
}

// ============================================
// MODAL FUNCTIONS
// ============================================
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    
    // Reset forms when opening
    if (modalId === 'registerModal') {
        resetRegisterForm();
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.classList.remove('active');
    document.body.style.overflow = '';
}

function switchModal(closeId, openId) {
    closeModal(closeId);
    setTimeout(() => openModal(openId), 300);
}

// Close modal on overlay click
document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', function(e) {
        if (e.target === this) {
            this.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
});

// Close modal on Escape key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal-overlay.active').forEach(modal => {
            modal.classList.remove('active');
        });
        document.body.style.overflow = '';
    }
});

// ============================================
// LOGIN HANDLER
// ============================================
function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('loginEmail');
    const password = document.getElementById('loginPassword');
    let valid = true;
    
    // Reset errors
    clearErrors();
    
    // Validate email
    if (!isValidEmail(email.value)) {
        showError('loginEmailError', 'Please enter a valid email address');
        email.classList.add('error');
        valid = false;
    }
    
    // Validate password
    if (password.value.length < 6) {
        showError('loginPasswordError', 'Password must be at least 6 characters');
        password.classList.add('error');
        valid = false;
    }
    
    if (!valid) return;
    
    // Show loading
    const form = document.getElementById('loginForm');
    const btnText = form.querySelector('.btn-text');
    const btnLoader = form.querySelector('.btn-loader');
    
    btnText.style.display = 'none';
    btnLoader.style.display = 'inline';
    
    // Simulate API call
    setTimeout(() => {
        btnText.style.display = 'inline';
        btnLoader.style.display = 'none';
        
        // Check stored credentials
        const storedUsers = JSON.parse(localStorage.getItem('botsales_users') || '[]');
        const user = storedUsers.find(u => u.email === email.value && u.password === password.value);
        
        if (user) {
            // Show success
            form.style.display = 'none';
            document.getElementById('loginSuccess').style.display = 'block';
            showToast(`Welcome back, ${user.name}! 🎉`, 'success');
            
            // Reset after delay
            setTimeout(() => {
                closeModal('loginModal');
                form.style.display = 'block';
                document.getElementById('loginSuccess').style.display = 'none';
                form.reset();
            }, 3000);
        } else {
            // Demo login - accept any valid email/password
            form.style.display = 'none';
            document.getElementById('loginSuccess').style.display = 'block';
            showToast('Login successful! Welcome to BotSales AI 🎉', 'success');
            
            setTimeout(() => {
                closeModal('loginModal');
                form.style.display = 'block';
                document.getElementById('loginSuccess').style.display = 'none';
                form.reset();
            }, 3000);
        }
    }, 1500);
}

// ============================================
// REGISTER HANDLER
// ============================================
function handleRegister(event) {
    event.preventDefault();
    
    const name = document.getElementById('regName').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;
    const companyName = document.getElementById('companyName').value;
    let valid = true;
    
    // Reset errors
    clearErrors();
    
    // Validate email
    if (!isValidEmail(email)) {
        showError('regEmailError', 'Please enter a valid work email');
        document.getElementById('regEmail').classList.add('error');
        valid = false;
    }
    
    // Validate password match
    if (password !== confirmPassword) {
        showError('confirmPasswordError', 'Passwords do not match');
        document.getElementById('regConfirmPassword').classList.add('error');
        valid = false;
    }
    
    // Validate password strength
    if (password.length < 8) {
        showError('confirmPasswordError', 'Password must be at least 8 characters');
        valid = false;
    }
    
    if (!valid) return;
    
    // Show loading
    const form = document.getElementById('registerForm');
    const btnText = form.querySelector('.btn-text');
    const btnLoader = form.querySelector('.btn-loader');
    
    if (btnText && btnLoader) {
        btnText.style.display = 'none';
        btnLoader.style.display = 'inline';
    }
    
    // Simulate API call
    setTimeout(() => {
        if (btnText && btnLoader) {
            btnText.style.display = 'inline';
            btnLoader.style.display = 'none';
        }
        
        // Store user data
        const storedUsers = JSON.parse(localStorage.getItem('botsales_users') || '[]');
        storedUsers.push({
            name: name,
            email: email,
            password: password,
            company: companyName,
            industry: document.getElementById('industry').value,
            companySize: document.getElementById('companySize').value,
            phone: document.getElementById('regPhone').value,
            createdAt: new Date().toISOString()
        });
        localStorage.setItem('botsales_users', JSON.stringify(storedUsers));
        
        // Show success step
        document.getElementById('successCompany').textContent = companyName;
        document.getElementById('successEmail').textContent = email;
        
        showStep(3);
        document.getElementById('regSwitchText').style.display = 'none';
        
        showToast('Account created successfully! 🚀', 'success');
    }, 2000);
}

// ============================================
// REGISTER STEPS
// ============================================
function nextStep(step) {
    // Validate current step
    if (step === 2) {
        const companyName = document.getElementById('companyName').value;
        const industry = document.getElementById('industry').value;
        const companySize = document.getElementById('companySize').value;
        
        if (!companyName || !industry || !companySize) {
            showToast('Please fill in all fields', 'error');
            return;
        }
    }
    
    showStep(step);
}

function prevStep(step) {
    showStep(step);
}

function showStep(step) {
    // Update form steps
    document.querySelectorAll('.form-step').forEach(s => s.classList.remove('active'));
    document.getElementById('regStep' + step).classList.add('active');
    
    // Update progress
    const progressSteps = document.querySelectorAll('.register-progress .progress-step');
    const progressLines = document.querySelectorAll('.register-progress .progress-line');
    
    progressSteps.forEach((ps, index) => {
        ps.classList.remove('active', 'completed');
        if (index + 1 < step) {
            ps.classList.add('completed');
        } else if (index + 1 === step) {
            ps.classList.add('active');
        }
    });
    
    progressLines.forEach((line, index) => {
        if (index + 1 < step) {
            line.classList.add('active');
        } else {
            line.classList.remove('active');
        }
    });
}

function resetRegisterForm() {
    document.getElementById('registerForm').reset();
    showStep(1);
    document.getElementById('regSwitchText').style.display = 'block';
    clearErrors();
}

// ============================================
// PASSWORD STRENGTH INDICATOR
// ============================================
function initPasswordStrength() {
    const passwordInput = document.getElementById('regPassword');
    if (!passwordInput) return;
    
    passwordInput.addEventListener('input', function() {
        const value = this.value;
        const strength = calculateStrength(value);
        const bar = document.querySelector('#passwordStrength .strength-bar span');
        const label = document.querySelector('#passwordStrength small');
        
        if (value.length === 0) {
            bar.style.width = '0';
            label.textContent = '';
            return;
        }
        
        if (strength < 2) {
            bar.style.width = '25%';
            bar.style.background = '#ef4444';
            label.textContent = 'Weak';
            label.style.color = '#ef4444';
        } else if (strength < 3) {
            bar.style.width = '50%';
            bar.style.background = '#f59e0b';
            label.textContent = 'Fair';
            label.style.color = '#f59e0b';
        } else if (strength < 4) {
            bar.style.width = '75%';
            bar.style.background = '#0ea5e9';
            label.textContent = 'Good';
            label.style.color = '#0ea5e9';
        } else {
            bar.style.width = '100%';
            bar.style.background = '#10b981';
            label.textContent = 'Strong';
            label.style.color = '#10b981';
        }
    });
}

function calculateStrength(password) {
    let score = 0;
    if (password.length >= 8) score++;
    if (password.length >= 12) score++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[^a-zA-Z0-9]/.test(password)) score++;
    return score;
}

// ============================================
// TOGGLE PASSWORD VISIBILITY
// ============================================
function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const icon = input.nextElementSibling?.querySelector('i') || 
                 input.parentElement.querySelector('.password-toggle i');
    
    if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('fa-eye');
        icon.classList.add('fa-eye-slash');
    } else {
        input.type = 'password';
        icon.classList.remove('fa-eye-slash');
        icon.classList.add('fa-eye');
    }
}

// ============================================
// CHAT WIDGET
// ============================================
function toggleChatWidget() {
    const widget = document.getElementById('chatWidget');
    const btn = document.getElementById('chatBtn');
    const notification = btn.querySelector('.chat-notification');
    
    widget.classList.toggle('active');
    
    if (widget.classList.contains('active')) {
        notification.style.display = 'none';
    }
}

function sendChat() {
    const input = document.getElementById('chatInput');
    const body = document.getElementById('chatBody');
    const message = input.value.trim();
    
    if (!message) return;
    
    // Add user message
    const userMsg = document.createElement('div');
    userMsg.className = 'chat-msg user';
    userMsg.innerHTML = `<p>${escapeHtml(message)}</p><span class="msg-time">Just now</span>`;
    body.appendChild(userMsg);
    
    input.value = '';
    body.scrollTop = body.scrollHeight;
    
    // Bot response after delay
    setTimeout(() => {
        const botMsg = document.createElement('div');
        botMsg.className = 'chat-msg bot';
        botMsg.innerHTML = `<p>${getBotResponse(message)}</p><span class="msg-time">Just now</span>`;
        body.appendChild(botMsg);
        body.scrollTop = body.scrollHeight;
    }, 1000);
}

function getBotResponse(message) {
    const msg = message.toLowerCase();
    
    if (msg.includes('pricing') || msg.includes('price') || msg.includes('cost')) {
        return 'Our plans start at ₱2,799/month for the Starter plan. We also offer Professional at ₱8,499/month and Enterprise at ₱22,999/month. Would you like more details? 💰';
    }
    if (msg.includes('demo') || msg.includes('trial')) {
        return 'We offer a 14-day free trial with full feature access! Click the "Get Started" button to begin your trial. No credit card required! 🎉';
    }
    if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey')) {
        return 'Hello! 👋 Great to hear from you! How can I help you today? I can tell you about our features, pricing, or help you get started.';
    }
    if (msg.includes('feature') || msg.includes('what')) {
        return 'BotSales AI offers: 🤖 Smart AI Conversations, 📊 Analytics Dashboard, 🌍 Multi-language Support, 🔗 Easy Integrations, and more! What interests you most?';
    }
    if (msg.includes('support') || msg.includes('help')) {
        return 'Our support team is available 24/7! You can reach us at hello@botsalesai.com or call +1 (555) 123-4567. How else can I assist you? 🤝';
    }
    if (msg.includes('integration') || msg.includes('connect')) {
        return 'We integrate with 100+ platforms including Salesforce, HubSpot, Slack, Shopify, and more! One-click setup for most platforms. 🔌';
    }
    
    return "Thanks for your message! I'd love to help you learn more about BotSales AI. You can ask about our features, pricing, integrations, or request a demo! 🚀";
}

// ============================================
// DEMO VIDEO
// ============================================
function playDemo() {
    openModal('demoModal');
}

// ============================================
// CONTACT FORM
// ============================================
document.getElementById('contactForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const btn = this.querySelector('button[type="submit"]');
    const originalText = btn.innerHTML;
    
    btn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i> Sending...';
    btn.disabled = true;
    
    setTimeout(() => {
        btn.innerHTML = '<i class="fas fa-check me-2"></i> Sent!';
        btn.classList.remove('btn-primary');
        btn.classList.add('btn-success');
        
        showToast('Message sent successfully! We\'ll get back to you soon. 📧', 'success');
        
        setTimeout(() => {
            btn.innerHTML = originalText;
            btn.classList.remove('btn-success');
            btn.classList.add('btn-primary');
            btn.disabled = false;
            this.reset();
        }, 3000);
    }, 1500);
});

// ============================================
// UTILITY FUNCTIONS
// ============================================
function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function showError(elementId, message) {
    const el = document.getElementById(elementId);
    if (el) el.textContent = message;
}

function clearErrors() {
    document.querySelectorAll('.input-error').forEach(el => el.textContent = '');
    document.querySelectorAll('.form-control-custom.error').forEach(el => el.classList.remove('error'));
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    
    let icon = 'fa-info-circle';
    if (type === 'success') icon = 'fa-check-circle';
    if (type === 'error') icon = 'fa-exclamation-circle';
    
    toast.className = `toast-notification ${type}`;
    toast.innerHTML = `<i class="fas ${icon}"></i><span>${message}</span>`;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 3500);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
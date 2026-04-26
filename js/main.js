/**
 * ==========================================
 * LA DOUCEUR SPA — JavaScript Principal
 * ==========================================
 * Gestion des animations, formulaires, interactions UI
 * Version: 2.0 — Optimisé pour performance et UX
 */

'use strict';

// ==========================================
// CONFIGURATION GLOBALE
// ==========================================
const CONFIG = {
    aos: {
        duration: 800,
        easing: 'ease-in-out',
        once: false,
        offset: 100
    },
    scroll: {
        navbarThreshold: 50,
        scrollTopThreshold: 300,
        smoothOffset: 80
    },
    form: {
        phonePattern: /^[0-9\s]{10}$/,
        emailPattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    },
    animations: {
        counterSpeed: 2000, // ms
        rippleDuration: 600 // ms
    }
};

// ==========================================
// INITIALISATION AU CHARGEMENT
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    initAOS();
    initLoadingScreen();
    initNavbar();
    initSmoothScrolling();
    initActiveNavLink();
    initReservationForm();
    initCounters();
    initScrollToTop();
    initRippleEffect();
    initFormValidation();
    initFooterYear();
    initLazyLoad();
    initTooltips();
    consoleWelcome();
});

// ==========================================
// AOS ANIMATION LIBRARY
// ==========================================
function initAOS() {
    if (typeof AOS !== 'undefined') {
        AOS.init(CONFIG.aos);
        // Refresh AOS after images load for accurate positioning
        window.addEventListener('load', () => AOS.refresh());
    }
}

// ==========================================
// LOADING SCREEN
// ==========================================
function initLoadingScreen() {
    const loadingScreen = document.getElementById('loadingScreen');
    
    if (!loadingScreen) return;
    
    // Hide after page load with smooth transition
    window.addEventListener('load', () => {
        setTimeout(() => {
            loadingScreen.classList.add('hidden');
            // Remove from DOM after transition
            setTimeout(() => {
                loadingScreen.style.display = 'none';
            }, 800);
        }, 500);
    });
    
    // Fallback: hide after 3 seconds max
    setTimeout(() => {
        if (loadingScreen && !loadingScreen.classList.contains('hidden')) {
            loadingScreen.classList.add('hidden');
        }
    }, 3000);
}

// ==========================================
// NAVBAR SCROLL EFFECT
// ==========================================
function initNavbar() {
    const navbar = document.getElementById('mainNav');
    if (!navbar) return;
    
    const onScroll = () => {
        const scrolled = window.scrollY;
        
        // Toggle scrolled class
        if (scrolled > CONFIG.scroll.navbarThreshold) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
        
        // Update scroll-to-top visibility
        updateScrollToTopVisibility();
    };
    
    // Throttle scroll event for performance
    let ticking = false;
    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                onScroll();
                ticking = false;
            });
            ticking = true;
        }
    });
    
    // Initial check
    onScroll();
}

// ==========================================
// SMOOTH SCROLLING FOR ANCHOR LINKS
// ==========================================
function initSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            // Skip external links and empty hashes
            if (href === '#' || href.length <= 1) return;
            
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                
                // Account for fixed navbar
                const targetPosition = target.getBoundingClientRect().top + window.scrollY - CONFIG.scroll.smoothOffset;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
                
                // Close mobile menu if open
                const navbarCollapse = document.querySelector('.navbar-collapse');
                if (navbarCollapse?.classList.contains('show')) {
                    const bsCollapse = bootstrap.Collapse.getInstance(navbarCollapse);
                    bsCollapse?.hide();
                }
            }
        });
    });
}

// ==========================================
// ACTIVE NAVIGATION LINK ON SCROLL
// ==========================================
function initActiveNavLink() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    
    if (sections.length === 0 || navLinks.length === 0) return;
    
    const onScroll = () => {
        let current = '';
        
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 150;
            const sectionHeight = section.offsetHeight;
            
            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                current = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            
            const linkHref = link.getAttribute('href');
            
            // Match section ID or current page
            if (linkHref === `#${current}` || 
                (current === '' && linkHref.includes('index.html')) ||
                (window.location.pathname.includes(linkHref) && linkHref !== '#')) {
                link.classList.add('active');
            }
        });
    };
    
    // Throttle for performance
    let ticking = false;
    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                onScroll();
                ticking = false;
            });
            ticking = true;
        }
    });
}

// ==========================================
// RESERVATION FORM HANDLING
// ==========================================
function initReservationForm() {
    const form = document.getElementById('reservationForm');
    if (!form) return;
    
    // Initialize date input
    const dateInput = document.getElementById('date');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.setAttribute('min', today);
        dateInput.setAttribute('max', getMaxDate());
    }
    
    // Initialize phone input formatting
    const phoneInput = document.getElementById('phone');
    if (phoneInput) {
        phoneInput.addEventListener('input', formatPhoneNumber);
        phoneInput.addEventListener('blur', validatePhone);
    }
    
    // Initialize email validation
    const emailInput = document.getElementById('email');
    if (emailInput) {
        emailInput.addEventListener('blur', validateEmail);
    }
    
    // Form submission
    form.addEventListener('submit', handleFormSubmit);
    
    // Real-time validation on input
    form.querySelectorAll('input[required], select[required]').forEach(input => {
        input.addEventListener('blur', () => validateField(input));
        input.addEventListener('input', () => clearFieldError(input));
    });
}

// Helper: Get max booking date (6 months ahead)
function getMaxDate() {
    const maxDate = new Date();
    maxDate.setMonth(maxDate.getMonth() + 6);
    return maxDate.toISOString().split('T')[0];
}

// Helper: Format phone number as user types
function formatPhoneNumber(e) {
    let value = e.target.value.replace(/\D/g, '');
    
    // Limit to 10 digits
    if (value.length > 10) {
        value = value.substring(0, 10);
    }
    
    // Format: 06 12 34 56 78
    if (value.length >= 2) {
        value = value.replace(/(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4 $5');
    }
    
    e.target.value = value;
}

// Helper: Validate phone number
function validatePhone(e) {
    const input = e.target;
    const value = input.value.replace(/\s/g, '');
    
    if (value && !CONFIG.form.phonePattern.test(value)) {
        showFieldError(input, 'Numéro de téléphone invalide (10 chiffres requis)');
        return false;
    }
    clearFieldError(input);
    return true;
}

// Helper: Validate email
function validateEmail(e) {
    const input = e.target;
    
    if (input.value && !CONFIG.form.emailPattern.test(input.value)) {
        showFieldError(input, 'Adresse email invalide');
        return false;
    }
    clearFieldError(input);
    return true;
}

// Helper: Generic field validation
function validateField(input) {
    if (input.hasAttribute('required') && !input.value.trim()) {
        showFieldError(input, 'Ce champ est obligatoire');
        return false;
    }
    
    // Type-specific validation
    if (input.type === 'email') return validateEmail({ target: input });
    if (input.id === 'phone') return validatePhone({ target: input });
    
    clearFieldError(input);
    return true;
}

// Helper: Show field error
function showFieldError(input, message) {
    input.classList.add('is-invalid');
    
    // Remove existing error message
    const existingError = input.parentElement.querySelector('.invalid-feedback');
    if (existingError) existingError.remove();
    
    // Create error message
    const errorDiv = document.createElement('div');
    errorDiv.className = 'invalid-feedback d-block';
    errorDiv.style.fontSize = '0.8rem';
    errorDiv.style.color = 'var(--ruby-petals, #A55166)';
    errorDiv.textContent = message;
    
    input.parentElement.appendChild(errorDiv);
}

// Helper: Clear field error
function clearFieldError(input) {
    input.classList.remove('is-invalid');
    const error = input.parentElement.querySelector('.invalid-feedback');
    if (error) error.remove();
}

// Helper: Handle form submission
async function handleFormSubmit(e) {
    e.preventDefault();
    
    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnContent = submitBtn.innerHTML;
    
    // Validate all fields
    let isValid = true;
    form.querySelectorAll('input[required], select[required], textarea[required]').forEach(input => {
        if (!validateField(input)) isValid = false;
    });
    
    if (!isValid) {
        // Scroll to first error
        const firstError = form.querySelector('.is-invalid');
        if (firstError) {
            firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            firstError.focus();
        }
        return;
    }
    
    // Show loading state
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Traitement en cours...';
    
    try {
        // Gather form data
        const formData = {
            service: document.getElementById('service')?.value,
            date: document.getElementById('date')?.value,
            time: document.getElementById('time')?.value,
            firstName: document.getElementById('firstName')?.value.trim(),
            lastName: document.getElementById('lastName')?.value.trim(),
            email: document.getElementById('email')?.value.trim(),
            phone: document.getElementById('phone')?.value.trim(),
            requests: document.getElementById('requests')?.value.trim(),
            timestamp: new Date().toISOString()
        };
        
        // TODO: Replace with actual API call
        // await fetch('/api/reservations', { method: 'POST', body: JSON.stringify(formData) });
        
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Format date for display
        const formattedDate = new Date(formData.date).toLocaleDateString('fr-FR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
        
        // Show success notification
        Swal.fire({
            icon: 'success',
            title: '✨ Réservation Confirmée!',
            html: `
                <p class="mb-3">Merci <strong>${formData.firstName} ${formData.lastName}</strong> !</p>
                <div class="text-start bg-light p-3 rounded mb-3" style="background: var(--cream, #FDF0F5) !important;">
                    <p class="mb-2"><strong>🧖 Soin :</strong> ${getServiceName(formData.service)}</p>
                    <p class="mb-2"><strong>📅 Date :</strong> ${formattedDate}</p>
                    <p class="mb-0"><strong>🕐 Heure :</strong> ${formData.time}</p>
                </div>
                <p class="small text-muted mb-0">Un email de confirmation a été envoyé à<br><strong>${formData.email}</strong></p>
            `,
            confirmButtonColor: '#A55166',
            confirmButtonText: 'Parfait !',
            width: '400px'
        });
        
        // Reset form
        form.reset();
        
        // Log reservation (for debugging)
        console.log('✅ Réservation:', formData);
        
    } catch (error) {
        console.error('❌ Erreur de réservation:', error);
        
        Swal.fire({
            icon: 'error',
            title: 'Oops...',
            text: 'Une erreur est survenue. Veuillez réessayer ou nous contacter directement.',
            confirmButtonColor: '#A55166',
            confirmButtonText: 'Compris'
        });
    } finally {
        // Restore button
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnContent;
    }
}

// Helper: Get readable service name
function getServiceName(value) {
    const services = {
        'massage-relaxant': 'Massage Relaxant — 60 min',
        'massage-profond': 'Massage en Profondeur — 90 min',
        'soin-visage': 'Soin du Visage — 60 min',
        'hydrotherapie': 'Hydrothérapie — 45 min',
        'aromatherapie': 'Aromathérapie — 50 min',
        'pierres-chaudes': 'Massage aux Pierres Chaudes — 75 min',
        'pack-complet': 'Pack Complet Journée — 180 min'
    };
    return services[value] || value;
}

// ==========================================
// COUNTER ANIMATION FOR STATS
// ==========================================
function initCounters() {
    const counters = document.querySelectorAll('.counter');
    if (counters.length === 0) return;
    
    const animateCounter = (el) => {
        const target = parseInt(el.dataset.target) || 0;
        const duration = CONFIG.animations.counterSpeed;
        const startTime = performance.now();
        
        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing function for smooth animation
            const easeOutQuad = t => t * (2 - t);
            const easedProgress = easeOutQuad(progress);
            
            const currentValue = Math.floor(target * easedProgress);
            el.textContent = currentValue.toLocaleString('fr-FR');
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                el.textContent = target.toLocaleString('fr-FR');
            }
        };
        
        requestAnimationFrame(animate);
    };
    
    // Use Intersection Observer to trigger animation when visible
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.classList.contains('animated')) {
                entry.target.classList.add('animated');
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5, rootMargin: '0px 0px -50px 0px' });
    
    counters.forEach(counter => observer.observe(counter));
}

// ==========================================
// SCROLL TO TOP BUTTON
// ==========================================
let scrollTopBtn = null;

function initScrollToTop() {
    // Create button if not in HTML
    if (!document.getElementById('scrollTop')) {
        scrollTopBtn = document.createElement('button');
        scrollTopBtn.id = 'scrollTop';
        scrollTopBtn.className = 'scroll-top';
        scrollTopBtn.innerHTML = '<i class="fas fa-chevron-up"></i>';
        scrollTopBtn.setAttribute('aria-label', 'Retour en haut');
        document.body.appendChild(scrollTopBtn);
    } else {
        scrollTopBtn = document.getElementById('scrollTop');
    }
    
    if (!scrollTopBtn) return;
    
    // Click handler
    scrollTopBtn.addEventListener('click', (e) => {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    
    // Initial visibility check
    updateScrollToTopVisibility();
}

function updateScrollToTopVisibility() {
    if (!scrollTopBtn) return;
    
    if (window.scrollY > CONFIG.scroll.scrollTopThreshold) {
        scrollTopBtn.classList.add('visible');
    } else {
        scrollTopBtn.classList.remove('visible');
    }
}

// ==========================================
// RIPPLE EFFECT ON BUTTONS
// ==========================================
function initRippleEffect() {
    // Add CSS for ripple animation if not present
    if (!document.getElementById('ripple-styles')) {
        const style = document.createElement('style');
        style.id = 'ripple-styles';
        style.textContent = `
            @keyframes ripple {
                to { transform: scale(4); opacity: 0; }
            }
            .ripple {
                position: absolute;
                border-radius: 50%;
                background: rgba(255, 255, 255, 0.5);
                transform: scale(0);
                animation: ripple ${CONFIG.animations.rippleDuration}ms linear;
                pointer-events: none;
            }
        `;
        document.head.appendChild(style);
    }
    
    // Attach click handler to buttons
    document.querySelectorAll('.btn, button[type="submit"], .btn-hero-primary, .btn-hero-secondary, .btn-submit').forEach(btn => {
        btn.addEventListener('click', createRipple);
    });
}

function createRipple(e) {
    const btn = this;
    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Create ripple element
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;
    ripple.style.width = ripple.style.height = '100px';
    ripple.style.marginLeft = ripple.style.marginTop = '-50px';
    
    // Ensure button has relative positioning
    if (getComputedStyle(btn).position === 'static') {
        btn.style.position = 'relative';
        btn.style.overflow = 'hidden';
    }
    
    btn.appendChild(ripple);
    
    // Remove ripple after animation
    setTimeout(() => ripple.remove(), CONFIG.animations.rippleDuration);
}

// ==========================================
// FORM VALIDATION UTILITIES
// ==========================================
function initFormValidation() {
    // Email validation on blur
    const emailInputs = document.querySelectorAll('input[type="email"]');
    emailInputs.forEach(input => {
        input.addEventListener('blur', (e) => {
            if (e.target.value && !CONFIG.form.emailPattern.test(e.target.value)) {
                showFieldError(e.target, 'Adresse email invalide');
            } else {
                clearFieldError(e.target);
            }
        });
    });
    
    // Phone validation already handled in initReservationForm
}

// ==========================================
// DYNAMIC FOOTER YEAR
// ==========================================
function initFooterYear() {
    const yearElements = document.querySelectorAll('#year, .footer-year');
    const currentYear = new Date().getFullYear();
    
    yearElements.forEach(el => {
        el.textContent = currentYear;
    });
}

// ==========================================
// LAZY LOAD IMAGES
// ==========================================
function initLazyLoad() {
    const images = document.querySelectorAll('img[data-src]');
    if (images.length === 0) return;
    
    const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
                
                // Add fade-in effect
                img.style.transition = 'opacity 0.3s ease';
                img.style.opacity = '0';
                img.onload = () => { img.style.opacity = '1'; };
                
                imageObserver.unobserve(img);
            }
        });
    }, { rootMargin: '50px' });
    
    images.forEach(img => imageObserver.observe(img));
}

// ==========================================
// BOOTSTRAP TOOLTIPS & POPOVERS
// ==========================================
function initTooltips() {
    // Initialize tooltips
    if (typeof bootstrap !== 'undefined' && bootstrap.Tooltip) {
        document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(el => {
            new bootstrap.Tooltip(el, {
                trigger: 'hover focus',
                animation: true
            });
        });
    }
    
    // Initialize popovers
    if (typeof bootstrap !== 'undefined' && bootstrap.Popover) {
        document.querySelectorAll('[data-bs-toggle="popover"]').forEach(el => {
            new bootstrap.Popover(el, {
                trigger: 'focus',
                animation: true
            });
        });
    }
}

// ==========================================
// CONSOLE WELCOME MESSAGE
// ==========================================
function consoleWelcome() {
    const styles = {
        title: 'background: linear-gradient(135deg, #A55166, #E2B4C1); color: white; font-size: 16px; font-weight: bold; padding: 8px 12px; border-radius: 4px;',
        text: 'color: #A55166; font-size: 12px;',
        link: 'color: #D38C9D; font-size: 12px; text-decoration: none;'
    };
    
    console.log('%c🌸 La Douceur Spa', styles.title);
    console.log('%cSite de bien-être — Interface UI/UX Premium', styles.text);
    console.log('%c💡 Astuce: Ouvrez la console pour explorer les fonctionnalités', styles.text);
    console.log('%c🔗 GitHub: github.com/votre-repo', styles.link);
}

// ==========================================
// UTILITY FUNCTIONS (Globally Available)
// ==========================================

/**
 * Debounce function for performance optimization
 */
window.debounce = function(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
};

/**
 * Format currency in Euros
 */
window.formatPrice = function(amount) {
    return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'EUR'
    }).format(amount);
};

/**
 * Format date to French locale
 */
window.formatDateFR = function(dateString, options = {}) {
    const defaultOptions = {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    };
    const mergedOptions = { ...defaultOptions, ...options };
    return new Date(dateString).toLocaleDateString('fr-FR', mergedOptions);
};

/**
 * Show toast notification
 */
window.showToast = function(message, type = 'info', duration = 3000) {
    // Remove existing toasts
    document.querySelectorAll('.spa-toast').forEach(t => t.remove());
    
    const toast = document.createElement('div');
    toast.className = `spa-toast toast toast-${type}`;
    toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 24px;
        border-radius: 12px;
        background: ${type === 'success' ? '#4CAF50' : type === 'error' ? '#f44336' : '#2196F3'};
        color: white;
        font-family: 'DM Sans', sans-serif;
        font-size: 0.9rem;
        box-shadow: 0 8px 32px rgba(0,0,0,0.15);
        z-index: 9999;
        animation: slideIn 0.3s ease, fadeOut 0.3s ease ${duration - 300}ms forwards;
    `;
    toast.textContent = message;
    
    // Add animation keyframes if not present
    if (!document.getElementById('toast-animations')) {
        const style = document.createElement('style');
        style.id = 'toast-animations';
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes fadeOut {
                from { opacity: 1; }
                to { opacity: 0; }
            }
        `;
        document.head.appendChild(style);
    }
    
    document.body.appendChild(toast);
    
    // Remove after animation
    setTimeout(() => toast.remove(), duration);
};

/**
 * Smooth scroll to element
 */
window.smoothScrollTo = function(selector, offset = 80) {
    const element = document.querySelector(selector);
    if (!element) return;
    
    const elementPosition = element.getBoundingClientRect().top + window.scrollY;
    const offsetPosition = elementPosition - offset;
    
    window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
    });
};

// ==========================================
// PERFORMANCE MONITORING (Dev Only)
// ==========================================
if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    window.addEventListener('load', () => {
        const perf = performance.getEntriesByType('navigation')[0];
        if (perf) {
            console.log('⚡ Performance:', {
                'DOM Loaded': `${Math.round(perf.domContentLoadedEventEnd)}ms`,
                'Page Load': `${Math.round(perf.loadEventEnd)}ms`,
                'First Contentful Paint': `${Math.round(perf.fetchStart)}ms`
            });
        }
    });
}

// ==========================================
// ERROR HANDLING (Global)
// ==========================================
window.addEventListener('error', (e) => {
    console.error('❌ Erreur globale:', {
        message: e.message,
        source: e.filename,
        line: e.lineno,
        column: e.colno
    });
    
    // In production, you could send this to an error tracking service
    // fetch('/api/errors', { method: 'POST', body: JSON.stringify({...}) });
});

window.addEventListener('unhandledrejection', (e) => {
    console.error('❌ Promise rejetée non gérée:', e.reason);
});

// ==========================================
// VISIBILITY API (Pause animations when tab hidden)
// ==========================================
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // Pause heavy animations when tab is not visible
        document.documentElement.classList.add('paused');
    } else {
        // Resume when tab becomes visible
        document.documentElement.classList.remove('paused');
    }
});

// ==========================================
// KEYBOARD NAVIGATION (Accessibility)
// ==========================================
document.addEventListener('keydown', (e) => {
    // Skip to main content with Alt+S
    if (e.altKey && e.key === 's') {
        e.preventDefault();
        const mainContent = document.querySelector('main') || document.querySelector('.container');
        mainContent?.focus?.() || mainContent?.scrollIntoView?.();
    }
    
    // Close modals with Escape
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal.show').forEach(modal => {
            const bsModal = bootstrap.Modal.getInstance(modal);
            bsModal?.hide();
        });
    }
});

// Export for module usage if needed
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CONFIG, formatDateFR, formatPrice, showToast, smoothScrollTo };
}
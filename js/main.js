/**
 * Bayu Firhanan (Dazzle) — Main JavaScript
 * Lightweight, accessible, zero-reflow interactions.
 */

(() => {
    'use strict';

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const darkSchemeQuery = window.matchMedia('(prefers-color-scheme: dark)');

    function safeGet(storage, key) {
        try {
            return storage.getItem(key);
        } catch {
            return null;
        }
    }

    function safeSet(storage, key, value) {
        try {
            storage.setItem(key, value);
        } catch {
            // Ignore storage errors in restricted browsing modes
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        initTheme();
        initPreloader();
        initTypewriter();
        initMobileMenu();
        initScrollSpy();
        initCopyEmail();
        initScrollReveal();
        initCopyrightYear();
    });

    /* ----------------------------------------------------------------------
       1. Theme Switcher & OS Preference Sync
       ---------------------------------------------------------------------- */
    function initTheme() {
        const html = document.documentElement;
        const themeToggleBtn = document.getElementById('theme-toggle');
        const sunIcon = document.getElementById('theme-icon-sun');
        const moonIcon = document.getElementById('theme-icon-moon');
        const themeMeta = document.querySelector('meta[name="theme-color"]');

        function applyThemeUI(isDark) {
            html.classList.toggle('dark', isDark);
            if (sunIcon && moonIcon) {
                sunIcon.classList.toggle('is-hidden', !isDark);
                moonIcon.classList.toggle('is-hidden', isDark);
            }
            if (themeToggleBtn) {
                themeToggleBtn.setAttribute('aria-pressed', String(isDark));
            }
            if (themeMeta) {
                themeMeta.setAttribute('content', isDark ? '#0a0a0a' : '#fdfdfd');
            }
        }

        // Sync icons & meta with state already applied by inline <head> script
        applyThemeUI(html.classList.contains('dark'));

        if (themeToggleBtn) {
            themeToggleBtn.addEventListener('click', () => {
                const nextDark = !html.classList.contains('dark');
                safeSet(localStorage, 'theme', nextDark ? 'dark' : 'light');
                applyThemeUI(nextDark);
            });
        }

        // Follow OS theme changes live when user hasn't set an explicit preference
        const handleSystemThemeChange = (event) => {
            if (!safeGet(localStorage, 'theme')) {
                applyThemeUI(event.matches);
            }
        };

        if (typeof darkSchemeQuery.addEventListener === 'function') {
            darkSchemeQuery.addEventListener('change', handleSystemThemeChange);
        }
    }

    /* ----------------------------------------------------------------------
       2. Session-Aware Preloader
       ---------------------------------------------------------------------- */
    function initPreloader() {
        const preloader = document.getElementById('preloader');
        const preloaderBar = document.getElementById('preloader-bar');
        const skipPreloader =
            document.documentElement.classList.contains('no-preloader') ||
            reducedMotionQuery.matches ||
            !preloader ||
            !preloaderBar;

        if (skipPreloader) {
            document.body.classList.remove('is-loading');
            if (preloader) preloader.remove();
            return;
        }

        safeSet(sessionStorage, 'preloader_seen', '1');

        // Start progress bar on next paint frame for smooth GPU transition
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                preloaderBar.classList.add('is-active');
            });
        });

        // Fade out right after the 500ms bar fill completes
        setTimeout(() => {
            preloader.classList.add('is-fading');
            document.body.classList.remove('is-loading');

            const cleanup = () => preloader.remove();
            preloader.addEventListener('transitionend', cleanup, { once: true });
            setTimeout(cleanup, 600); // Safety fallback
        }, 560);
    }

    /* ----------------------------------------------------------------------
       3. Visibility-Aware Typewriter Effect
       ---------------------------------------------------------------------- */
    function initTypewriter() {
        const typewriterEl = document.getElementById('typewriter-text');
        const heroSection = document.getElementById('home');
        if (!typewriterEl) return;

        const words = [
            'Crypto & Forex Trader',
            'Solana DEX Specialist',
            'Price Action Trader',
            'Risk-First Execution'
        ];

        if (reducedMotionQuery.matches) {
            typewriterEl.textContent = words[0];
            return;
        }

        // Start from the already-rendered first phrase to prevent blank flash / CLS
        let wordIndex = 0;
        let charIndex = words[0].length;
        let isDeleting = true;
        let timerId = null;
        let isInView = true;

        function scheduleNext(delay) {
            clearTimeout(timerId);
            timerId = null;
            if (!isInView || document.hidden) return;
            timerId = setTimeout(tick, delay);
        }

        function tick() {
            const currentWord = words[wordIndex];
            let nextDelay;

            if (isDeleting) {
                charIndex = Math.max(0, charIndex - 1);
                typewriterEl.textContent = currentWord.slice(0, charIndex);
                nextDelay = 45;

                if (charIndex === 0) {
                    isDeleting = false;
                    wordIndex = (wordIndex + 1) % words.length;
                    nextDelay = 320;
                }
            } else {
                charIndex = Math.min(currentWord.length, charIndex + 1);
                typewriterEl.textContent = currentWord.slice(0, charIndex);
                nextDelay = 85;

                if (charIndex === currentWord.length) {
                    isDeleting = true;
                    nextDelay = 1900;
                }
            }

            scheduleNext(nextDelay);
        }

        function updateRunningState() {
            if (isInView && !document.hidden) {
                if (timerId === null) scheduleNext(600);
            } else {
                clearTimeout(timerId);
                timerId = null;
            }
        }

        if (heroSection && 'IntersectionObserver' in window) {
            const observer = new IntersectionObserver(
                (entries) => {
                    isInView = entries[0].isIntersecting;
                    updateRunningState();
                },
                { threshold: 0.05 }
            );
            observer.observe(heroSection);
        }

        document.addEventListener('visibilitychange', updateRunningState);

        // Hold initial headline readable before first cycle
        scheduleNext(1800);
    }

    /* ----------------------------------------------------------------------
       4. Accessible Mobile Navigation Menu
       ---------------------------------------------------------------------- */
    function initMobileMenu() {
        const menuBtn = document.getElementById('mobile-menu-btn');
        const mobileMenu = document.getElementById('mobile-menu');
        const iconOpen = document.getElementById('menu-icon-open');
        const iconClose = document.getElementById('menu-icon-close');
        const navbarCapsule = document.querySelector('.navbar-capsule');

        if (!menuBtn || !mobileMenu) return;

        let isOpen = false;

        function setMenuState(open, restoreFocus = false) {
            if (isOpen === open) return;
            isOpen = open;

            mobileMenu.classList.toggle('is-open', open);
            mobileMenu.setAttribute('aria-hidden', String(!open));
            menuBtn.setAttribute('aria-expanded', String(open));
            menuBtn.setAttribute('aria-label', open ? 'Tutup menu navigasi' : 'Buka menu navigasi');

            if (iconOpen && iconClose) {
                iconOpen.classList.toggle('is-hidden', open);
                iconClose.classList.toggle('is-hidden', !open);
            }

            if (!open && restoreFocus) {
                menuBtn.focus();
            }
        }

        menuBtn.addEventListener('click', () => {
            setMenuState(!isOpen);
        });

        // Close on menu link click
        mobileMenu.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => setMenuState(false));
        });

        // Close when clicking outside navbar
        document.addEventListener('click', (event) => {
            if (isOpen && navbarCapsule && !navbarCapsule.contains(event.target)) {
                setMenuState(false);
            }
        });

        // Close on Escape key
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && isOpen) {
                setMenuState(false, true);
            }
        });

        // Close automatically when viewport expands to desktop nav
        const desktopQuery = window.matchMedia('(min-width: 1024px)');
        if (typeof desktopQuery.addEventListener === 'function') {
            desktopQuery.addEventListener('change', (event) => {
                if (event.matches && isOpen) setMenuState(false);
            });
        }
    }

    /* ----------------------------------------------------------------------
       5. Zero-Reflow Scroll Spy (Desktop & Mobile Synced)
       ---------------------------------------------------------------------- */
    function initScrollSpy() {
        const sections = Array.from(document.querySelectorAll('section[id]'));
        const navLinks = Array.from(document.querySelectorAll('.nav-link[data-target]'));
        if (!sections.length || !navLinks.length) return;

        let activeId = sections[0].id;

        function setActiveNav(id) {
            if (!id || id === activeId) return;
            activeId = id;

            navLinks.forEach((link) => {
                const isMatch = link.getAttribute('data-target') === id;
                link.classList.toggle('is-active', isMatch);
                if (isMatch) {
                    link.setAttribute('aria-current', 'location');
                } else {
                    link.removeAttribute('aria-current');
                }
            });
        }

        if ('IntersectionObserver' in window) {
            const visibleSections = new Map();

            const spyObserver = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            visibleSections.set(entry.target.id, entry.intersectionRatio);
                        } else {
                            visibleSections.delete(entry.target.id);
                        }
                    });

                    if (visibleSections.size > 0) {
                        let bestId = activeId;
                        let bestRatio = -1;
                        visibleSections.forEach((ratio, id) => {
                            if (ratio > bestRatio) {
                                bestRatio = ratio;
                                bestId = id;
                            }
                        });
                        setActiveNav(bestId);
                    }
                },
                {
                    rootMargin: '-22% 0px -52% 0px',
                    threshold: [0, 0.25, 0.5, 0.75]
                }
            );

            sections.forEach((section) => spyObserver.observe(section));
        }

        // Edge-case sync for very top and very bottom of page (throttled via rAF)
        let scrollTicking = false;
        window.addEventListener(
            'scroll',
            () => {
                if (scrollTicking) return;
                scrollTicking = true;
                requestAnimationFrame(() => {
                    const scrollY = window.scrollY;
                    const docHeight = document.documentElement.scrollHeight;
                    if (scrollY < 80) {
                        setActiveNav(sections[0].id);
                    } else if (window.innerHeight + scrollY >= docHeight - 40) {
                        setActiveNav(sections[sections.length - 1].id);
                    }
                    scrollTicking = false;
                });
            },
            { passive: true }
        );
    }

    /* ----------------------------------------------------------------------
       6. Copy Email with Fallback & Debounced Toast Notification
       ---------------------------------------------------------------------- */
    function initCopyEmail() {
        const copyTriggers = document.querySelectorAll('[data-copy-email]');
        const toast = document.getElementById('toast-notification');
        const toastMessage = document.getElementById('toast-message');
        let toastTimer = null;

        function showToast(message) {
            if (!toast || !toastMessage) return;
            toastMessage.textContent = message;
            toast.classList.add('is-visible');

            clearTimeout(toastTimer);
            toastTimer = setTimeout(() => {
                toast.classList.remove('is-visible');
            }, 2600);
        }

        function fallbackCopy(text) {
            const textarea = document.createElement('textarea');
            textarea.value = text;
            textarea.setAttribute('readonly', '');
            textarea.style.position = 'fixed';
            textarea.style.opacity = '0';
            textarea.style.pointerEvents = 'none';
            document.body.appendChild(textarea);
            textarea.select();

            let copied = false;
            try {
                copied = document.execCommand('copy');
            } catch {
                copied = false;
            }
            textarea.remove();
            return copied;
        }

        async function copyText(text) {
            if (navigator.clipboard && window.isSecureContext) {
                try {
                    await navigator.clipboard.writeText(text);
                    return true;
                } catch {
                    return fallbackCopy(text);
                }
            }
            return fallbackCopy(text);
        }

        copyTriggers.forEach((trigger) => {
            trigger.addEventListener('click', async () => {
                const email = trigger.getAttribute('data-copy-email') || 'Bayufirhanan@gmail.com';
                const ok = await copyText(email);
                showToast(ok ? `Email ${email} berhasil disalin!` : 'Gagal menyalin email.');
            });
        });
    }

    /* ----------------------------------------------------------------------
       7. Scroll Reveal Observer
       ---------------------------------------------------------------------- */
    function initScrollReveal() {
        const revealElements = document.querySelectorAll('.reveal-init');
        if (!revealElements.length) return;

        if (reducedMotionQuery.matches || !('IntersectionObserver' in window)) {
            revealElements.forEach((el) => el.classList.add('reveal-visible'));
            return;
        }

        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('reveal-visible');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
        );

        revealElements.forEach((el) => revealObserver.observe(el));
    }

    /* ----------------------------------------------------------------------
       8. Dynamic Copyright Year
       ---------------------------------------------------------------------- */
    function initCopyrightYear() {
        const yearEl = document.getElementById('copyright-year');
        if (!yearEl) return;
        const currentYear = new Date().getFullYear();
        if (currentYear > 2026) {
            yearEl.textContent = String(currentYear);
        }
    }
})();

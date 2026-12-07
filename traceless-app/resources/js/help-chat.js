const CRISP_SCRIPT = 'https://client.crisp.chat/l.js';
const NUDGE_KEY = 'traceless-help-prompted-v1';
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * TraceLess help launcher.
 *
 * Crisp is intentionally not loaded on page paint. The visitor's click is the
 * consent signal that contacts the third-party service; until then the launcher
 * is a local-only control. This keeps the privacy-first positioning honest and
 * keeps a third-party script off the critical path.
 */
export function initHelpChat() {
    const root = document.querySelector('[data-help-chat]');
    if (!root) return;

    const button = root.querySelector('[data-help-toggle]');
    const note = root.querySelector('[data-help-note]');
    const websiteId = root.dataset.crispWebsiteId;
    if (!button || !websiteId) return;

    let crispRequested = false;
    let idleTimer = null;
    let noteTimer = null;

    const hideDefaultLauncher = () => {
        document.querySelectorAll('.crisp-client .cc-13wro').forEach((launcher) => {
            if (launcher instanceof HTMLElement) {
                launcher.style.setProperty('display', 'none', 'important');
                launcher.setAttribute('aria-hidden', 'true');
            }
        });
    };

    const setOpen = (open) => {
        button.setAttribute('aria-expanded', open ? 'true' : 'false');
        root.classList.toggle('is-chat-open', open);
    };

    const nudge = () => {
        if (crispRequested || root.classList.contains('is-nudging')) return;
        try {
            if (sessionStorage.getItem(NUDGE_KEY) === '1') return;
            sessionStorage.setItem(NUDGE_KEY, '1');
        } catch (error) {
            // Private mode can block sessionStorage; still allow one nudge.
        }

        root.classList.add('is-nudging');
        if (note) note.hidden = false;
        button.setAttribute('aria-label', 'Confused? Open TraceLess help chat');

        window.clearTimeout(noteTimer);
        noteTimer = window.setTimeout(() => {
            root.classList.remove('is-nudging');
            if (note) note.hidden = true;
        }, 6200);
    };

    const scheduleIdle = () => {
        window.clearTimeout(idleTimer);
        idleTimer = window.setTimeout(() => {
            if (!document.hidden) nudge();
        }, 15000);
    };

    const openCrisp = () => {
        crispRequested = true;
        root.classList.add('is-loading');
        setOpen(true);
        if (note) note.hidden = true;
        root.classList.remove('is-nudging');

        window.$crisp = window.$crisp || [];
        window.CRISP_WEBSITE_ID = websiteId;
        // Keep the conversation inside the TraceLess launcher, not Crisp's
        // default floating bubble.
        window.$crisp.push(['config', 'hide:launcher', [true]]);
        window.$crisp.push(['do', 'chat:open']);

        if (!window.__tracelessCrispLoaded) {
            window.__tracelessCrispLoaded = true;
            const script = document.createElement('script');
            script.src = CRISP_SCRIPT;
            script.async = true;
            script.crossOrigin = 'anonymous';
            script.onload = () => {
                root.classList.remove('is-loading');
                window.$crisp.push(['config', 'hide:launcher', [true]]);
                window.$crisp.push(['do', 'chat:open']);
                hideDefaultLauncher();
                window.setTimeout(hideDefaultLauncher, 1200);
                window.setTimeout(hideDefaultLauncher, 4000);
                const launcherObserver = new MutationObserver(hideDefaultLauncher);
                launcherObserver.observe(document.body, { childList: true, subtree: true });
                window.setTimeout(() => launcherObserver.disconnect(), 12000);
            };
            script.onerror = () => {
                root.classList.remove('is-loading');
                root.classList.add('is-unavailable');
                button.setAttribute('aria-label', 'Help chat is temporarily unavailable');
            };
            document.head.appendChild(script);
        } else {
            window.setTimeout(() => root.classList.remove('is-loading'), 1200);
        }

        window.clearTimeout(idleTimer);
        hideDefaultLauncher();
    };

    button.addEventListener('click', () => {
        window.clearTimeout(idleTimer);
        openCrisp();
    });

    // A failed quick scan or a visible error is a clear confusion signal.
    const hasVisibleError = () => [...document.querySelectorAll('[role="alert"], .text-danger, .invalid-feedback')]
        .some((element) => {
            if (!(element instanceof HTMLElement)) return false;
            if (element.offsetParent === null) return false;
            const text = (element.innerText || '').trim();
            return text.length > 4 && !/^\s*$/.test(text);
        });

    const observer = new MutationObserver(() => {
        if (hasVisibleError()) nudge();
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });

    document.addEventListener('traceless:help', nudge);
    document.addEventListener('click', (event) => {
        if (event.target instanceof Element && event.target.closest('[data-help-chat]')) return;
        // Any deliberate interaction resets the idle nudge.
        scheduleIdle();
    }, { passive: true });
    document.addEventListener('scroll', scheduleIdle, { passive: true });
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) scheduleIdle();
    });

    if (document.documentElement.classList.contains('intro-gate-pending')) {
        window.addEventListener('traceless:intro-complete', () => {
            window.setTimeout(scheduleIdle, 1800);
        }, { once: true });
    } else {
        scheduleIdle();
    }

    if (reducedMotion()) root.classList.add('is-reduced-motion');
}

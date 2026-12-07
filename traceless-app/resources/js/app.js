import './bootstrap';
import './ambient-scene';
import { initLiveClocks } from './live-clock';
import { initPageLoader } from './page-loader';
import { initAppNav } from './app-nav';
import { initHelpChat } from './help-chat';

// Alpine.js is bundled and initialised by Livewire 3. Custom Alpine components
// are registered from Blade via `Alpine.data(...)` inside `alpine:init` when needed.

// Landing-page interactions are only loaded where they are used.
if (document.querySelector('[data-landing]')) {
    import('./landing-fx').then(({ initLandingEffects }) => {
        initLandingEffects();
    });
}
// Scan console (3D Earth, server-timed countdown) only where it is used.
if (document.querySelector('[data-scan-fx]')) {
    import('./scan-fx').then(({ initScanFx }) => {
        initScanFx();
    });
}

// Server-timed countdowns on dashboards and lists.
if (document.querySelector('[data-live-deadline]')) {
    initLiveClocks();
}
// One licensed spider visits the scan console (the landing page runs two).
if (document.querySelector('[data-scan-fx]') && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    import('./vendor/web-crawler-spider').then(() => {
        const factory = window.createTraceLessCrawler;
        if (typeof factory === 'function') {
            factory('__tlScanCrawler');
            window.__tlScanCrawler?.start({ autoRead: false, size: 'S', density: 'calm' });
        }
    });
}

// First-launch landing intro. The gate is only rendered on the landing page;
// the loader script below waits for its completion event before dismissing.
if (document.querySelector('[data-intro-gate]')) {
    import('./intro-gate').then(({ initIntroGate }) => {
        initIntroGate();
    });
}

// Global branded page loader (shown on first paint and between pages).
initPageLoader();

// Same-origin SPA navigation and immediate action feedback.
initAppNav();

  // Crisp is loaded only after an explicit chat click.
  if (document.querySelector('[data-help-chat]')) {
      initHelpChat();
  }

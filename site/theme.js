/**
 * site/theme.js — MuSoci Electric Dark Runtime Controller for Foundation v2.2
 *
 * Mounts MuSoci's ultra-fast streaming homepage onto Foundation's router (`router_after_route`)
 * with IntersectionObserver lazy video playback and zero modifications to Foundation core.
 */
import { themePresets } from '../core/theme.js';
import { store } from '../core/store.js';
import { addAction } from '../core/hooks.js';
import { renderMusociHomeHTML } from './home-template.js';

const THEME_NAME = 'MuSoci Electric Dark';
let activeVideoObserver = null;
let visibilityCleanup = null;

export const musociThemePreset = {
  name: THEME_NAME,
  colors: {
    primary: '#2082C5',
    primaryHover: '#2B95DE',
    surface: '#0C0F16',
    surfaceAlt: '#131824',
    background: '#000000',
    textPrimary: '#FFFFFF',
    textSecondary: '#C8D0DC',
    border: '#242B3A',
    accent: '#A12B91',
    danger: '#FF453A'
  },
  typography: {
    fontFamily: "'Open Sans', system-ui, -apple-system, sans-serif",
    fontSizeBase: '16px',
    headingWeight: '700',
    primaryFont: 'Poppins',
    bodyFont: 'Open Sans',
    accentFont: "'Montserrat', system-ui, sans-serif"
  },
  layout: {
    borderRadius: '12px',
    containerMaxWidth: '1320px',
    boxShadow: '0 20px 50px rgba(0, 0, 0, 0.65)'
  }
};

function isMusociThemeActive() {
  try {
    const stateTheme = store.state?.themeConfig || store.state?.activeTheme;
    if (stateTheme?.name) return stateTheme.name === THEME_NAME;
    const raw = localStorage.getItem('foundation_theme_config');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.name) return parsed.name === THEME_NAME;
    }
  } catch {}
  return document.documentElement.getAttribute('data-foundation-theme') === 'musoci';
}

function syncThemeAttribute() {
  if (isMusociThemeActive()) {
    document.documentElement.setAttribute('data-foundation-theme', 'musoci');
  } else {
    document.documentElement.removeAttribute('data-foundation-theme');
  }
}

function teardownLazyVideos() {
  if (activeVideoObserver) {
    activeVideoObserver.disconnect();
    activeVideoObserver = null;
  }
  if (visibilityCleanup) {
    visibilityCleanup();
    visibilityCleanup = null;
  }
}

function bindLazyVideos(root) {
  teardownLazyVideos();
  const reducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  if (reducedMotion) return;

  const videos = Array.from(root.querySelectorAll('video.ms-lazy-video[data-video-src]'));
  if (videos.length === 0) return;

  const visibleSet = new Set();

  const syncAll = () => {
    for (const vid of videos) {
      const shouldPlay = visibleSet.has(vid) && !document.hidden;
      if (shouldPlay) {
        if (!vid.src && vid.dataset.videoSrc) {
          vid.src = vid.dataset.videoSrc;
        }
        vid.play?.().catch(() => {});
      } else if (!vid.paused) {
        vid.pause();
      }
    }
  };

  if (typeof IntersectionObserver !== 'undefined') {
    activeVideoObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visibleSet.add(entry.target);
          else visibleSet.delete(entry.target);
        }
        syncAll();
      },
      { rootMargin: '120px 0px', threshold: 0.05 }
    );
    videos.forEach((v) => activeVideoObserver.observe(v));
  }

  const onVis = () => syncAll();
  document.addEventListener('visibilitychange', onVis);
  visibilityCleanup = () => document.removeEventListener('visibilitychange', onVis);
}

export function initMusociTheme() {
  if (themePresets && !themePresets.some((p) => p?.name === THEME_NAME)) {
    themePresets.unshift(musociThemePreset);
  }
  syncThemeAttribute();

  addAction(
    'router_after_route',
    (cleanPath) => {
      syncThemeAttribute();
      if (!isMusociThemeActive()) return;

      const isHome = cleanPath === '/home' || cleanPath === '/';
      document.documentElement.classList.toggle('ms-route-home', isHome);

      if (isHome) {
        const app = document.getElementById('app');
        if (app) {
          app.innerHTML = renderMusociHomeHTML();
          bindLazyVideos(app);
        }
      } else {
        teardownLazyVideos();
      }
    },
    5
  );

  window.__MUSOCI_THEME__ = {
    name: THEME_NAME,
    version: '2.0.0',
    isActive: isMusociThemeActive
  };
}

initMusociTheme();

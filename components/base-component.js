import { escapeHtml, sanitizeUrl } from '../src/utils.js';

export class BaseComponent extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.props = {};
    this._cleanups = new Set();
  }

  connectedCallback() {
    this.render();
  }

  disconnectedCallback() {
    this.runCleanups();
  }

  /**
   * Registers a cleanup/unsubscribe callback automatically invoked on disconnect.
   * @param {() => void} cleanupFn
   * @returns {() => void}
   */
  trackCleanup(cleanupFn) {
    if (typeof cleanupFn === 'function') {
      this._cleanups.add(cleanupFn);
    }
    return cleanupFn;
  }

  runCleanups() {
    for (const cleanup of this._cleanups) {
      try {
        cleanup();
      } catch (error) {
        console.error('BaseComponent cleanup error:', error);
      }
    }
    this._cleanups.clear();
  }

  /**
   * Dispatches a shadow-crossing route navigation event to <musoci-app>.
   * @param {string} routeName
   * @param {Record<string, unknown>} [params={}]
   */
  navigate(routeName, params = {}) {
    if (!routeName) return;
    this.dispatchEvent(
      new CustomEvent('navigate', {
        detail: { routeName, params },
        bubbles: true,
        composed: true,
      })
    );
  }

  escapeHtml(value) {
    return escapeHtml(value);
  }

  sanitizeUrl(url, fallback = '#') {
    return sanitizeUrl(url, fallback);
  }

  render() {
    // Override in child components
  }
}

import __Protect__, { toPlain } from './src/protect.esm.js';
import { ROUTE_TITLES, VALID_ROUTES, validateRouteNavigation } from './src/contracts.js';
import { appStore } from './src/store.js';
import { escapeHtml } from './src/utils.js';

export const Router = __Protect__(
  true,
  class Router {
    constructor(routes, rootElement, options = {}) {
      if (!rootElement) {
        throw new Error('Router: rootElement is not provided or is null.');
      }

      this.activeRouteName = null;
      this.__routes = { ...routes };
      this.__resolvedCache = new Map();
      this.__rootElement = rootElement;
      this.__currentComponent = null;
      this.__store = options.store ?? appStore;
      this.__syncHash = options.syncHash ?? true;
      this.__navigationSeq = 0;

      this.__Interface__ = {
        navigateTo: {
          __boundary: true,
          __params: ['string', 'object?'],
          __return: 'boolean',
        },
        getActiveRoute: {
          __return: 'string|null',
        },
      };
    }

    getActiveRoute() {
      return this.activeRouteName;
    }

    getCurrentComponent() {
      return this.__currentComponent;
    }

    resolveHashRoute(hashValue = '') {
      const candidate = String(hashValue).replace(/^#\/?/, '').trim();
      return VALID_ROUTES.includes(candidate) ? candidate : 'home';
    }

    navigateTo(routeName, params = {}) {
      const normalizedParams = params && typeof params === 'object' ? params : {};
      const validation = validateRouteNavigation({
        routeName,
        params: normalizedParams,
      });

      if (!validation.ok) {
        this.__renderFallback(`Page not found: ${routeName}`);
        return false;
      }

      if (this.activeRouteName === routeName && this.__currentComponent) {
        this.__store.set('menuOpen', false);
        return true;
      }

      const routeEntry = this.__resolvedCache.get(routeName) ?? this.__routes[routeName];
      if (!routeEntry) {
        this.__renderFallback(`Page not found: ${routeName}`);
        return false;
      }

      // Lazy route loader: { lazy: () => Promise<ComponentClass> }
      if (typeof routeEntry === 'object' && typeof routeEntry.lazy === 'function') {
        const seq = ++this.__navigationSeq;
        this.__store.set('menuOpen', false);
        Promise.resolve(routeEntry.lazy())
          .then((ViewComponent) => this._completeLazyNavigation(seq, routeName, ViewComponent, normalizedParams))
          .catch((error) => this._failLazyNavigation(seq, routeName, error));
        return true;
      }

      this.__navigationSeq++;
      return this.__mountView(routeName, routeEntry, normalizedParams);
    }

    _completeLazyNavigation(seq, routeName, ViewComponent, normalizedParams) {
      if (seq !== this.__navigationSeq) return false;
      this.__resolvedCache.set(routeName, ViewComponent);
      return this.__mountView(routeName, ViewComponent, normalizedParams);
    }

    _failLazyNavigation(seq, routeName, error) {
      if (seq !== this.__navigationSeq) return false;
      console.error(`Router: failed to lazy-load route "${routeName}":`, error);
      this.__renderFallback(`Error loading page: ${routeName}`);
      return false;
    }

    __mountView(routeName, ViewComponent, normalizedParams) {
      try {
        this.__rootElement.innerHTML = '';
        const viewInstance = new ViewComponent(normalizedParams);
        this.__rootElement.appendChild(viewInstance);
        this.__currentComponent = viewInstance;
        this.activeRouteName = routeName;

        this.__store.batch((s) => {
          s.set('activeRoute', routeName);
          s.set('menuOpen', false);
        });

        if (typeof document !== 'undefined') {
          document.title = ROUTE_TITLES[routeName] ?? 'MuSoci';
        }

        if (
          this.__syncHash &&
          typeof window !== 'undefined' &&
          window.location &&
          window.location.hash !== `#${routeName}`
        ) {
          window.history?.replaceState?.(null, '', `#${routeName}`);
        }

        if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
          window.scrollTo({ top: 0, behavior: 'auto' });
        }

        return true;
      } catch (error) {
        console.error(`Router: failed to mount route "${routeName}":`, error);
        this.__renderFallback(`Error loading page: ${routeName}`);
        return false;
      }
    }

    __renderFallback(message) {
      this.__rootElement.innerHTML = `<section class="page" role="alert" style="color:#fff;text-align:center;padding:4rem 1.5rem;"><h1>Navigation Error</h1><p>${escapeHtml(message)}</p></section>`;
      this.__currentComponent = null;
      this.activeRouteName = null;
    }

    toSnapshot() {
      return toPlain(this);
    }
  },
  { mode: 'fast' }
);

import { BaseComponent } from './components/base-component.js';
import { Header } from './components/header.js';
import { Footer } from './components/footer.js';
import { Router } from './router.js';
import { HomePage } from './pages/home-page.js';
import { SubscriptionsPage } from './pages/subscriptions-page.js';
import { SubmitContentPage } from './pages/submit-content-page.js';
import { appState, appStore } from './src/store.js';
import { defineCustomElement } from './src/utils.js';

export class MusociApp extends BaseComponent {
  constructor() {
    super();

    defineCustomElement('musoci-header', Header);
    defineCustomElement('musoci-footer', Footer);
    defineCustomElement('home-page', HomePage);
    defineCustomElement('subscriptions-page', SubscriptionsPage);
    defineCustomElement('submit-content-page', SubmitContentPage);

    this.routes = {
      home: HomePage,
      subscriptions: SubscriptionsPage,
      'submit-content': SubmitContentPage,
    };
    this.router = null;
  }

  connectedCallback() {
    super.connectedCallback();

    const routerOutlet = this.shadowRoot.querySelector('#router-outlet');
    if (routerOutlet) {
      this.router = new Router(this.routes, routerOutlet, { store: appStore });
      const initialRoute = this.router.resolveHashRoute(window.location.hash);
      this.router.navigateTo(initialRoute);
    } else {
      console.error('MusociApp: #router-outlet not found in shadow DOM.');
    }

    const onNavigate = (event) => {
      const detail = event.detail ?? {};
      if (this.router && detail.routeName) {
        this.router.navigateTo(detail.routeName, detail.params ?? {});
      }
    };
    this.shadowRoot.addEventListener('navigate', onNavigate);
    this.trackCleanup(() => this.shadowRoot.removeEventListener('navigate', onNavigate));

    const onHashChange = () => {
      if (!this.router) return;
      const nextRoute = this.router.resolveHashRoute(window.location.hash);
      this.router.navigateTo(nextRoute);
    };
    window.addEventListener('hashchange', onHashChange);
    this.trackCleanup(() => window.removeEventListener('hashchange', onHashChange));

    const onKeyDown = (event) => {
      if (event.key === 'Escape' && appStore.get('menuOpen')) {
        appState.setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    this.trackCleanup(() => window.removeEventListener('keydown', onKeyDown));

    const skipLink = this.shadowRoot.querySelector('.skip-link');
    if (skipLink && routerOutlet) {
      const onSkip = (event) => {
        event.preventDefault();
        routerOutlet.focus();
      };
      skipLink.addEventListener('click', onSkip);
      this.trackCleanup(() => skipLink.removeEventListener('click', onSkip));
    }
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: flex;
          flex-direction: column;
          min-height: 100vh;
        }
        .skip-link {
          position: fixed;
          top: -100%;
          left: 1rem;
          z-index: 2000;
          padding: 0.75rem 1.25rem;
          border-radius: 0.375rem;
          background: var(--deep-blue, #2082c5);
          color: #ffffff;
          font-family: "Montserrat", sans-serif;
          font-weight: 700;
          text-decoration: none;
        }
        .skip-link:focus-visible {
          top: 1rem;
          outline: 3px solid #ffffff;
          outline-offset: 2px;
        }
        #router-outlet {
          flex-grow: 1;
          outline: none;
        }
        #router-outlet:focus-visible {
          outline: 2px solid var(--deep-blue, #2082c5);
          outline-offset: -2px;
        }
      </style>
      <a class="skip-link" href="#router-outlet">Skip to main content</a>
      <musoci-header></musoci-header>
      <main id="router-outlet" tabindex="-1" aria-live="polite"></main>
      <musoci-footer></musoci-footer>
    `;
  }
}

defineCustomElement('musoci-app', MusociApp);

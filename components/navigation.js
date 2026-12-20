import { BaseComponent } from './base-component.js';
import { appState, appStore } from '../src/store.js';

export class Navigation extends BaseComponent {
  constructor() {
    super();
  }

  connectedCallback() {
    super.connectedCallback();

    this.trackCleanup(
      appStore.subscribe('activeRoute', (routeName) => {
        this.updateActiveLinks(routeName);
      })
    );

    this.trackCleanup(
      appStore.subscribe('menuOpen', (isOpen) => {
        this.syncMenuState(isOpen);
      })
    );

    this.updateActiveLinks(appStore.get('activeRoute'));
    this.syncMenuState(appStore.get('menuOpen'));
  }

  updateActiveLinks(activeRoute) {
    const links = this.shadowRoot.querySelectorAll('a[data-navigate-to]');
    links.forEach((link) => {
      const isCurrent = link.dataset.navigateTo === activeRoute;
      if (isCurrent) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  syncMenuState(isOpen) {
    const details = this.shadowRoot.querySelector('details');
    const summary = this.shadowRoot.querySelector('summary');
    if (!details) return;
    if (details.open !== Boolean(isOpen)) {
      details.open = Boolean(isOpen);
    }
    if (summary) {
      summary.setAttribute('aria-expanded', String(Boolean(isOpen)));
    }
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          position: sticky;
          top: 0;
          z-index: 1000;
        }
        .navbar {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          width: 100%;
          background: rgba(0, 0, 0, 0.92);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
        }
        .header-cta {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          width: 100%;
        }
        details {
          width: 100%;
        }
        details summary {
          font-size: 2rem;
          cursor: pointer;
          text-align: center;
          list-style: none;
          padding: 0.45rem 1rem;
          color: #ffffff;
          user-select: none;
        }
        details summary::before {
          content: "☰";
          font-size: 2rem;
          transition: transform 0.3s ease;
          display: inline-block;
        }
        details[open] summary::before {
          transform: rotate(90deg);
        }
        details summary::-webkit-details-marker {
          display: none;
        }
        details summary:focus-visible,
        a:focus-visible {
          outline: 3px solid #ffffff;
          outline-offset: 3px;
          border-radius: 4px;
        }
        .header-menu {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 1rem;
          background-color: var(--deep-blue, #2082c5);
          padding: 1rem 1.25rem;
          animation: slideDown 0.3s ease-out;
        }
        .header-menu span {
          display: flex;
          align-items: center;
          justify-content: center;
        }
        a {
          color: #ffffff;
          text-decoration: none;
          font-weight: 600;
          padding: 0.35rem 0.75rem;
          border-radius: 6px;
          transition: background-color 0.2s ease, opacity 0.2s ease;
        }
        a:hover {
          background-color: rgba(0, 0, 0, 0.25);
        }
        a[aria-current="page"] {
          background-color: rgba(0, 0, 0, 0.4);
          text-decoration: underline;
          text-underline-offset: 4px;
        }
        hr {
          display: block;
          width: 100%;
          height: 1px;
          border: 0;
          border-top: 1px solid rgba(255, 255, 255, 0.25);
          margin: 0;
          padding: 0;
        }
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @media only screen and (min-width: 600px) {
          .navbar {
            flex-direction: row;
            gap: 1rem;
          }
          .header-cta {
            align-items: end;
            justify-content: end;
          }
          .header-cta > details[open] {
            text-align: center;
            width: 100%;
          }
          .header-cta > details[open] > .header-menu {
            flex-direction: row;
            gap: 1rem;
            text-align: center;
            justify-content: space-evenly;
            width: 100%;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          details summary::before,
          .header-menu,
          a {
            animation: none;
            transition: none;
          }
        }
      </style>
      <header class="navbar">
        <nav class="header-cta" aria-label="Primary navigation">
          <details>
            <summary aria-label="Toggle navigation menu" aria-expanded="false"></summary>
            <div class="header-menu" role="list">
              <span role="listitem">
                <a href="#home" data-navigate-to="home">Home</a>
              </span>
              <span role="listitem">
                <a href="https://musocitvnetwork.tvspublishingservice.com/sign-up.html?channelId=6ee8f081-d92c-4680-b12c-96d9884e6b06" target="_blank" rel="noopener noreferrer">
                  Sign-Up
                </a>
              </span>
              <span role="listitem">
                <a href="#subscriptions" data-navigate-to="subscriptions">Get Your Subscription</a>
              </span>
              <span role="listitem">
                <a href="#submit-content" data-navigate-to="submit-content">Submit Content</a>
              </span>
            </div>
          </details>
        </nav>
      </header>
      <hr />
    `;

    const details = this.shadowRoot.querySelector('details');
    const summary = this.shadowRoot.querySelector('summary');

    if (details) {
      details.addEventListener('toggle', () => {
        appState.setMenuOpen(details.open);
        if (summary) {
          summary.setAttribute('aria-expanded', String(details.open));
        }
      });

      details.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && details.open) {
          event.stopPropagation();
          appState.setMenuOpen(false);
          summary?.focus();
        }
      });
    }

    this.shadowRoot.querySelectorAll('a[data-navigate-to]').forEach((link) => {
      link.addEventListener('click', (event) => {
        event.preventDefault();
        const routeName = link.dataset.navigateTo;
        if (routeName) {
          appState.setMenuOpen(false);
          this.navigate(routeName);
        }
      });
    });
  }
}

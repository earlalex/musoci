import { BaseComponent } from './base-component.js';
import { prefersReducedMotion } from '../src/utils.js';

export class MainHero extends BaseComponent {
  constructor() {
    super();
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
        }
        .hero {
          height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          overflow: hidden;
        }
        .hero video {
          min-width: 100%;
          min-height: 100%;
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translateX(-50%) translateY(-50%);
        }
        .hero-content {
          display: flex;
          width: 100%;
          height: 100%;
          flex-direction: column;
          align-items: center;
          text-align: center;
          justify-content: center;
          z-index: 1;
          background-color: rgba(0, 0, 0, 0.7);
          padding: 0 1.25rem;
        }
        .brand-logo {
          display: flex;
          align-items: center;
          justify-content: center;
          text-decoration: none;
          height: 300px;
          color: #ffffff;
        }
        .logo-image {
          height: 100%;
          width: 300px;
          object-fit: contain;
        }
        h1 {
          font-family: "Poppins", sans-serif;
          font-size: 3.5rem;
          margin-bottom: 1rem;
          margin-top: 0;
          color: #ffffff;
        }
        .slogan {
          font-family: "Montserrat", sans-serif;
          font-size: 1.5rem;
          margin-bottom: 2rem;
          color: #ffffff;
        }
        .gradient-overlay {
          position: absolute;
          width: 2000%;
          height: 2000%;
          background: var(--gradient, linear-gradient(135deg, #2082c5 0%, #a12b91 100%));
          opacity: 0.2;
          pointer-events: none;
        }
        .cta-button {
          display: inline-block;
          padding: 1rem 2rem;
          font-family: "Montserrat", sans-serif;
          font-weight: 700;
          background: var(--gradient, linear-gradient(135deg, #2082c5 0%, #a12b91 100%));
          border: none;
          border-radius: 25px;
          color: #ffffff;
          text-decoration: none;
          cursor: pointer;
          transition: transform 0.3s ease;
        }
        .cta-button:hover {
          transform: scale(1.05);
        }
        .cta-button:focus-visible,
        .brand-logo:focus-visible {
          outline: 3px solid #ffffff;
          outline-offset: 4px;
        }
        .pulse {
          animation: pulse 2s infinite;
        }
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.05); }
          100% { transform: scale(1); }
        }
        @media (max-width: 768px) {
          h1 {
            font-size: 2.5rem;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .pulse {
            animation: none;
          }
          .cta-button {
            transition: none;
          }
        }
      </style>
      <section class="hero" id="home">
        <video autoplay preload="metadata" loop muted playsinline src="./media/vid/hero-vid.mp4" aria-hidden="true"></video>
        <div class="hero-content">
          <div>
            <a class="brand-logo" href="#home" data-navigate-to="home" aria-label="MuSoci Home">
              <img class="logo-image" src="./media/img/logos/musoci-logo.png" alt="MuSoci Logo" />
            </a>
          </div>
          <h1>Where Creators and Audiences Connect</h1>
          <p class="slogan">Dive into the vibrant world of entertainment, all on your device</p>
          <a
            href="https://apps.apple.com/us/app/indie-talent-network/id6740873420"
            target="_blank"
            rel="noopener noreferrer"
            class="cta-button pulse"
          >
            Download &amp; Stream
          </a>
        </div>
        <div class="gradient-overlay" aria-hidden="true"></div>
      </section>
    `;
  }

  connectedCallback() {
    super.connectedCallback();

    const brandLink = this.shadowRoot.querySelector('a[data-navigate-to="home"]');
    if (brandLink) {
      const onLogoClick = (event) => {
        event.preventDefault();
        this.navigate('home');
      };
      brandLink.addEventListener('click', onLogoClick);
      this.trackCleanup(() => brandLink.removeEventListener('click', onLogoClick));
    }

    if (!prefersReducedMotion()) {
      const onScroll = () => {
        const overlay = this.shadowRoot.querySelector('.gradient-overlay');
        if (overlay) {
          const scrolled = window.scrollY || window.pageYOffset || 0;
          overlay.style.transform = `rotate(${scrolled * 0.2}deg) scale(${1 + scrolled * 0.0005})`;
        }
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      this.trackCleanup(() => window.removeEventListener('scroll', onScroll));
    }
  }
}

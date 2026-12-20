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
          contain: layout paint style;
        }
        .hero {
          height: 100vh;
          min-height: 540px;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          overflow: hidden;
          background: #05070c url('./media/posters/hero-vid.webp') center / cover no-repeat;
        }
        .hero video {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          pointer-events: none;
        }
        .hero-content {
          display: flex;
          width: 100%;
          height: 100%;
          flex-direction: column;
          align-items: center;
          text-align: center;
          justify-content: center;
          position: relative;
          z-index: 2;
          background-color: rgba(0, 0, 0, 0.68);
          padding: 0 1.25rem;
          box-sizing: border-box;
        }
        .brand-logo {
          display: flex;
          align-items: center;
          justify-content: center;
          text-decoration: none;
          height: 260px;
          color: #ffffff;
        }
        .logo-image {
          height: 100%;
          width: 260px;
          object-fit: contain;
        }
        h1 {
          font-family: "Poppins", sans-serif;
          font-size: clamp(2.1rem, 5vw, 3.5rem);
          margin-bottom: 1rem;
          margin-top: 0;
          color: #ffffff;
        }
        .slogan {
          font-family: "Montserrat", sans-serif;
          font-size: clamp(1.05rem, 2.2vw, 1.5rem);
          margin-bottom: 2rem;
          color: #ffffff;
          max-width: 720px;
        }
        /* Viewport-bounded GPU layer (replaces previous 2000% x 2000% layer bomb) */
        .gradient-overlay {
          position: absolute;
          inset: -12%;
          z-index: 1;
          background: var(--gradient, linear-gradient(135deg, #2082c5 0%, #a12b91 100%));
          opacity: 0.2;
          pointer-events: none;
          will-change: transform;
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
          transition: transform 0.25s ease;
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
          animation: pulse 2.4s ease-in-out infinite;
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.04); }
        }
        @media (prefers-reduced-motion: reduce) {
          .pulse {
            animation: none;
          }
          .cta-button {
            transition: none;
          }
          .gradient-overlay {
            will-change: auto;
          }
        }
      </style>
      <section class="hero" id="home">
        <video
          poster="./media/posters/hero-vid.webp"
          preload="metadata"
          loop
          muted
          playsinline
          aria-hidden="true"
        ></video>
        <div class="gradient-overlay" aria-hidden="true"></div>
        <div class="hero-content">
          <div>
            <a class="brand-logo" href="#home" data-navigate-to="home" aria-label="MuSoci Home">
              <img
                class="logo-image"
                src="./media/img/logos/musoci-logo.png"
                alt="MuSoci Logo"
                width="260"
                height="260"
                decoding="async"
                fetchpriority="high"
              />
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

    const reducedMotion = prefersReducedMotion();
    const heroEl = this.shadowRoot.querySelector('.hero');
    const videoEl = this.shadowRoot.querySelector('video');
    const overlay = this.shadowRoot.querySelector('.gradient-overlay');

    let isVisible = true;
    let videoLoaded = false;

    const syncVideoPlayback = () => {
      if (!videoEl || reducedMotion) return;
      const shouldPlay = isVisible && !document.hidden;
      if (shouldPlay) {
        if (!videoLoaded) {
          videoEl.src = './media/vid/hero-vid.mp4';
          videoLoaded = true;
        }
        videoEl.play?.().catch(() => {});
      } else if (!videoEl.paused) {
        videoEl.pause();
      }
    };

    if (heroEl && typeof IntersectionObserver !== 'undefined') {
      const observer = new IntersectionObserver(
        (entries) => {
          isVisible = Boolean(entries[0]?.isIntersecting);
          syncVideoPlayback();
        },
        { threshold: 0.05 }
      );
      observer.observe(heroEl);
      this.trackCleanup(() => observer.disconnect());
    }

    const onVisibilityChange = () => syncVideoPlayback();
    document.addEventListener('visibilitychange', onVisibilityChange);
    this.trackCleanup(() => document.removeEventListener('visibilitychange', onVisibilityChange));

    // Defer video stream start until after first paint so poster renders immediately
    const startVideoTimer = setTimeout(syncVideoPlayback, 0);
    this.trackCleanup(() => clearTimeout(startVideoTimer));

    if (!reducedMotion && overlay) {
      let rafId = null;
      const updateParallax = () => {
        rafId = null;
        if (!isVisible) return;
        const scrolled = Math.min(window.scrollY || 0, 1200);
        const angle = (scrolled * 0.04).toFixed(2);
        const scale = (1 + scrolled * 0.00012).toFixed(4);
        overlay.style.transform = `translate3d(0, 0, 0) rotate(${angle}deg) scale(${scale})`;
      };
      const onScroll = () => {
        if (!isVisible || rafId !== null) return;
        rafId = window.requestAnimationFrame(updateParallax);
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      this.trackCleanup(() => {
        window.removeEventListener('scroll', onScroll);
        if (rafId !== null) window.cancelAnimationFrame(rafId);
      });
    }
  }
}

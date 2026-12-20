import { BaseComponent } from './base-component.js';
import { prefersReducedMotion } from '../src/utils.js';

const VALID_VIDEO_POSITIONS = new Set(['top-100']);

export class ShowcaseCard extends BaseComponent {
  static get observedAttributes() {
    return ['title', 'description', 'video-src', 'poster-src', 'category', 'video-position'];
  }

  constructor() {
    super();
    this._title = '';
    this._description = '';
    this._videoSrc = '';
    this._posterSrc = '';
    this._category = '';
    this._videoPosition = '';
    this._videoAttached = false;
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue !== newValue) {
      this[`_${name.replace(/-([a-z])/g, (g) => g[1].toUpperCase())}`] = newValue ?? '';
      if (this.isConnected) {
        this._videoAttached = false;
        this.render();
        this.setupLazyPlayback();
      }
    }
  }

  connectedCallback() {
    super.connectedCallback();
    this.setupLazyPlayback();
  }

  setupLazyPlayback() {
    this.runCleanups();
    if (prefersReducedMotion()) return;

    const video = this.shadowRoot.querySelector('video');
    const safeVideoSrc = this.sanitizeUrl(this._videoSrc, '');
    if (!video || !safeVideoSrc) return;

    let inViewport = false;

    const syncPlayback = () => {
      const shouldPlay = inViewport && !document.hidden;
      if (shouldPlay) {
        if (!this._videoAttached) {
          video.src = safeVideoSrc;
          this._videoAttached = true;
        }
        video.play?.().catch(() => {});
      } else if (!video.paused) {
        video.pause();
      }
    };

    if (typeof IntersectionObserver !== 'undefined') {
      const observer = new IntersectionObserver(
        (entries) => {
          inViewport = Boolean(entries[0]?.isIntersecting);
          syncPlayback();
        },
        { rootMargin: '120px 0px', threshold: 0.05 }
      );
      observer.observe(this);
      this.trackCleanup(() => observer.disconnect());
    }

    const onVisibility = () => syncPlayback();
    document.addEventListener('visibilitychange', onVisibility);
    this.trackCleanup(() => {
      document.removeEventListener('visibilitychange', onVisibility);
      if (!video.paused) video.pause();
    });
  }

  render() {
    const safePosition = VALID_VIDEO_POSITIONS.has(this._videoPosition)
      ? `video-pos-${this._videoPosition}`
      : '';
    const safeCategory = this.escapeHtml(this._category);
    const safePosterSrc = this.sanitizeUrl(this._posterSrc, '');
    const safeTitle = this.escapeHtml(this._title);
    const safeDescription = this.escapeHtml(this._description);

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          contain: layout paint style;
        }
        .content-card {
          background: rgba(255, 255, 255, 0.1);
          padding: 1rem;
          min-width: 275px;
          min-height: 350px;
          margin: 1rem;
          border-radius: 12px;
          transition: transform 0.25s ease, background-color 0.25s ease;
        }
        .content-card:hover {
          transform: translateY(-6px);
          background: rgba(255, 255, 255, 0.15);
        }
        .thumbnail {
          background: #0d1117;
          width: 100%;
          height: 200px;
          border-radius: 8px;
          margin-bottom: 1.5rem;
          position: relative;
          overflow: hidden;
        }
        .thumbnail video {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        .video-pos-top-100 .thumbnail video {
          object-position: center bottom;
        }
        h3 {
          font-size: 1.5rem;
          margin: 0 0 1rem;
          color: #ffffff;
        }
        p {
          margin: 0;
          color: rgba(255, 255, 255, 0.85);
          line-height: 1.6;
        }
        @media (prefers-reduced-motion: reduce) {
          .content-card {
            transition: none;
          }
        }
      </style>
      <article class="content-card ${safePosition}" data-category="${safeCategory}">
        <div class="thumbnail">
          <video
            ${safePosterSrc ? `poster="${safePosterSrc}"` : ''}
            preload="none"
            loop
            muted
            playsinline
            aria-hidden="true"
          ></video>
        </div>
        <h3>${safeTitle}</h3>
        <p>${safeDescription}</p>
      </article>
    `;
  }
}

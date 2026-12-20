import { BaseComponent } from './base-component.js';

const VALID_VIDEO_POSITIONS = new Set(['top-100']);

export class ShowcaseCard extends BaseComponent {
  static get observedAttributes() {
    return ['title', 'description', 'video-src', 'category', 'video-position'];
  }

  constructor() {
    super();
    this._title = '';
    this._description = '';
    this._videoSrc = '';
    this._category = '';
    this._videoPosition = '';
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue !== newValue) {
      this[`_${name.replace(/-([a-z])/g, (g) => g[1].toUpperCase())}`] = newValue ?? '';
      if (this.isConnected) {
        this.render();
      }
    }
  }

  render() {
    const safePosition = VALID_VIDEO_POSITIONS.has(this._videoPosition)
      ? `video-pos-${this._videoPosition}`
      : '';
    const safeCategory = this.escapeHtml(this._category);
    const safeVideoSrc = this.sanitizeUrl(this._videoSrc, '');
    const safeTitle = this.escapeHtml(this._title);
    const safeDescription = this.escapeHtml(this._description);

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
        }
        .content-card {
          background: rgba(255, 255, 255, 0.1);
          padding: 1rem;
          min-width: 275px;
          min-height: 350px;
          margin: 1rem;
          border-radius: 12px;
          transition: transform 0.3s ease, background-color 0.3s ease;
        }
        .content-card:hover {
          transform: translateY(-10px);
          background: rgba(255, 255, 255, 0.15);
        }
        .thumbnail {
          background-position: center;
          background-size: cover;
          width: 100%;
          height: 200px;
          border-radius: 8px;
          margin-bottom: 1.5rem;
          position: relative;
          overflow: hidden;
        }
        .thumbnail video {
          min-width: 100%;
          min-height: 100%;
          width: 100%;
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translateX(-50%) translateY(-50%);
        }
        .video-pos-top-100 .thumbnail video {
          top: 100%;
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
          <video autoplay loop muted playsinline preload="metadata" src="${safeVideoSrc}" aria-hidden="true"></video>
        </div>
        <h3>${safeTitle}</h3>
        <p>${safeDescription}</p>
      </article>
    `;
  }
}

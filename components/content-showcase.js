import { BaseComponent } from './base-component.js';
import { ShowcaseCard } from './showcase-card.js';
import { defineCustomElement, prefersReducedMotion } from '../src/utils.js';

defineCustomElement('musoci-showcase-card', ShowcaseCard);

export const SHOWCASE_ITEMS = Object.freeze([
  {
    title: 'Artist Showcases',
    description: 'Discover emerging artists and chart-toppers',
    videoSrc: './media/vid/artistshowcases.mp4',
    posterSrc: './media/posters/artistshowcases.webp',
    category: 'music',
  },
  {
    title: 'Audiobooks',
    description: 'Listen to your favorite stories',
    videoSrc: './media/vid/audiobooks.mp4',
    posterSrc: './media/posters/audiobooks.webp',
    category: 'audio',
  },
  {
    title: 'Do It Yourself',
    description: 'Learn how to create, build and make cool and helpful things.',
    videoSrc: './media/vid/do-it-yourself.mp4',
    posterSrc: './media/posters/do-it-yourself.webp',
    category: 'instructional',
  },
  {
    title: 'Live Streaming',
    description: "Stay tuned to see what's going on now!",
    videoSrc: './media/vid/livestreaming.mp4',
    posterSrc: './media/posters/livestreaming.webp',
    category: 'live',
  },
  {
    title: 'Movies',
    description: 'Immerse yourself in an in-depth story.',
    videoSrc: './media/vid/movies.mp4',
    posterSrc: './media/posters/movies.webp',
    category: 'movie',
  },
  {
    title: 'Podcast',
    description: 'Engage with interesting conversation.',
    videoSrc: './media/vid/podcasts.mp4',
    posterSrc: './media/posters/podcasts.webp',
    category: 'audio',
  },
  {
    title: 'Original Series',
    description: 'Catch new and unseen content on this network first!',
    videoSrc: './media/vid/originalseries.mp4',
    posterSrc: './media/posters/originalseries.webp',
    category: 'audio',
  },
  {
    title: 'New Music',
    description: 'Stream curated independent playlists and new releases.',
    videoSrc: './media/vid/musicplaylists.mp4',
    posterSrc: './media/posters/musicplaylists.webp',
    category: 'audio',
    videoPosition: 'top-100',
  },
  {
    title: 'Pay Per View',
    description: 'Watch exclusive content on demand and live.',
    videoSrc: './media/vid/payperview.mp4',
    posterSrc: './media/posters/payperview.webp',
    category: 'view',
  },
]);

export class ContentShowcase extends BaseComponent {
  constructor() {
    super();
    this.showcaseData = SHOWCASE_ITEMS;
    this._mobileTimerId = null;
  }

  render() {
    this.runCleanups();

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          width: 100%;
          border-bottom: 1px solid #fff;
          border-top: 1px solid #fff;
          content-visibility: auto;
          contain-intrinsic-size: 480px;
        }
        .carousel-container {
          overflow: hidden;
          padding: 0 1rem 2rem;
          width: 100%;
          box-sizing: border-box;
        }
        .carousel-container > h2 {
          font-size: clamp(2rem, 6vw, 2.5rem);
          margin-bottom: 2rem;
          color: #ffffff;
          text-align: center;
        }
        .content-carousel {
          display: grid;
          gap: 1.5rem;
          width: 100%;
        }
        @media (min-width: 984px) {
          .carousel-container {
            padding: 2rem;
          }
          .content-carousel {
            grid-template-columns: repeat(3, minmax(0, 1fr));
            max-width: 1360px;
            margin: 0 auto;
          }
        }
        @media (max-width: 983px) {
          .carousel-container {
            padding: 1rem 0 2rem;
            max-width: 100vw;
          }
          .content-carousel {
            grid-auto-flow: column;
            grid-auto-columns: 88vw;
            gap: 0.75rem;
            overflow-x: auto;
            scroll-snap-type: x mandatory;
            padding: 0 6vw;
            box-sizing: border-box;
            scrollbar-width: thin;
          }
          musoci-showcase-card {
            scroll-snap-align: center;
          }
        }
      </style>
      <section class="content-showcase" aria-labelledby="showcase-heading">
        <div class="carousel-container">
          <h2 id="showcase-heading">Explore Trending Content</h2>
          <div class="content-carousel">
            ${this.showcaseData
              .map((item) => {
                const videoPositionAttr = item.videoPosition
                  ? `video-position="${this.escapeHtml(item.videoPosition)}"`
                  : '';
                return `<musoci-showcase-card
                  title="${this.escapeHtml(item.title)}"
                  description="${this.escapeHtml(item.description)}"
                  video-src="${this.escapeHtml(item.videoSrc)}"
                  poster-src="${this.escapeHtml(item.posterSrc)}"
                  category="${this.escapeHtml(item.category)}"
                  ${videoPositionAttr}>
                </musoci-showcase-card>`;
              })
              .join('')}
          </div>
        </div>
      </section>
    `;
  }
}

defineCustomElement('musoci-showcase', ContentShowcase);

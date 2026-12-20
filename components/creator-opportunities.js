import { BaseComponent } from './base-component.js';
import { defineCustomElement } from '../src/utils.js';

export class CreatorOpportunities extends BaseComponent {
  constructor() {
    super();
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          width: 100%;
          border-bottom: 1px solid #fff;
          border-top: 1px solid #fff;
          content-visibility: auto;
          contain-intrinsic-size: 520px;
        }
        .creative-section {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 4rem 2rem 6rem;
          max-width: 1400px;
          margin: 0 auto;
          box-sizing: border-box;
        }
        h2 {
          font-size: clamp(2rem, 4vw, 2.5rem);
          margin-bottom: 3rem;
          text-align: center;
          color: #ffffff;
        }
        .opportunity-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 2rem;
          width: 100%;
        }
        @media (min-width: 768px) {
          .opportunity-grid {
            grid-template-columns: repeat(3, 1fr);
          }
        }
        .feature-card {
          padding: 2rem;
          border-radius: 15px;
          background: rgba(255, 255, 255, 0.08);
          border: 1px solid rgba(255, 255, 255, 0.14);
          transition: transform 0.25s ease, background-color 0.25s ease;
          display: flex;
          flex-direction: column;
          height: 100%;
          box-sizing: border-box;
        }
        .feature-card:hover {
          transform: translateY(-6px);
          background: rgba(255, 255, 255, 0.14);
        }
        .opportunity-img {
          width: 100%;
          height: 200px;
          object-fit: cover;
          border-radius: 8px;
          margin-bottom: 1.5rem;
          display: block;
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
          .feature-card {
            transition: none;
          }
        }
      </style>
      <section class="creative-section" aria-labelledby="creator-opportunities-heading">
        <h2 id="creator-opportunities-heading">Creator Opportunities</h2>
        <div class="opportunity-grid">
          <article class="feature-card">
            <img class="opportunity-img" src="./media/img/contentdistro.webp" alt="Content Distribution" loading="lazy" decoding="async" width="400" height="200" />
            <h3>Content Distribution</h3>
            <p>Reach global audiences with our syndication network.</p>
          </article>
          <article class="feature-card">
            <img class="opportunity-img" src="./media/img/fanengagement.webp" alt="Fan Engagement" loading="lazy" decoding="async" width="400" height="200" />
            <h3>Fan Engagement</h3>
            <p>Built-in tools for community building and analytics.</p>
          </article>
          <article class="feature-card">
            <img class="opportunity-img" src="./media/img/monetization.webp" alt="Monetization and Copyright" loading="lazy" decoding="async" width="400" height="200" />
            <h3>Monetization &amp; Copyright</h3>
            <p>Monetize and secure the rights to your content.</p>
          </article>
        </div>
      </section>
    `;
  }
}

defineCustomElement('musoci-opportunities', CreatorOpportunities);

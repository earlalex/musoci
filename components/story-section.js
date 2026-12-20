import { BaseComponent } from './base-component.js';
import { defineCustomElement } from '../src/utils.js';

export class StorySection extends BaseComponent {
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
        }
        .story-section {
          padding: 8rem 5%;
          position: relative;
          background: rgba(255, 255, 255, 0.05);
          background-image: url('./media/img/story-section.webp');
          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;
          background-attachment: scroll;
          min-height: 100vh;
          content-visibility: auto;
          contain-intrinsic-size: 760px;
        }
        .content-grid {
          display: grid;
          gap: 3rem;
          max-width: 1200px;
          margin: 0 auto;
        }
        .text-block {
          background: rgba(0, 0, 0, 0.84);
          padding: 2.5rem;
          border-radius: 20px;
          border: 1px solid rgba(255, 255, 255, 0.12);
        }
        h2 {
          font-family: "Poppins", sans-serif;
          color: #ffffff;
          margin-top: 0;
        }
        p {
          font-family: "Open Sans", sans-serif;
          color: #ffffff;
          line-height: 1.6;
        }
        @media (max-width: 768px) {
          .story-section {
            background-attachment: scroll;
          }
          .content-grid {
            grid-template-columns: 1fr;
          }
        }
      </style>
      <section class="story-section" id="about">
        <div class="content-grid">
          <div class="text-block">
            <h2>Our Story</h2>
            <p>We harness innovative technology to provide a platform where independent artists can present their work, connect with audiences, and maintain full ownership of their creations. By curating a dynamic array of content that features music, art, film, podcasts, and more, we aim to foster a community that honors the spirit of independence and inspires the next wave of creators to shine without limits.</p>
          </div>
          <div class="text-block mission">
            <h2>Our Mission</h2>
            <p>At MuSoci, we are pioneering the next generation of entertainment dedicated to celebrating independent artists through our vibrant television streaming platform. Our mission is to spotlight creativity, amplify diverse voices, and empower independent creators to showcase their unique artistry on a global stage.</p>
          </div>
        </div>
      </section>
    `;
  }

  connectedCallback() {
    super.connectedCallback();
    const blocks = this.shadowRoot.querySelectorAll('.text-block');
    if (blocks.length > 0 && typeof IntersectionObserver !== 'undefined') {
      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('visible');
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1 }
      );
      blocks.forEach((el) => observer.observe(el));
      this.trackCleanup(() => observer.disconnect());
    }
  }
}

defineCustomElement('musoci-story', StorySection);

import { BaseComponent } from './base-component.js';
import { defineCustomElement } from '../src/utils.js';

export class PartnerSection extends BaseComponent {
  constructor() {
    super();
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          padding: 3rem 1.5rem;
        }
        .partner-section {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
        }
        .partner-header p {
          font-size: 0.9rem;
          color: rgba(255, 255, 255, 0.78);
        }
        .partner-logos {
          display: grid;
          gap: 2rem;
          justify-items: center;
          align-items: center;
          margin-top: 1.5rem;
        }
        .logo-default {
          display: block;
          background-image: url('./media/img/logos/old_logo.png');
          background-size: 100%;
          background-repeat: no-repeat;
          background-position: center;
          width: 150px;
          height: 150px;
          border-radius: 8px;
          transition: transform 0.25s ease;
        }
        .logo-default:hover {
          transform: scale(1.04);
        }
        .logo-default:focus-visible {
          outline: 3px solid var(--deep-blue, #2082c5);
          outline-offset: 4px;
        }
        .logo-a4ce {
          background-image: url('./media/img/logos/ace_logo_horizontal_white-blue.svg');
          width: 250px;
        }
        .logo-wau {
          background-color: #ffffff;
          background-image: url('./media/img/logos/logo-wau.webp');
        }
        .logo-earlalex {
          background-image: url('./media/img/logos/earl-alex-logo.png');
        }
        @media (min-width: 768px) {
          .partner-logos {
            grid-auto-flow: column;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .logo-default {
            transition: none;
          }
        }
      </style>
      <section class="partner-section" aria-labelledby="partners-heading">
        <div class="partner-header">
          <h2 id="partners-heading">Partners &amp; Contributors</h2>
          <p>Click on their logo to find out more about them.</p>
        </div>
        <div class="partner-logos">
          <a
            class="logo-default logo-a4ce"
            href="https://a4cegroup.com/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Visit A4CE Group"
          ></a>
          <a
            class="logo-default logo-wau"
            href="https://a4cegroup.com/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Visit WAU Partner"
          ></a>
          <a
            class="logo-default logo-earlalex"
            href="https://earlalex.com/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Visit Earl Alex"
          ></a>
        </div>
      </section>
    `;
  }
}

defineCustomElement('musoci-partners', PartnerSection);

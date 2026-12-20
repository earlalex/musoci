import { BaseComponent } from './base-component.js';

export class Footer extends BaseComponent {
  constructor() {
    super();
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          border-top: 1px solid rgba(255, 255, 255, 0.15);
        }
        footer {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 0.75rem;
          padding: 2.5rem 1.5rem;
          color: #ffffff;
        }
        .payment-methods {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }
        .payment-methods img {
          display: block;
          width: 150px;
          max-width: 100%;
          height: auto;
        }
        a {
          color: #60b8f0;
          text-decoration: underline;
          text-underline-offset: 3px;
        }
        a:hover {
          color: #ffffff;
        }
        a:focus-visible {
          outline: 3px solid #ffffff;
          outline-offset: 3px;
          border-radius: 3px;
        }
        .cta-tel {
          font-weight: 700;
        }
        .legal-links {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 0.75rem;
        }
      </style>
      <footer role="contentinfo">
        <p>
          Contact Us By Phone:
          <a class="cta-tel" href="tel:8776466738">877-646-6738</a>
        </p>
        <div class="payment-methods">
          <img
            alt="Accepted payment methods: Visa, Mastercard, and AMEX"
            src="./media/img/logos/card-logos.png"
            loading="lazy"
          />
          <p>We accept Visa, Mastercard &amp; AMEX</p>
        </div>
        <nav class="legal-links" aria-label="Legal policies">
          <a href="./pages/privacy.html">Privacy Policy</a>
          <span aria-hidden="true">|</span>
          <a href="./pages/terms.html">Terms of Service</a>
          <span aria-hidden="true">|</span>
          <a href="./pages/refund.html">Refund Policy</a>
        </nav>
        <p>© 2025 Copyright. All rights reserved. | Musoci</p>
      </footer>
    `;
  }
}

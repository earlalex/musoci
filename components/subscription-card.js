import { BaseComponent } from './base-component.js';
import { selectMembershipTier } from '../src/contracts.js';
import { appState, appStore } from '../src/store.js';
import { defineCustomElement } from '../src/utils.js';

const ATTRIBUTE_TO_PROP = Object.freeze({
  imagesrc: 'imageSrc',
  imagealt: 'imageAlt',
  price: 'price',
  title: 'title',
  text: 'text',
  note: 'note',
  'tier-id': 'tierId',
  category: 'category',
});

class SubscriptionCard extends BaseComponent {
  static get observedAttributes() {
    return Object.keys(ATTRIBUTE_TO_PROP);
  }

  constructor() {
    super();
  }

  connectedCallback() {
    super.connectedCallback();
    this.trackCleanup(
      appStore.subscribe('selectedTier', (tierId) => {
        this.syncSelectionState(tierId);
      })
    );
    this.syncSelectionState(appStore.get('selectedTier'));
  }

  attributeChangedCallback(name, oldValue, newValue) {
    const propKey = ATTRIBUTE_TO_PROP[name];
    if (propKey && this.props[propKey] !== newValue) {
      this.props[propKey] = newValue;
      if (this.isConnected && this.shadowRoot.firstChild) {
        this.render();
        this.syncSelectionState(appStore.get('selectedTier'));
      }
    }
  }

  formatPriceHtml(rawPrice) {
    const stripped = String(rawPrice ?? 'N/A').replace(/<\/?span>/gi, '').trim();
    if (stripped.startsWith('$')) {
      return `<span>$</span>${this.escapeHtml(stripped.slice(1))}`;
    }
    return this.escapeHtml(stripped);
  }

  syncSelectionState(activeTierId) {
    const card = this.shadowRoot.querySelector('.card');
    const button = this.shadowRoot.querySelector('.select-tier-btn');
    const isSelected = Boolean(this.props.tierId) && activeTierId === this.props.tierId;

    if (card) {
      card.classList.toggle('card--selected', isSelected);
    }
    if (button) {
      button.setAttribute('aria-pressed', String(isSelected));
      button.textContent = isSelected ? 'Selected Plan' : 'Select Plan';
    }
  }

  handleSelectTier() {
    if (!this.props.tierId) return;
    const result = selectMembershipTier({
      tierId: this.props.tierId,
      title: this.props.title || 'Subscription Plan',
      price: String(this.props.price || 'N/A').replace(/<\/?span>/gi, '').trim(),
      category: this.props.category || 'viewer',
    });

    if (result.ok) {
      appState.selectTier(result.tier.tierId, result.tier.title);
      this.dispatchEvent(
        new CustomEvent('tier-selected', {
          detail: result.tier,
          bubbles: true,
          composed: true,
        })
      );
    }
  }

  render() {
    const {
      imageSrc = './media/img/free-pass.webp',
      imageAlt = 'Subscription image',
      price = 'N/A',
      title = 'Subscription Plan',
      text = 'Details not available.',
      note = '',
      tierId = '',
    } = this.props;

    const safeImageSrc = this.sanitizeUrl(imageSrc, './media/img/free-pass.webp');
    const safeImageAlt = this.escapeHtml(imageAlt);
    const safeTitle = this.escapeHtml(title);
    const safeText = this.escapeHtml(text);
    const safeNote = this.escapeHtml(note);
    const safePriceHtml = this.formatPriceHtml(price);

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: flex;
          padding: 1rem;
          align-items: stretch;
          width: 100%;
          --card-deep-blue: var(--deep-blue, #2082c5);
          --card-magenta-purple: var(--magenta-purple, #a12b91);
          --card-black: var(--black, #000000);
          --card-gradient: linear-gradient(135deg, var(--card-deep-blue) 0%, var(--card-magenta-purple) 100%);
        }
        .card {
          background-color: #ffffff;
          border-radius: 0.5rem;
          border: 2px solid transparent;
          box-shadow: 0 20px 40px -14px rgba(0, 0, 0, 0.35);
          display: flex;
          flex-direction: column;
          overflow: hidden;
          color: #111827;
          width: 100%;
          transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
        }
        .card:hover {
          transform: translateY(-4px);
        }
        .card--selected {
          border-color: var(--card-deep-blue);
          box-shadow: 0 0 0 3px rgba(32, 130, 197, 0.45), 0 20px 40px -14px rgba(0, 0, 0, 0.4);
        }
        .card_image {
          position: relative;
          height: 220px;
          background-color: #0f172a;
        }
        .card_image img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          object-position: center;
          display: block;
        }
        .card_price {
          position: absolute;
          bottom: 8px;
          right: 8px;
          display: inline-flex;
          justify-content: center;
          align-items: center;
          min-width: 100px;
          padding: 0 0.75rem;
          height: 44px;
          border-radius: 0.25rem;
          background-color: var(--card-deep-blue);
          font-size: 18px;
          font-weight: 700;
          color: #ffffff;
        }
        .card_price span {
          font-size: 12px;
          margin-top: -2px;
        }
        .note {
          position: absolute;
          bottom: 8px;
          left: 8px;
          padding: 4px 8px;
          border-radius: 0.25rem;
          background-color: var(--card-magenta-purple);
          font-size: 12px;
          font-weight: 700;
          color: #ffffff;
        }
        .card_content {
          position: relative;
          padding: 20px 20px 24px;
          display: flex;
          flex-direction: column;
          flex-grow: 1;
          justify-content: space-between;
          gap: 1rem;
        }
        .card_title {
          position: relative;
          margin: 0 0 18px;
          padding-bottom: 10px;
          text-align: center;
          font-size: 20px;
          font-weight: 700;
          font-family: "Poppins", sans-serif;
          color: #000000;
        }
        .card_title::after {
          position: absolute;
          display: block;
          width: 50px;
          height: 2px;
          bottom: 0;
          left: 50%;
          transform: translateX(-50%);
          background: var(--card-gradient);
          content: "";
        }
        .card_text p {
          margin: 0;
          font-size: 14px;
          line-height: 1.6;
          color: #1f2937;
        }
        .select-tier-btn {
          width: 100%;
          padding: 0.7rem 1rem;
          border: none;
          border-radius: 999px;
          background: var(--card-gradient);
          color: #ffffff;
          font-family: "Montserrat", sans-serif;
          font-weight: 700;
          font-size: 0.9rem;
          cursor: pointer;
          transition: opacity 0.2s ease, transform 0.2s ease;
        }
        .select-tier-btn:hover {
          opacity: 0.92;
        }
        .select-tier-btn:focus-visible {
          outline: 3px solid var(--card-deep-blue);
          outline-offset: 2px;
        }
        .card--selected .select-tier-btn {
          background: #0f172a;
        }
        @media (prefers-reduced-motion: reduce) {
          .card,
          .select-tier-btn {
            transition: none;
          }
        }
      </style>
      <article class="card">
        <div class="card_image">
          <img src="${safeImageSrc}" alt="${safeImageAlt}" loading="lazy" decoding="async" />
          ${safeNote ? `<span class="note">${safeNote}</span>` : ''}
          <span class="card_price">${safePriceHtml}</span>
        </div>
        <div class="card_content">
          <div>
            <h3 class="card_title">${safeTitle}</h3>
            <div class="card_text">
              <p>${safeText}</p>
            </div>
          </div>
          ${
            tierId
              ? `<button type="button" class="select-tier-btn" aria-pressed="false">Select Plan</button>`
              : ''
          }
        </div>
      </article>
    `;

    const button = this.shadowRoot.querySelector('.select-tier-btn');
    if (button) {
      button.addEventListener('click', () => this.handleSelectTier());
    }
  }
}

defineCustomElement('subscription-card', SubscriptionCard);
export { SubscriptionCard };

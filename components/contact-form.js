import { BaseComponent } from './base-component.js';
import {
  ContactSubmissionService,
  submitContactForm,
  validateContactSubmission,
} from '../src/contracts.js';
import { appState } from '../src/store.js';
import { defineCustomElement } from '../src/utils.js';

const contactService = new ContactSubmissionService();

export class ContactForm extends BaseComponent {
  constructor() {
    super();
  }

  connectedCallback() {
    super.connectedCallback();
    const form = this.shadowRoot.querySelector('.contact-form');
    if (!form) return;

    const onSubmit = (event) => {
      event.preventDefault();
      this.handleSubmit(form);
    };

    form.addEventListener('submit', onSubmit);
    this.trackCleanup(() => form.removeEventListener('submit', onSubmit));
  }

  handleSubmit(form) {
    const formData = new FormData(form);
    const payload = {
      name: String(formData.get('name') ?? ''),
      email: String(formData.get('email') ?? ''),
      subject: String(formData.get('subject') ?? ''),
      message: String(formData.get('message') ?? ''),
    };

    appState.setContactStatus('submitting');
    this.clearFieldErrors(form);

    const validation = validateContactSubmission(payload);
    const statusBox = this.shadowRoot.querySelector('[data-form-status]');

    if (!validation.ok) {
      appState.setContactStatus('error');
      this.showFieldErrors(form, validation.issues);
      if (statusBox) {
        statusBox.className = 'form-status form-status--error';
        statusBox.setAttribute('role', 'alert');
        statusBox.textContent =
          'Please review the highlighted fields and provide valid contact details.';
      }
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      firstInvalid?.focus();
      return;
    }

    const result = submitContactForm(validation.data);
    if (!result.ok) {
      appState.setContactStatus('error');
      if (statusBox) {
        statusBox.className = 'form-status form-status--error';
        statusBox.setAttribute('role', 'alert');
        statusBox.textContent = result.error;
      }
      return;
    }

    contactService.record(result.submission);
    appState.setContactStatus('success');
    form.reset();

    if (statusBox) {
      statusBox.className = 'form-status form-status--success';
      statusBox.setAttribute('role', 'status');
      statusBox.innerHTML = `Thank you, <strong>${this.escapeHtml(result.submission.name)}</strong>! We've received your message and will respond shortly.`;
    }
  }

  clearFieldErrors(form) {
    form.querySelectorAll('[aria-invalid="true"]').forEach((field) => {
      field.removeAttribute('aria-invalid');
    });
    form.querySelectorAll('.field-error').forEach((node) => {
      node.textContent = '';
    });
  }

  showFieldErrors(form, issues) {
    const seen = new Set();
    for (const issue of issues) {
      const fieldName = String(issue.path || '').split('.')[0];
      if (!fieldName || seen.has(fieldName)) continue;
      seen.add(fieldName);

      const input = form.querySelector(`[name="${fieldName}"]`);
      const errorEl = form.querySelector(`[data-error-for="${fieldName}"]`);
      if (input) {
        input.setAttribute('aria-invalid', 'true');
      }
      if (errorEl) {
        errorEl.textContent = issue.expected || 'Invalid value.';
      }
    }
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          padding: 3rem 1.5rem;
          background-color: var(--black, #000000);
          color: #ffffff;
          font-family: "Open Sans", sans-serif;
        }
        .contact-section {
          max-width: 800px;
          margin: 0 auto;
          text-align: center;
        }
        h2 {
          font-family: "Poppins", sans-serif;
          color: #ffffff;
          margin-bottom: 0.75rem;
        }
        .contact-lead {
          color: rgba(255, 255, 255, 0.85);
          margin-bottom: 2rem;
        }
        .contact-form {
          display: grid;
          grid-template-columns: 1fr;
          gap: 1.25rem;
          background-color: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.14);
          padding: 2rem;
          border-radius: 12px;
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.35);
        }
        .form-group {
          display: flex;
          flex-direction: column;
          text-align: left;
          gap: 0.4rem;
        }
        .form-group label {
          font-weight: 600;
          color: #f3f4f6;
        }
        .form-group input,
        .form-group textarea {
          padding: 0.75rem 0.9rem;
          background: rgba(255, 255, 255, 0.08);
          border: 1.5px solid rgba(255, 255, 255, 0.28);
          border-radius: 6px;
          font-size: 1rem;
          color: #ffffff;
          font-family: "Open Sans", sans-serif;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }
        .form-group input:focus-visible,
        .form-group textarea:focus-visible {
          outline: none;
          border-color: var(--deep-blue, #2082c5);
          box-shadow: 0 0 0 3px rgba(32, 130, 197, 0.45);
        }
        .form-group input[aria-invalid="true"],
        .form-group textarea[aria-invalid="true"] {
          border-color: #f87171;
        }
        .form-group textarea {
          resize: vertical;
          min-height: 120px;
        }
        .field-error {
          min-height: 1.15rem;
          font-size: 0.85rem;
          color: #fca5a5;
        }
        .form-status {
          min-height: 1.25rem;
          padding: 0.75rem 1rem;
          border-radius: 8px;
          font-size: 0.95rem;
          text-align: left;
        }
        .form-status:empty {
          display: none;
        }
        .form-status--success {
          background: rgba(16, 185, 129, 0.18);
          border: 1px solid #34d399;
          color: #ecfdf5;
        }
        .form-status--error {
          background: rgba(239, 68, 68, 0.18);
          border: 1px solid #f87171;
          color: #fef2f2;
        }
        .submit-button {
          padding: 0.85rem 1.75rem;
          background: var(--gradient, linear-gradient(135deg, #2082c5 0%, #a12b91 100%));
          color: #ffffff;
          border: none;
          border-radius: 25px;
          cursor: pointer;
          font-size: 1rem;
          font-weight: 700;
          font-family: "Montserrat", sans-serif;
          transition: transform 0.25s ease, box-shadow 0.25s ease;
        }
        .submit-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(32, 130, 197, 0.35);
        }
        .submit-button:focus-visible {
          outline: 3px solid #ffffff;
          outline-offset: 3px;
        }
        .social-links {
          margin-top: 2.25rem;
          padding-top: 1.5rem;
          border-top: 1px solid rgba(255, 255, 255, 0.2);
        }
        .social-links p {
          margin-bottom: 1rem;
          font-size: 1.05rem;
          color: rgba(255, 255, 255, 0.9);
        }
        .social-icon-list {
          list-style: none;
          padding: 0;
          margin: 0;
          display: flex;
          justify-content: center;
          gap: 1.5rem;
        }
        .social-icon-list a {
          display: inline-flex;
          border-radius: 8px;
          padding: 0.25rem;
        }
        .social-icon-list a:focus-visible {
          outline: 3px solid var(--deep-blue, #2082c5);
          outline-offset: 3px;
        }
        @media (min-width: 600px) {
          .contact-form {
            grid-template-columns: 1fr 1fr;
            gap: 1.5rem;
          }
          .form-group.full-width {
            grid-column: 1 / -1;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .submit-button,
          .form-group input,
          .form-group textarea {
            transition: none;
          }
        }
      </style>
      <section class="contact-section" id="contact" aria-labelledby="contact-heading">
        <h2 id="contact-heading">Get In Touch</h2>
        <p class="contact-lead">Have questions or want to collaborate? Reach out to us!</p>
        <form class="contact-form" method="post" novalidate>
          <div class="form-group">
            <label for="name">Full Name</label>
            <input type="text" id="name" name="name" autocomplete="name" aria-describedby="name-error" required />
            <span class="field-error" id="name-error" data-error-for="name"></span>
          </div>
          <div class="form-group">
            <label for="email">Email Address</label>
            <input type="email" id="email" name="email" autocomplete="email" aria-describedby="email-error" required />
            <span class="field-error" id="email-error" data-error-for="email"></span>
          </div>
          <div class="form-group full-width">
            <label for="subject">Subject</label>
            <input type="text" id="subject" name="subject" aria-describedby="subject-error" required />
            <span class="field-error" id="subject-error" data-error-for="subject"></span>
          </div>
          <div class="form-group full-width">
            <label for="message">Message</label>
            <textarea id="message" name="message" rows="5" aria-describedby="message-error" required></textarea>
            <span class="field-error" id="message-error" data-error-for="message"></span>
          </div>
          <div class="form-group full-width">
            <div class="form-status" data-form-status aria-live="polite"></div>
          </div>
          <div class="form-group full-width">
            <button type="submit" class="submit-button">Send Message</button>
          </div>
        </form>
        <div class="social-links">
          <p>Connect with us on social media:</p>
          <ul class="social-icon-list">
            <li>
              <a href="https://www.youtube.com/@MuSociTV" target="_blank" rel="noopener noreferrer" aria-label="YouTube">
                <img width="75" src="./media/img/logos/youtube.png" alt="YouTube" loading="lazy" />
              </a>
            </li>
            <li>
              <a href="https://www.tiktok.com/@musocitv" target="_blank" rel="noopener noreferrer" aria-label="TikTok">
                <img width="75" src="./media/img/logos/tiktok.png" alt="TikTok" loading="lazy" />
              </a>
            </li>
            <li>
              <a href="https://www.instagram.com/musoci_tv/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
                <img width="75" src="./media/img/logos/instagram.png" alt="Instagram" loading="lazy" />
              </a>
            </li>
          </ul>
        </div>
      </section>
    `;
  }
}

defineCustomElement('musoci-contact', ContactForm);

import __Protect__, {
  createBoundary,
  defineContract,
  email,
  maxLength,
  minLength,
  oneOf,
  optional,
  toPlain,
  validateBoundary,
} from './protect.esm.js';

export const VALID_ROUTES = Object.freeze(['home', 'subscriptions', 'submit-content']);

export const ROUTE_TITLES = Object.freeze({
  home: 'MuSoci | Where Creators and Audiences Connect',
  subscriptions: 'Subscriptions | MuSoci',
  'submit-content': 'Submit Content | MuSoci',
});

export const MEMBERSHIP_TIERS = Object.freeze([
  'free-discovery',
  'musoci-member',
  'eros-ladder',
  'playlister',
  'creators-club',
  'eros-ladder-vip',
]);

export const CONTACT_STATUSES = Object.freeze(['idle', 'submitting', 'success', 'error']);

export const RouteNavigationSchema = defineContract({
  routeName: oneOf(VALID_ROUTES),
  params: optional('object'),
});

export const ContactSubmissionSchema = defineContract({
  name: minLength(2, 'Full name must be at least 2 characters'),
  email: email('Please enter a valid email address'),
  subject: minLength(2, 'Subject must be at least 2 characters'),
  message: minLength(10, 'Message must be at least 10 characters'),
});

export const MembershipSelectionSchema = defineContract({
  tierId: oneOf(MEMBERSHIP_TIERS),
  title: minLength(1, 'Membership title is required'),
  price: maxLength(40, 'Price label must be 40 characters or fewer'),
  category: oneOf(['viewer', 'creator']),
});

export const ShowcaseItemSchema = defineContract({
  title: minLength(1),
  description: minLength(1),
  videoSrc: minLength(1),
  category: oneOf(['music', 'audio', 'instructional', 'live', 'movie', 'view']),
  videoPosition: optional('string'),
});

export function validateRouteNavigation(input) {
  return validateBoundary(RouteNavigationSchema, input, 'RouteNavigation');
}

export function validateContactSubmission(input) {
  const normalized =
    input && typeof input === 'object'
      ? {
          name: typeof input.name === 'string' ? input.name.trim() : input.name,
          email: typeof input.email === 'string' ? input.email.trim() : input.email,
          subject: typeof input.subject === 'string' ? input.subject.trim() : input.subject,
          message: typeof input.message === 'string' ? input.message.trim() : input.message,
        }
      : input;

  return validateBoundary(ContactSubmissionSchema, normalized, 'ContactSubmission');
}

export function validateMembershipSelection(input) {
  return validateBoundary(MembershipSelectionSchema, input, 'MembershipSelection');
}

export const submitContactForm = createBoundary(
  ContactSubmissionSchema,
  (data) => ({
    ok: true,
    submission: {
      name: data.name.trim(),
      email: data.email.trim(),
      subject: data.subject.trim(),
      message: data.message.trim(),
    },
    receivedAt: new Date().toISOString(),
  }),
  {
    name: 'submitContactForm',
    onViolation: 'silent',
    fallback: { ok: false, error: 'Please check all required contact fields.' },
  }
);

export const selectMembershipTier = createBoundary(
  MembershipSelectionSchema,
  (data) => ({
    ok: true,
    tier: {
      tierId: data.tierId,
      title: data.title,
      price: data.price,
      category: data.category,
    },
  }),
  {
    name: 'selectMembershipTier',
    onViolation: 'silent',
    fallback: { ok: false, error: 'Unable to select membership tier.' },
  }
);

export const ContactSubmissionService = __Protect__(
  true,
  class ContactSubmissionService {
    constructor() {
      this.submissionCount = 0;
      this.__submissions = [];
      this.__Interface__ = {
        record: {
          __boundary: true,
          name: minLength(2),
          email: email(),
          subject: minLength(2),
          message: minLength(10),
          __return: 'object',
        },
      };
    }

    record({ name, email: senderEmail, subject, message }) {
      const entry = Object.freeze({
        id: `msg_${this.__submissions.length + 1}`,
        name: name.trim(),
        email: senderEmail.trim(),
        subject: subject.trim(),
        message: message.trim(),
        receivedAt: new Date().toISOString(),
      });
      this.__submissions.push(entry);
      this.submissionCount = this.__submissions.length;
      return entry;
    }

    getSummary() {
      return {
        ...toPlain(this),
        hasSubmissions: this.__submissions.length > 0,
      };
    }
  },
  { mode: 'fast' }
);

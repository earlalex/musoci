import test from 'node:test';
import assert from 'node:assert/strict';

import { VERSION } from '../src/protect.esm.js';
import {
  ContactSubmissionService,
  MEMBERSHIP_TIERS,
  VALID_ROUTES,
  selectMembershipTier,
  submitContactForm,
  validateContactSubmission,
  validateRouteNavigation,
} from '../src/contracts.js';
import { createAppStore } from '../src/store.js';
import { escapeHtml, sanitizeUrl } from '../src/utils.js';
import { Router } from '../router.js';

test('ProtectJS v3.1.0 bundle loads cleanly in musoci', () => {
  assert.equal(VERSION, '3.1.0');
  assert.deepEqual(VALID_ROUTES, ['home', 'subscriptions', 'submit-content']);
  assert.equal(MEMBERSHIP_TIERS.length, 6);
});

test('RouteNavigationSchema validates known routes and rejects unknown routes', () => {
  const valid = validateRouteNavigation({ routeName: 'subscriptions', params: { source: 'cta' } });
  assert.equal(valid.ok, true);
  assert.equal(valid.data.routeName, 'subscriptions');

  const invalid = validateRouteNavigation({ routeName: 'admin-panel' });
  assert.equal(invalid.ok, false);
  assert.ok(invalid.issues.length > 0);
});

test('ContactSubmissionSchema & submitContactForm enforce email() and field lengths', () => {
  const validPayload = {
    name: 'Jordan Rivera',
    email: 'jordan@musoci.tv',
    subject: 'Creator Submission',
    message: 'Looking forward to sharing our new music video on MuSoci!',
  };

  const validation = validateContactSubmission(validPayload);
  assert.equal(validation.ok, true);

  const submitted = submitContactForm(validPayload);
  assert.equal(submitted.ok, true);
  assert.equal(submitted.submission.email, 'jordan@musoci.tv');

  const invalidEmail = validateContactSubmission({
    ...validPayload,
    email: 'not-an-email',
  });
  assert.equal(invalidEmail.ok, false);

  const rejectedBoundary = submitContactForm({
    name: 'A',
    email: 'bad',
    subject: '',
    message: 'short',
  });
  assert.equal(rejectedBoundary.ok, false);
});

test('ContactSubmissionService enforces __Protect__ fast-mode guards', () => {
  const service = new ContactSubmissionService();

  // Private vault cannot be accessed externally
  assert.throws(() => service.__submissions, ReferenceError);

  // Invalid params fail method contract
  assert.throws(
    () => service.record({ name: 'X', email: 'bad', subject: 'Hi', message: 'short' }),
    TypeError
  );

  const saved = service.record({
    name: 'Taylor Brooks',
    email: 'taylor@example.com',
    subject: 'Partnership Inquiry',
    message: 'Interested in collaborating on an upcoming indie showcase.',
  });

  assert.equal(saved.id, 'msg_1');
  assert.equal(service.submissionCount, 1);
  assert.deepEqual(service.getSummary(), {
    submissionCount: 1,
    hasSubmissions: true,
  });
});

test('selectMembershipTier validates viewer and creator tiers cleanly', () => {
  const ok = selectMembershipTier({
    tierId: 'creators-club',
    title: "MuSocÍ Creator's Club",
    price: '$49.99 mo',
    category: 'creator',
  });
  assert.equal(ok.ok, true);
  assert.equal(ok.tier.tierId, 'creators-club');

  const invalid = selectMembershipTier({
    tierId: 'nonexistent-tier',
    title: 'Fake Plan',
    price: '$0',
    category: 'creator',
  });
  assert.equal(invalid.ok, false);
});

test('createAppStore manages reactive state, batching, and computed values', () => {
  const state = createAppStore();
  const routeEvents = [];

  const unsub = state.store.subscribe('activeRoute', (next, prev) => {
    routeEvents.push({ prev, next });
  });

  assert.equal(state.store.get('activeRoute'), 'home');
  assert.equal(state.hasSelectedTier.get(), false);
  assert.equal(state.pageTitle.get(), 'MuSoci | Where Creators and Audiences Connect');

  state.setActiveRoute('subscriptions');
  assert.deepEqual(routeEvents, [{ prev: 'home', next: 'subscriptions' }]);
  assert.equal(state.pageTitle.get(), 'Subscriptions | MuSoci');

  state.selectTier('playlister', 'Playlister');
  assert.equal(state.store.get('selectedTier'), 'playlister');
  assert.equal(state.store.get('selectedTierTitle'), 'Playlister');
  assert.equal(state.hasSelectedTier.get(), true);

  assert.throws(() => state.setActiveRoute('invalid-route'), TypeError);

  unsub();
  state.dispose();
});

test('Router enforces __Protect__ fast-mode guards and mounts views safely', () => {
  const state = createAppStore();
  const mounted = [];
  const mockOutlet = {
    innerHTML: '',
    appendChild(node) {
      mounted.push(node);
    },
  };

  class MockHomePage {
    constructor(params) {
      this.params = params;
    }
  }

  class MockSubsPage {
    constructor(params) {
      this.params = params;
    }
  }

  const router = new Router(
    { home: MockHomePage, subscriptions: MockSubsPage },
    mockOutlet,
    { store: state.store, syncHash: false }
  );

  // Private fields protected in fast mode
  assert.throws(() => router.__routes, ReferenceError);
  assert.throws(() => router.__currentComponent, ReferenceError);

  assert.equal(router.navigateTo('home'), true);
  assert.equal(router.getActiveRoute(), 'home');
  assert.equal(state.store.get('activeRoute'), 'home');
  assert.equal(mounted.length, 1);

  assert.equal(router.navigateTo('subscriptions', { ref: 'nav' }), true);
  assert.equal(router.getActiveRoute(), 'subscriptions');
  assert.equal(state.store.get('activeRoute'), 'subscriptions');

  // Unknown route escapes XSS payloads in fallback HTML
  const blocked = router.navigateTo('<script>alert(1)</script>');
  assert.equal(blocked, false);
  assert.ok(mockOutlet.innerHTML.includes('&lt;script&gt;'));
  assert.ok(!mockOutlet.innerHTML.includes('<script>'));

  state.dispose();
});

test('escapeHtml and sanitizeUrl block XSS and unsafe protocols', () => {
  assert.equal(
    escapeHtml('<img src="x" onerror=\'alert("xss")\'> & more'),
    '&lt;img src=&quot;x&quot; onerror=&#39;alert(&quot;xss&quot;)&#39;&gt; &amp; more'
  );
  assert.equal(sanitizeUrl('javascript:alert(1)', '#'), '#');
  assert.equal(sanitizeUrl('data:text/html,<h1>x</h1>', '#'), '#');
  assert.equal(sanitizeUrl('//evil.example/payload.js', '#'), '#');
  assert.equal(sanitizeUrl('./media/img/free-pass.png'), './media/img/free-pass.png');
  assert.equal(sanitizeUrl('https://musoci.tv/'), 'https://musoci.tv/');
});

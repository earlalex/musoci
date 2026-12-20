import {
  compileValidator,
  createComputed,
  createReactiveStore,
  createSignal,
  oneOf,
} from './protect.esm.js';
import {
  CONTACT_STATUSES,
  MEMBERSHIP_TIERS,
  ROUTE_TITLES,
  VALID_ROUTES,
} from './contracts.js';
import { prefersReducedMotion } from './utils.js';

const asPredicate = (descriptor, label) => ({
  test: compileValidator(descriptor),
  label,
});

const routePredicate = asPredicate(oneOf(VALID_ROUTES), VALID_ROUTES.join(' | '));
const contactStatusPredicate = asPredicate(
  oneOf(CONTACT_STATUSES),
  CONTACT_STATUSES.join(' | ')
);
const tierIdPredicate = asPredicate(
  oneOf(['', ...MEMBERSHIP_TIERS]),
  `"" | ${MEMBERSHIP_TIERS.join(' | ')}`
);

export function createAppStore(initialOverrides = {}) {
  const store = createReactiveStore(
    {
      activeRoute: 'home',
      menuOpen: false,
      selectedTier: '',
      selectedTierTitle: '',
      lastContactStatus: 'idle',
      prefersReducedMotion: prefersReducedMotion(),
      ...initialOverrides,
    },
    {
      activeRoute: routePredicate,
      menuOpen: 'boolean',
      selectedTier: tierIdPredicate,
      selectedTierTitle: 'string',
      lastContactStatus: contactStatusPredicate,
      prefersReducedMotion: 'boolean',
    },
    { name: 'MusociAppStore' }
  );

  const routeSignal = createSignal(store.get('activeRoute'), routePredicate, {
    name: 'activeRouteSignal',
  });
  const selectedTierSignal = createSignal(store.get('selectedTier'), tierIdPredicate, {
    name: 'selectedTierSignal',
  });

  store.subscribe('activeRoute', (next) => routeSignal.set(next));
  store.subscribe('selectedTier', (next) => selectedTierSignal.set(next));

  const pageTitle = createComputed(
    [routeSignal],
    () => ROUTE_TITLES[routeSignal.get()] ?? ROUTE_TITLES.home,
    'string',
    { name: 'pageTitle' }
  );

  const hasSelectedTier = createComputed(
    [selectedTierSignal],
    () => selectedTierSignal.get().length > 0,
    'boolean',
    { name: 'hasSelectedTier' }
  );

  return {
    store,
    routeSignal,
    selectedTierSignal,
    pageTitle,
    hasSelectedTier,
    setActiveRoute(routeName) {
      return store.set('activeRoute', routeName);
    },
    setMenuOpen(isOpen) {
      return store.set('menuOpen', Boolean(isOpen));
    },
    toggleMenu() {
      return store.set('menuOpen', !store.get('menuOpen'));
    },
    selectTier(tierId, title = '') {
      store.batch((s) => {
        s.set('selectedTier', tierId);
        s.set('selectedTierTitle', title);
      });
    },
    setContactStatus(status) {
      return store.set('lastContactStatus', status);
    },
    dispose() {
      pageTitle.dispose();
      hasSelectedTier.dispose();
    },
  };
}

export const appState = createAppStore();
export const appStore = appState.store;

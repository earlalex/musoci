/**
 * site/site.js — MuSoci Thin Overlay Controller for Foundation Framework v2.2
 *
 * Registers:
 *  - MuSoci Electric Dark theme & lazy-video streaming homepage (`./theme.js`)
 *  - MuSoci 7-item Viewer/Creator Membership & FanDelirious catalog via `shop_catalog` filter
 *    with Stripe Test/Live Price IDs sourced from `site/client-config.js`
 *  - Purges Foundation Core's generic starter demo products
 */
import { addFilter } from '../core/hooks.js';
import { MUSOCI_CLIENT_CONFIG } from './client-config.js';
import { MUSOCI_MEMBERSHIP_TIERS } from './home-template.js';
import './theme.js';

const LEGACY_DEMO_IDS = new Set([
  'handmade-artisan-mug',
  'sovereign-botanical-oil',
  'foundation-merch-hoodie',
  'sovereign-dev-tee',
  'architecture-starter-kit',
  'ascension-summit-pass',
  'ambient-focus-album'
]);

function shouldUseLiveStripePrices() {
  try {
    const cfg = JSON.parse(localStorage.getItem('foundation_config') || '{}');
    if (cfg.stripeMode === 'live') return true;
    if (cfg.stripeMode === 'test') return false;
  } catch {}
  try {
    const prodHost = new URL(MUSOCI_CLIENT_CONFIG.identity.productionDomain).hostname;
    return typeof window !== 'undefined' && window.location?.hostname === prodHost;
  } catch {
    return false;
  }
}

export function buildMusociCatalog() {
  const useLive = shouldUseLiveStripePrices();
  const stripeMap = MUSOCI_CLIENT_CONFIG.stripeCatalogIds || {};

  return MUSOCI_MEMBERSHIP_TIERS.map((tier) => {
    const stripe = stripeMap[tier.id] || {};
    return {
      id: tier.id,
      title: tier.title,
      description: tier.description,
      category: tier.category,
      pricing: {
        basePrice: tier.priceCents,
        currency: 'USD',
        billingInterval: tier.billingInterval,
        stripeProductId: useLive ? stripe.liveProductId || '' : stripe.testProductId || '',
        stripePriceId: useLive ? stripe.livePriceId || '' : stripe.testPriceId || '',
        testStripePriceId: stripe.testPriceId || '',
        liveStripePriceId: stripe.livePriceId || '',
        paymentLinkUrl:
          (useLive ? stripe.livePaymentLinkUrl : stripe.testPaymentLinkUrl) ||
          MUSOCI_CLIENT_CONFIG.links.signupPortalUrl
      },
      inventory: { stockQuantity: 999, lowStockThreshold: 0, trackInventory: false },
      tags: ['MuSoci', tier.category, tier.priceLabel],
      rating: 5.0,
      image: tier.image
    };
  });
}

export async function initSiteOverlay() {
  addFilter(
    'shop_catalog',
    (items = []) => {
      const custom = Array.isArray(items)
        ? items.filter((item) => item && !LEGACY_DEMO_IDS.has(item.id) && !String(item.id).startsWith('musoci-'))
        : [];
      return [...buildMusociCatalog(), ...custom];
    },
    10
  );
}

initSiteOverlay();

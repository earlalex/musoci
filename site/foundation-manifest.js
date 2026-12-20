/**
 * site/foundation-manifest.js — MuSoci Foundation Child-Site Overlay Manifest
 *
 * Prepares MuSoci to mount cleanly as a Foundation Framework child site
 * (compatible with `earlalex/foundation` `assembleSite()` & `shop_catalog` hooks)
 * while preserving zero-build standalone execution today.
 */
import { defineContract, compileSchema, arrayOf, oneOf, range } from '../src/protect.esm.js';

export const FoundationCatalogItemSchema = defineContract({
  id: 'string',
  title: 'string',
  description: 'string',
  category: oneOf(['Viewer Passes', 'Creator Memberships', 'Creator Add-Ons']),
  priceCents: range(0, 100000),
  billingInterval: oneOf(['free', 'month', 'year']),
  image: 'string',
});

export const FoundationManifestSchema = defineContract({
  siteName: 'string',
  displayName: 'string',
  tagline: 'string',
  foundationRepo: 'string',
  theme: {
    deepBlue: 'string',
    magentaPurple: 'string',
    background: 'string',
  },
  catalog: arrayOf(FoundationCatalogItemSchema),
});

export const validateFoundationManifest = compileSchema(FoundationManifestSchema);

export const MUSOCI_FOUNDATION_MANIFEST = Object.freeze({
  siteName: 'musoci',
  displayName: 'MuSoci',
  tagline: 'Where Creators and Audiences Connect',
  foundationRepo: 'https://github.com/earlalex/foundation.git',
  theme: {
    deepBlue: '#2082c5',
    magentaPurple: '#a12b91',
    background: '#000000',
  },
  hero: {
    video: './media/vid/hero-vid.mp4',
    poster: './media/posters/hero-vid.webp',
    logo: './media/img/logos/musoci-logo.png',
  },
  catalog: [
    {
      id: 'free-discovery',
      title: 'MuSocÍ Free Discovery Pass',
      description: 'Intro gateway to stream music, movies, and social energy.',
      category: 'Viewer Passes',
      priceCents: 0,
      billingInterval: 'free',
      image: './media/img/free-pass.webp',
    },
    {
      id: 'musoci-member',
      title: 'MuSocÍ Member',
      description: 'Unlock exclusive content and interactive FanDelirious voting.',
      category: 'Viewer Passes',
      priceCents: 299,
      billingInterval: 'month',
      image: './media/img/musoci-member.webp',
    },
    {
      id: 'eros-ladder',
      title: 'Eros Ladder',
      description: 'Curated after-dark adult entertainment channel access.',
      category: 'Viewer Passes',
      priceCents: 399,
      billingInterval: 'month',
      image: './media/img/eros-ladder.webp',
    },
    {
      id: 'playlister',
      title: 'Playlister',
      description: 'Submit unlimited music or videos with monthly analytics and royalties.',
      category: 'Creator Memberships',
      priceCents: 2999,
      billingInterval: 'year',
      image: './media/img/playlister.webp',
    },
    {
      id: 'creators-club',
      title: "MuSocÍ Creator's Club",
      description: 'Own a Video On Demand channel across Roku, Fire TV, and iOS.',
      category: 'Creator Memberships',
      priceCents: 4999,
      billingInterval: 'month',
      image: './media/img/creators-club.webp',
    },
    {
      id: 'eros-ladder-vip',
      title: 'Eros Ladder VIP Creator Membership',
      description: 'Unlimited creator submissions, analytics, and subscriber profit-sharing pool.',
      category: 'Creator Memberships',
      priceCents: 999,
      billingInterval: 'month',
      image: './media/img/eros-ladder-vip.webp',
    },
    {
      id: 'fandelirius-addon',
      title: 'FanDelirious Engagement Add-On',
      description: 'Interactive fan requests, questions, and personalized creator prompts.',
      category: 'Creator Add-Ons',
      priceCents: 499,
      billingInterval: 'month',
      image: './media/img/fandelirius.webp',
    },
  ],
});

/**
 * Helper to register MuSoci's catalog into Foundation's `shop_catalog` filter
 * once mounted inside `earlalex/foundation` (`site/site.js`).
 */
export function buildFoundationShopCatalog() {
  return MUSOCI_FOUNDATION_MANIFEST.catalog.map((item) => ({
    id: `musoci-${item.id}`,
    title: item.title,
    description: item.description,
    category: item.category,
    pricing: {
      basePrice: item.priceCents,
      currency: 'USD',
      billingInterval: item.billingInterval,
    },
    image: item.image,
    tags: ['MuSoci', item.category],
  }));
}

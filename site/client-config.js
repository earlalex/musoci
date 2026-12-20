/**
 * site/client-config.js — MuSoci LLC Client Fill-In Configuration (Zero Secrets!)
 *
 * Fill in the client-specific fields marked TODO(client) below before going live.
 * NEVER place private API keys, Stripe secret keys, or Firebase service account JSON
 * in this file — bind all secrets strictly as Cloudflare Pages Encrypted Secrets
 * (see CLIENT_SETUP_CHECKLIST.md).
 */

export const MUSOCI_CLIENT_CONFIG = Object.freeze({
  /**
   * Leave `isInstalled: false` until you complete Foundation's 5-Step First-Run Setup Wizard
   * (or switch to `true` after binding Cloudflare Pages secrets & Firebase web config).
   */
  isInstalled: false,

  identity: {
    siteTitle: 'MuSoci',
    siteTagline: 'Where Creators and Audiences Connect',
    slogan: 'Inspiring Tomorrow’s Icons',
    legalName: 'MuSoci LLC',
    dba: 'MuSoci',
    entityType: 'streaming_network',
    // TODO(client): Replace with MuSoci's production custom domain (e.g. 'https://musoci.tv')
    productionDomain: 'https://TODO-client-domain.com',
    // TODO(client): Add MuSoci owner & agency admin email addresses
    adminEmails: ['TODO-owner@musoci-domain.com'],
    supportEmail: 'TODO-support@musoci-domain.com',
    phone: 'TODO-client-phone',
    address: 'TODO-street-address',
    city: 'TODO-city',
    state: 'TODO-state',
    zip: 'TODO-zip',
    country: 'USA'
  },

  /**
   * Media Base Path:
   * - Defaults to './assets' so the site works out-of-the-box with optimized local assets.
   * - Once `MuSoci_Google_Drive_Upload/` is uploaded to MuSoci's Google Workspace Shared Drive
   *   and synced to Cloudflare R2 (or served via `/api/media`), update `videoBaseUrl` if desired.
   */
  media: {
    localAssetsBase: './assets',
    // Optional: set to 'https://<your-r2-domain>' after R2 public media bucket is bound
    cdnMediaBase: '',
    heroVideo: './assets/videos/hero-vid.mp4',
    heroPoster: './assets/posters/hero-vid.webp',
    logo: './assets/images/logos/musoci-logo.png',
    // Populated once client uploads `04_Radio_Shows/` to Google Workspace Drive / R2:
    radioStreamUrl: '',
    radioStationTitle: 'MuSoci Indie Rotation',
    radioStationArtist: 'MuSoci Network'
  },

  /**
   * External App Store, Sign-Up & Social Links
   * Existing MuSoci links are pre-filled; update any placeholder or partner links as needed.
   */
  links: {
    iosAppUrl: 'https://apps.apple.com/us/app/indie-talent-network/id6740873420',
    signupPortalUrl: 'https://musocitvnetwork.tvspublishingservice.com/sign-up.html?channelId=6ee8f081-d92c-4680-b12c-96d9884e6b06',
    rokuChannelUrl: '', // TODO(client): Add Roku Channel Store URL
    fireTvAppUrl: '',   // TODO(client): Add Amazon Fire TV App URL
    youtube: 'https://www.youtube.com/@MuSociTV',      // TODO(client): Verify official YouTube URL
    instagram: 'https://www.instagram.com/musocitv/',  // TODO(client): Verify official Instagram URL
    tiktok: 'https://www.tiktok.com/@musocitv'         // TODO(client): Verify official TikTok URL
  },

  /**
   * Stripe Product & Price IDs (Public Price IDs / Payment Links ONLY — NEVER secret keys)
   * TODO(client): Fill in Stripe Test & Live Product/Price IDs once client Stripe is connected.
   */
  stripeCatalogIds: {
    'musoci-free-discovery': {
      testProductId: '',
      liveProductId: '',
      testPriceId: '',
      livePriceId: '',
      testPaymentLinkUrl: '',
      livePaymentLinkUrl: ''
    },
    'musoci-member': {
      testProductId: '',
      liveProductId: '',
      testPriceId: '',
      livePriceId: '',
      testPaymentLinkUrl: '',
      livePaymentLinkUrl: ''
    },
    'musoci-eros-ladder': {
      testProductId: '',
      liveProductId: '',
      testPriceId: '',
      livePriceId: '',
      testPaymentLinkUrl: '',
      livePaymentLinkUrl: ''
    },
    'musoci-playlister': {
      testProductId: '',
      liveProductId: '',
      testPriceId: '',
      livePriceId: '',
      testPaymentLinkUrl: '',
      livePaymentLinkUrl: ''
    },
    'musoci-creators-club': {
      testProductId: '',
      liveProductId: '',
      testPriceId: '',
      livePriceId: '',
      testPaymentLinkUrl: '',
      livePaymentLinkUrl: ''
    },
    'musoci-eros-ladder-vip': {
      testProductId: '',
      liveProductId: '',
      testPriceId: '',
      livePriceId: '',
      testPaymentLinkUrl: '',
      livePaymentLinkUrl: ''
    },
    'musoci-fandelirius-addon': {
      testProductId: '',
      liveProductId: '',
      testPriceId: '',
      livePriceId: '',
      testPaymentLinkUrl: '',
      livePaymentLinkUrl: ''
    }
  },

  /**
   * Foundation Module Toggles for MuSoci
   */
  features: {
    shop: true,
    events: true,
    education: false,
    podcast: true,
    docs: false,
    videoPortal: true,
    liveStreaming: true,
    photoGallery: true,
    webRadioPlayer: true,
    chatWidget: true,
    aiSparkAgent: true,
    imagenAiGenerator: false,
    dummyDataGenerator: false,
    googleReviews: false,
    adSenseUnits: false,
    web3CryptoCheckout: false,
    vaHub: false,
    marketingWorkflows: true,
    securityScanners: false,
    telephony: false
  }
});

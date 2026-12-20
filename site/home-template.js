/**
 * site/home-template.js — MuSoci Streaming Network Home Layout for Foundation v2.2
 *
 * Uses instant WebP posters + lazy `data-video-src` playback (bound via IntersectionObserver
 * in `site/theme.js`) so initial paint downloads <1 MB instead of 19 simultaneous video streams.
 */
import { MUSOCI_CLIENT_CONFIG } from './client-config.js';

export const MUSOCI_SHOWCASE_ITEMS = Object.freeze([
  {
    id: 'artist-showcases',
    title: 'Artist Showcases',
    description: 'Discover emerging artists and chart-toppers.',
    videoSrc: './assets/videos/artistshowcases.mp4',
    posterSrc: './assets/posters/artistshowcases.webp',
    category: 'Music'
  },
  {
    id: 'audiobooks',
    title: 'Audiobooks',
    description: 'Listen to your favorite stories anytime.',
    videoSrc: './assets/videos/audiobooks.mp4',
    posterSrc: './assets/posters/audiobooks.webp',
    category: 'Audio'
  },
  {
    id: 'do-it-yourself',
    title: 'Do It Yourself',
    description: 'Learn how to create, build, and make cool and helpful things.',
    videoSrc: './assets/videos/do-it-yourself.mp4',
    posterSrc: './assets/posters/do-it-yourself.webp',
    category: 'Instructional'
  },
  {
    id: 'live-streaming',
    title: 'Live Streaming',
    description: "Stay tuned to see what's going on now!",
    videoSrc: './assets/videos/livestreaming.mp4',
    posterSrc: './assets/posters/livestreaming.webp',
    category: 'Live'
  },
  {
    id: 'movies',
    title: 'Movies',
    description: 'Immerse yourself in an in-depth independent story.',
    videoSrc: './assets/videos/movies.mp4',
    posterSrc: './assets/posters/movies.webp',
    category: 'Film'
  },
  {
    id: 'podcasts',
    title: 'Podcasts',
    description: 'Engage with unfiltered, interesting conversations.',
    videoSrc: './assets/videos/podcasts.mp4',
    posterSrc: './assets/posters/podcasts.webp',
    category: 'Podcasts'
  },
  {
    id: 'original-series',
    title: 'Original Series',
    description: 'Catch new and unseen content on this network first!',
    videoSrc: './assets/videos/originalseries.mp4',
    posterSrc: './assets/posters/originalseries.webp',
    category: 'Originals'
  },
  {
    id: 'new-music',
    title: 'New Music',
    description: 'Stream curated independent playlists and fresh drops.',
    videoSrc: './assets/videos/musicplaylists.mp4',
    posterSrc: './assets/posters/musicplaylists.webp',
    category: 'Music',
    positionBottom: true
  },
  {
    id: 'pay-per-view',
    title: 'Pay Per View',
    description: 'Watch exclusive content on demand and live.',
    videoSrc: './assets/videos/payperview.mp4',
    posterSrc: './assets/posters/payperview.webp',
    category: 'Events'
  }
]);

export const MUSOCI_MEMBERSHIP_TIERS = Object.freeze([
  {
    id: 'musoci-free-discovery',
    title: 'MuSocÍ Free Discovery Pass',
    category: 'Viewer Passes',
    priceCents: 0,
    priceLabel: 'Free',
    billingInterval: 'free',
    image: './assets/images/free-pass.webp',
    description:
      'Your intro gateway into the next generation of entertainment. Stream music, movies, and social energy — upgrade anytime for interactive fan access.'
  },
  {
    id: 'musoci-member',
    title: 'MuSocÍ Member',
    category: 'Viewer Passes',
    priceCents: 299,
    priceLabel: '$2.99 / mo',
    billingInterval: 'month',
    image: './assets/images/musoci-member.webp',
    description:
      'Unlock exclusive content and interact with your favorite creators on FanDelirious — send video messages, requests, and vote creators into Prime Time.'
  },
  {
    id: 'musoci-eros-ladder',
    title: 'Eros Ladder',
    category: 'Viewer Passes',
    priceCents: 399,
    priceLabel: '$3.99 / mo',
    billingInterval: 'month',
    image: './assets/images/eros-ladder.webp',
    description:
      'Exclusive access to a curated after-dark adult entertainment channel featuring bold storytelling and boundary-pushing performances.'
  },
  {
    id: 'musoci-playlister',
    title: 'Playlister',
    category: 'Creator Memberships',
    priceCents: 2999,
    priceLabel: '$29.99 / yr',
    billingInterval: 'year',
    image: './assets/images/playlister.webp',
    description:
      'Submit unlimited music or videos, get rated by real fans, track monthly analytics, earn streaming royalties, and broadcast across Roku, Fire TV, and iOS.'
  },
  {
    id: 'musoci-creators-club',
    title: "MuSocÍ Creator's Club",
    category: 'Creator Memberships',
    priceCents: 4999,
    priceLabel: '$49.99 / mo',
    billingInterval: 'month',
    image: './assets/images/creators-club.webp',
    description:
      'Own your very own Video On Demand channel across Roku, Amazon Fire TV, and iOS with PPV monetization, livestreams, monthly analytics, and fan engagement tools.'
  },
  {
    id: 'musoci-eros-ladder-vip',
    title: 'Eros Ladder VIP Creator Membership',
    category: 'Creator Memberships',
    priceCents: 999,
    priceLabel: '$9.99 / mo',
    billingInterval: 'month',
    image: './assets/images/eros-ladder-vip.webp',
    badge: 'Creator VIP',
    description:
      'Unlimited content submissions, advanced audience growth, featured slots, and participation in the monthly subscriber profit-sharing pool.'
  },
  {
    id: 'musoci-fandelirius-addon',
    title: 'FanDelirious Add-On',
    category: 'Creator Add-Ons',
    priceCents: 499,
    priceLabel: '$4.99 / mo',
    billingInterval: 'month',
    image: './assets/images/fandelirius.webp',
    description:
      'Direct creator-to-fan engagement add-on enabling personalized prompts, Q&A requests, and live audience interaction.'
  }
]);

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderMusociHomeHTML() {
  const { media, links } = MUSOCI_CLIENT_CONFIG;

  const showcaseCardsHtml = MUSOCI_SHOWCASE_ITEMS.map(
    (item) => `
      <article class="ms-card" data-category="${escapeHtml(item.category)}">
        <div class="ms-card-media">
          <video
            class="ms-lazy-video ${item.positionBottom ? 'ms-video-bottom' : ''}"
            poster="${escapeHtml(item.posterSrc)}"
            data-video-src="${escapeHtml(item.videoSrc)}"
            preload="none"
            loop
            muted
            playsinline
            aria-hidden="true"
          ></video>
          <span class="ms-card-badge">${escapeHtml(item.category)}</span>
        </div>
        <div class="ms-card-body">
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.description)}</p>
        </div>
      </article>
    `
  ).join('');

  const featuredTiersHtml = MUSOCI_MEMBERSHIP_TIERS.slice(0, 4)
    .map(
      (tier) => `
      <a href="/shop" data-link class="ms-tier-tile">
        <img
          src="${escapeHtml(tier.image)}"
          alt="${escapeHtml(tier.title)}"
          loading="lazy"
          decoding="async"
          width="220"
          height="220"
        />
        <span class="ms-tier-name">${escapeHtml(tier.title)}</span>
        <span class="ms-tier-price">${escapeHtml(tier.priceLabel)}</span>
      </a>
    `
    )
    .join('');

  return `
    <div class="ms-home">
      <!-- HERO -->
      <section class="ms-hero" aria-label="MuSoci Hero">
        <video
          class="ms-hero-video ms-lazy-video"
          poster="${escapeHtml(media.heroPoster)}"
          data-video-src="${escapeHtml(media.heroVideo)}"
          preload="metadata"
          loop
          muted
          playsinline
          aria-hidden="true"
        ></video>
        <div class="ms-hero-gradient" aria-hidden="true"></div>
        <div class="ms-hero-content">
          <img
            class="ms-hero-logo"
            src="${escapeHtml(media.logo)}"
            alt="MuSoci Logo"
            width="240"
            height="240"
            decoding="async"
            fetchpriority="high"
          />
          <p class="ms-kicker">FAN-POWERED STREAMING &amp; CREATOR-FUELED CULTURE</p>
          <h1>Where Creators and Audiences Connect</h1>
          <p class="ms-hero-sub">
            Dive into the vibrant world of independent music, films, podcasts, audiobooks, and live experiences — all on your device.
          </p>
          <div class="ms-hero-actions">
            <a href="/videos" data-link class="ms-btn ms-btn-primary">Explore Video Portal</a>
            <a href="/shop" data-link class="ms-btn ms-btn-outline">View Memberships</a>
            <a
              href="${escapeHtml(links.iosAppUrl)}"
              target="_blank"
              rel="noopener noreferrer"
              class="ms-btn ms-btn-ghost"
            >
              Download iOS App ↗
            </a>
          </div>
        </div>
      </section>

      <!-- STORY & MISSION -->
      <section class="ms-section ms-story" aria-labelledby="ms-story-heading">
        <div class="ms-container ms-story-grid">
          <article class="ms-glass-panel">
            <h2 id="ms-story-heading">Our Story</h2>
            <p>
              We harness innovative technology to provide a platform where independent artists can present their work, connect with audiences, and maintain full ownership of their creations. By curating a dynamic array of music, art, film, podcasts, and more, we inspire the next wave of creators to shine without limits.
            </p>
          </article>
          <article class="ms-glass-panel">
            <h2>Our Mission</h2>
            <p>
              At MuSoci, we are pioneering the next generation of entertainment dedicated to celebrating independent artists through our television and digital streaming network — spotlighting creativity, amplifying diverse voices, and empowering creators on a global stage.
            </p>
          </article>
        </div>
      </section>

      <!-- TRENDING CONTENT SHOWCASE (LAZY VIDEO CARDS) -->
      <section class="ms-section" aria-labelledby="ms-showcase-heading">
        <div class="ms-container">
          <div class="ms-section-head">
            <p class="ms-kicker">ON-DEMAND &amp; LIVE CHANNELS</p>
            <h2 id="ms-showcase-heading">Explore Trending Content</h2>
          </div>
          <div class="ms-showcase-grid">
            ${showcaseCardsHtml}
          </div>
        </div>
      </section>

      <!-- WHAT MAKES MUSOCI DIFFERENT -->
      <section class="ms-section ms-alt" aria-labelledby="ms-diff-heading">
        <div class="ms-container ms-narrow">
          <h2 id="ms-diff-heading">The Streaming Revolution Starts With You</h2>
          <p>
            MuSocÍ is the next-generation streaming platform built for independent creators — and powered by the fans who believe in them. With exclusive content and fan-voted channels like <strong>FanDelirious</strong>, MuSocÍ brings raw creativity and audience energy together in one immersive space.
          </p>
          <p class="ms-highlight-line">Discover. Vote. Stream. Support. Only on MuSocÍ.</p>
        </div>
      </section>

      <!-- CREATOR OPPORTUNITIES -->
      <section class="ms-section" aria-labelledby="ms-opp-heading">
        <div class="ms-container">
          <div class="ms-section-head">
            <p class="ms-kicker">BUILT FOR INDEPENDENT ARTISTS</p>
            <h2 id="ms-opp-heading">Creator Opportunities</h2>
          </div>
          <div class="ms-opp-grid">
            <article class="ms-opp-card">
              <img src="./assets/images/contentdistro.webp" alt="Content Distribution" loading="lazy" decoding="async" width="400" height="200" />
              <h3>Content Distribution</h3>
              <p>Reach global audiences across Roku, Amazon Fire TV, iOS, and web syndication.</p>
            </article>
            <article class="ms-opp-card">
              <img src="./assets/images/fanengagement.webp" alt="Fan Engagement" loading="lazy" decoding="async" width="400" height="200" />
              <h3>Fan Engagement</h3>
              <p>Interactive community voting, live requests, and monthly creator analytics.</p>
            </article>
            <article class="ms-opp-card">
              <img src="./assets/images/monetization.webp" alt="Monetization and Copyright" loading="lazy" decoding="async" width="400" height="200" />
              <h3>Monetization &amp; Copyright</h3>
              <p>Earn royalties, PPV revenue, and subscriptions while retaining ownership of your work.</p>
            </article>
          </div>
        </div>
      </section>

      <!-- MEMBERSHIP TIERS -->
      <section class="ms-section ms-alt" aria-labelledby="ms-tiers-heading">
        <div class="ms-container">
          <div class="ms-section-head">
            <p class="ms-kicker">VIEWERS &amp; CREATORS</p>
            <h2 id="ms-tiers-heading">Pick Your Power. Start Creating.</h2>
          </div>
          <div class="ms-tiers-grid">
            ${featuredTiersHtml}
          </div>
          <div class="ms-center-cta">
            <a href="/shop" data-link class="ms-btn ms-btn-primary">Browse All 7 Plans &amp; Add-Ons</a>
            <a href="/contact" data-link class="ms-btn ms-btn-outline">Submit Your Content</a>
          </div>
        </div>
      </section>

      <!-- FANDELIRIOUS SPOTLIGHT -->
      <section class="ms-section ms-fandelirius" aria-labelledby="ms-fan-heading">
        <div class="ms-container">
          <div class="ms-glass-panel ms-narrow">
            <p class="ms-kicker">INTERACTIVE ADD-ON · $4.99/MO</p>
            <h2 id="ms-fan-heading">FanDelirious</h2>
            <p>
              Give your audience a direct line to you and your content. Fans can submit requests, questions, and personalized prompts — building deeper bonds, loyalty, and a dedicated following.
            </p>
            <a href="/shop" data-link class="ms-btn ms-btn-primary">Add FanDelirious</a>
          </div>
        </div>
      </section>

      <!-- PARTNERS -->
      <section class="ms-section" aria-labelledby="ms-partners-heading">
        <div class="ms-container">
          <div class="ms-section-head">
            <h2 id="ms-partners-heading">Partners &amp; Contributors</h2>
          </div>
          <div class="ms-partners-row">
            <a href="https://a4cegroup.com/" target="_blank" rel="noopener noreferrer" class="ms-partner-logo" aria-label="A4CE Group">
              <img src="./assets/images/logos/ace_logo_horizontal_white-blue.svg" alt="A4CE Group" loading="lazy" decoding="async" width="220" height="80" />
            </a>
            <a href="https://a4cegroup.com/" target="_blank" rel="noopener noreferrer" class="ms-partner-logo ms-partner-light" aria-label="WAU Partner">
              <img src="./assets/images/logos/logo-wau.webp" alt="WAU" loading="lazy" decoding="async" width="140" height="140" />
            </a>
            <a href="https://earlalex.com/" target="_blank" rel="noopener noreferrer" class="ms-partner-logo" aria-label="EarlAlex">
              <img src="./assets/images/logos/earl-alex-logo.png" alt="EarlAlex" loading="lazy" decoding="async" width="140" height="140" />
            </a>
          </div>
        </div>
      </section>
    </div>
  `;
}

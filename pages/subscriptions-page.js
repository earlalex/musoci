import { BaseComponent } from '../components/base-component.js';
import '../components/subscription-card.js';
import { appStore } from '../src/store.js';
import { defineCustomElement } from '../src/utils.js';

class SubscriptionsPage extends BaseComponent {
  connectedCallback() {
    super.connectedCallback();
    this.trackCleanup(
      appStore.subscribe('selectedTierTitle', () => this.updateSelectedSummary())
    );
    this.updateSelectedSummary();
  }

  updateSelectedSummary() {
    const summaryEl = this.shadowRoot.querySelector('[data-selected-tier-summary]');
    if (!summaryEl) return;
    const title = appStore.get('selectedTierTitle');
    summaryEl.textContent = title
      ? `Selected plan: ${title} — click "Sign Up Today" to continue.`
      : 'Select any Viewer or Creator tier above to highlight your preferred membership.';
  }

  render() {
    this.shadowRoot.innerHTML = `
      <link rel="stylesheet" type="text/css" href="./styles.css" />
      <style>
        .main {
          max-width: 1200px;
          margin: 0 auto;
        }
        .cards {
          display: flex;
          flex-wrap: wrap;
          list-style: none;
          margin: 0;
          padding: 0;
          justify-content: center;
        }
        .cards_item {
          display: flex;
          width: 100%;
        }
        @media (min-width: 40rem) {
          .cards_item {
            width: 50%;
          }
        }
        @media (min-width: 56rem) {
          .cards_item {
            width: 33.3333%;
          }
        }
        .main > h2 {
          color: #ffffff;
          text-align: center;
          margin-top: 2rem;
        }
        .selected-plan-banner {
          margin: 0 auto 1.5rem;
          max-width: 680px;
          padding: 0.75rem 1.25rem;
          border-radius: 8px;
          background: rgba(32, 130, 197, 0.2);
          border: 1px solid rgba(32, 130, 197, 0.6);
          color: #ffffff;
          text-align: center;
          font-size: 0.95rem;
        }
        .cta-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 2rem 0;
          gap: 1rem;
        }
        .cta-link {
          display: inline-block;
          text-decoration: none;
        }
        .cta-link:focus-visible {
          outline: 3px solid #ffffff;
          outline-offset: 4px;
        }
        hr {
          margin: 24px auto;
          width: 50px;
          border: 0;
          border-top: 2px solid var(--deep-blue, #2082c5);
        }
        .addon-section {
          background-image: url('./media/img/fandelirius.webp');
          background-size: cover;
          background-position: center;
          padding: 2rem 1rem;
        }
        .addon-overlay {
          background-color: rgba(0, 0, 0, 0.75);
          padding: 1.5rem;
          color: #ffffff;
          max-width: 960px;
          margin: 0 auto;
          border-radius: 12px;
        }
        .addon-overlay h2 {
          text-align: center;
        }
        .addon-overlay p {
          padding: 1rem;
          text-align: center;
        }
      </style>
      <section class="page" aria-labelledby="subscriptions-heading">
        <h1 id="subscriptions-heading">For Your Entertainment</h1>
        <div class="main">
          <h2>Viewers</h2>
          <ul class="cards">
            <li class="cards_item">
              <subscription-card
                tier-id="free-discovery"
                category="viewer"
                imagesrc="./media/img/free-pass.webp"
                imagealt="MuSocÍ Free Discovery Pass"
                price="Free"
                title="MuSocÍ Free Discovery Pass"
                text="Experience the MuSocÍ Free Discovery Pass - your intro gateway into the next generation of entertainment. Stream music, movies, &amp; social energy like never before! Craving deeper access, exclusive drops, and real connection? When you're ready to experience an interactive world where fans do more than watch -- they engage. Unlocking more features with deeper access is just one upgrade away."
              ></subscription-card>
            </li>
            <li class="cards_item">
              <subscription-card
                tier-id="musoci-member"
                category="viewer"
                imagesrc="./media/img/musoci-member.webp"
                imagealt="MuSocÍ Member"
                price="$2.99 mo"
                title="MuSocÍ Member"
                text="MEMBERSHIP PASS TO THE FIRST FLOOR ...Unlock the first tier of exclusive content, and innovative entertainment. Interact with your favorite influencers on the Fandelirius channel. This enables you to send in video messages, questions, requests, and even vote your favorite creators into Prime Time! Your requests will be aired LIVE."
              ></subscription-card>
            </li>
            <li class="cards_item">
              <subscription-card
                tier-id="eros-ladder"
                category="viewer"
                imagesrc="./media/img/eros-ladder.webp"
                imagealt="Eros Ladder"
                price="$3.99 mo"
                title="Eros Ladder"
                text="Subscribe to Eros Ladder, a bold, provocative channel dedicated to the Art of Erotic Entertainment. Subscribers gain exclusive access to a curated collection of steamy, edgy adult content - featuring seductive performances, provocative storytelling, and boundary-pushing visuals. Designed for those who crave something daring after dark, Eros Ladder invites viewers to climb into a world where sensuality takes center stage."
              ></subscription-card>
            </li>
          </ul>
          <h2>Creators</h2>
          <ul class="cards">
            <li class="cards_item">
              <subscription-card
                tier-id="playlister"
                category="creator"
                imagesrc="./media/img/playlister.webp"
                imagealt="Playlister"
                price="$29.99yr"
                title="Playlister"
                text="This is your launchpad to the screen! Submit unlimited music or videos, get rated by real fans, and climb the charts to unlock prime-time features. Track your rise with monthly analytics, earn streaming royalties, and broaden your audience with every play. Broadcast to Roku, Amazon Fire TV, and IOS, &amp; affiliated networks.. This isn't just exposure - it's your pathway to real visibility, growth, &amp; revenue."
              ></subscription-card>
            </li>
            <li class="cards_item">
              <subscription-card
                tier-id="creators-club"
                category="creator"
                imagesrc="./media/img/creators-club.webp"
                imagealt="MuSocÍ Creator's Club"
                price="$49.99 mo"
                title="MuSocÍ Creator's Club"
                text="Ready to take your content to the next level? You'll own your very own Video On Demand channel - streaming on Roku, Amazon Fire TV, &amp; IPhone Mobile apps &amp; affiliated networks worldwide. Monetize with pay-per-view, monthly subscriptions, livestream from social media, &amp; earn royalties, - all with monthly analytics preview channel placement, &amp; fan engagement tools. This isn't just streaming --it's creator - powered television!"
              ></subscription-card>
            </li>
            <li class="cards_item">
              <subscription-card
                tier-id="eros-ladder-vip"
                category="creator"
                imagesrc="./media/img/eros-ladder-vip.webp"
                imagealt="Eros Ladder VIP Creator Membership"
                price="$9.99mo"
                title="Eros Ladder VIP Creator Membership"
                text="For the Visionaries, the Risk Takers, the erotic Icons in the Making. Welcome to the top tier of more creative freedom and exposure-Eros VIP. More than a membership, it's a launchpad for your sensual storytelling, &amp; a path to real growth, visibility, and income. Unlimited content submissions, advance audience growth, detailed monthly analytics, content monetization &amp; featured content slots. Broadcast reach on Roku, Amazon Fire TV, &amp; IOS apps. Eros VIP memberships partake from a profit-sharing pool based on monthly subscribers."
                note="Attention Erotic Entertainers!"
              ></subscription-card>
            </li>
          </ul>
        </div>
        <div class="cta-container">
          <h2>Pick Your Subscription</h2>
          <p class="selected-plan-banner" data-selected-tier-summary aria-live="polite"></p>
          <a
            href="https://musocitvnetwork.tvspublishingservice.com/sign-up.html?channelId=6ee8f081-d92c-4680-b12c-96d9884e6b06"
            target="_blank"
            rel="noopener noreferrer"
            class="cta-button pulse cta-link"
          >
            Sign Up Today
          </a>
        </div>
        <hr />
      </section>
      <section class="addon-section" aria-labelledby="fandelirius-heading">
        <div class="addon-overlay">
          <h2 id="fandelirius-heading">Fandelirius</h2>
          <hr />
          <p>
            <span><span>$</span>4.99</span> Your audience connection with FanDelirious, the ultimate engagement tool for creators. With this add-on, your fans can submit requests, questions, &amp; personalized prompts—giving them a direct line to you and your content. Whether it's inspiration for your next scene or intimate Q&amp;A moments, FanDelirious helps you build deeper bonds, boost loyalty, &amp; grow a fiercely dedicated following.
          </p>
        </div>
      </section>
    `;
  }
}

defineCustomElement('subscriptions-page', SubscriptionsPage);
export { SubscriptionsPage };

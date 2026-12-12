// Vegas Sidekick — Shared Footer Component
// v19 — add Sidekick Index to Explore
(function () {
  'use strict';

  const WORKER_URL = 'https://subscribe.vegassidekick.com';

  const html = `
<div class="vs-email-bar" id="vsEmailBar">
  <div class="vs-email-bar-inner">
    <div class="vs-email-copy">
      <span class="vs-email-bar-badge">🌵 Spike's Insider List</span>
      <div class="vs-email-bar-headline">The Vegas stuff worth knowing</div>
      <div class="vs-email-bar-proof">Show changes, openings and useful Vegas deals. No daily spam.</div>
    </div>
    <div class="vs-email-action">
      <form class="vs-email-form" id="vsEmailForm" onsubmit="return vsSubmitEmail(event)">
        <label class="vs-sr-only" for="vsEmailInput">Email address</label>
        <input type="email" id="vsEmailInput" placeholder="your@email.com" required autocomplete="email">
        <button type="submit" id="vsEmailBtn">Join the list</button>
      </form>
      <div class="vs-email-success" id="vsEmailSuccess" role="status" aria-live="polite">You're on the list. 🌵</div>
      <div class="vs-email-error" id="vsEmailError" role="status" aria-live="polite"></div>
    </div>
  </div>
</div>

<footer id="vs-footer-inner">
  <div class="vs-footer-shell">
    <div class="vs-footer-grid">
      <section class="vs-footer-brand" aria-labelledby="vsFooterBrandName">
        <div class="vs-footer-brand-stack" id="vsFooterBrandStack">
          <button class="vs-footer-badge-button" id="vsFooterBadge" type="button" aria-label="Bring the Vegas Sidekick badge to the front">
            <img class="vs-footer-badge" src="/images/brand/2027/vegas-sidekick-logo-circle.png" alt="" width="640" height="640" loading="lazy" decoding="async">
          </button>
          <button class="vs-footer-spike-button" id="vsFooterSpike" type="button" aria-label="Bring Spike to the front">
            <img class="vs-footer-spike" src="/images/brand/2027/spike-avatar-cream.png" alt="" width="140" height="140" loading="lazy">
            <span class="vs-spike-ring" aria-hidden="true"></span>
          </button>
        </div>
        <a class="vs-footer-logo" id="vsFooterBrandName" href="/" aria-label="Vegas Sidekick home">vegas <span>sidekick</span></a>
        <p class="vs-footer-tagline"><strong>Vegas has a show for that.</strong><br>We live here. We know the shows. We tell you the truth.</p>
        <p class="vs-footer-seo">Vegas Sidekick is a Las Vegas show guide built by locals who work around tickets and entertainment. We compare shows, prices, venues and the tradeoffs worth knowing before you book.</p>
      </section>

      <div class="vs-footer-left"><nav class="vs-footer-nav" aria-label="Las Vegas show categories">
        <h2>Shows</h2>
        <a href="/shows/" class="vs-footer-all">All Las Vegas Shows</a>
        <a href="/shows/comedy/">Comedy</a>
        <a href="/shows/magic/">Magic</a>
        <a href="/shows/cirque/">Cirque &amp; Acrobatic</a>
        <a href="/shows/music/">Music &amp; Variety</a>
        <a href="/shows/spectaculars/">Spectaculars</a>
        <a href="/shows/family/">Family Shows</a>
        <a href="/shows/adult/">Adult Shows</a>
      </nav>
      <nav class="vs-footer-nav vs-footer-legal" aria-label="Legal and policies">
        <h2>Legal</h2>
        <a href="/affiliate-disclosure/">Affiliate Disclosure</a>
        <a href="/privacy/">Privacy Policy</a>
        <a href="/terms/">Terms of Use</a>
        <a class="vs-footer-easter" href="/play/walk-the-strip/">Walk the Strip ↗</a>
      </nav></div>

      <nav class="vs-footer-nav vs-footer-explore" aria-label="Explore Vegas Sidekick">
        <h2>Explore</h2>
        <form class="vs-footer-search" action="/search/" method="get" role="search">
          <label class="vs-sr-only" for="vsFooterSearchInput">Search shows</label>
          <input id="vsFooterSearchInput" name="q" type="search" placeholder="Search shows&hellip;" autocomplete="off">
          <button type="submit" aria-label="Search">&#128269;</button>
        </form>
        <a href="/venues/">Las Vegas Shows by Venue</a>
        <a href="/sidekick-index/">Sidekick Index — Concerts &amp; Residencies</a>
        <a href="/guides/" class="vs-footer-feature vs-feature-guides"><span>●</span> Vegas Guides</a>
        <a href="/guides/best-shows-for-first-timers/">Best Shows for First-Timers</a>
        <a href="/shows/deals/" class="vs-footer-feature vs-feature-deals"><span>●</span> Las Vegas Show Deals</a>
        <a href="/news/" class="vs-footer-feature vs-feature-dispatch"><span>●</span> Vegas Dispatch — Entertainment News</a>
        <a href="/about/">About Vegas Sidekick</a>
        <a href="/about/kris-kidd/">About Kris Kidd</a>
        <a href="/contact/">Contact</a>
        <a href="/press/">Press Room</a>
        <a href="/press/#media-inquiries">Media Inquiries</a>
        <a href="/editorial/">Editorial Standards</a>
        <a href="/badges/">What Our Badges Mean</a>
      </nav>

      
    </div>

    <div class="vs-footer-bottom">
      <span>© 2026 Vegas Sidekick. All rights reserved.</span>
      <span>Vegas Sidekick may earn a commission when you buy tickets through our links. That never changes our recommendations.</span>
    </div>
  </div>
</footer>`;

  const styles = `
<style id="vs-footer-styles">
#vs-footer,#vs-footer-inner,#vs-email-bar{font-family:'Inter',sans-serif;box-sizing:border-box}#vs-footer *,#vs-footer-inner *,#vs-email-bar *{box-sizing:border-box}.vs-sr-only{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;white-space:nowrap!important;border:0!important}
.vs-email-bar{background:linear-gradient(100deg,#27104a,#38155d 55%,#113a49);color:#fff;border-top:1px solid rgba(255,255,255,.08);border-bottom:1px solid rgba(255,255,255,.08)}.vs-email-bar-inner{width:min(1180px,calc(100% - 40px));margin:auto;display:flex;align-items:center;justify-content:space-between;gap:30px;padding:25px 0}.vs-email-copy{min-width:0}.vs-email-bar-badge{display:block;color:#c6f22e;font:700 .68rem 'Plus Jakarta Sans',sans-serif;text-transform:uppercase;letter-spacing:.11em;margin-bottom:7px}.vs-email-bar-headline{font:800 clamp(1.25rem,2vw,1.65rem) 'Plus Jakarta Sans',sans-serif;letter-spacing:-.03em;line-height:1.1}.vs-email-bar-proof{color:#cfc4d7;font-size:.82rem;margin-top:6px}.vs-email-action{width:min(450px,100%)}.vs-email-form{display:flex;gap:8px}.vs-email-form input{flex:1;min-width:0;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.1);color:#fff;border-radius:10px;padding:13px 14px;font:500 .9rem Inter,sans-serif;outline:none}.vs-email-form input::placeholder{color:#bdb0c6}.vs-email-form input:focus{border-color:#c6f22e;box-shadow:0 0 0 3px rgba(198,242,46,.12)}.vs-email-form button{border:2px solid #fff;background:#ff2e7e;color:#fff;border-radius:10px;padding:12px 17px;font:800 .86rem 'Plus Jakarta Sans',sans-serif;cursor:pointer;white-space:nowrap;transition:.18s}.vs-email-form button:hover{transform:translateY(-1px);background:#ff1f72}.vs-email-form button:disabled{opacity:.65;cursor:default;transform:none}.vs-email-success,.vs-email-error{display:none;font-weight:700;font-size:.88rem}.vs-email-success.visible{display:block;color:#dff78b}.vs-email-error.visible{display:block;color:#ffd2e3;margin-top:7px}
#vs-footer-inner{position:relative;overflow:hidden;background:radial-gradient(700px 440px at 9% 12%,rgba(124,58,237,.17),transparent 70%),linear-gradient(180deg,#160724 0%,#100519 100%);color:#fff;border-top:1px solid rgba(255,255,255,.07)}#vs-footer-inner:before{content:'';position:absolute;inset:0 0 auto;height:2px;background:linear-gradient(90deg,#ff2e7e,#7c3aed,#0fb5c9,#c6f22e);opacity:.85}.vs-footer-shell{position:relative;width:min(1180px,calc(100% - 48px));margin:auto;padding:58px 0 36px}.vs-footer-grid{display:grid;grid-template-columns:minmax(260px,1.45fr) repeat(3,minmax(150px,.8fr));gap:44px}.vs-footer-brand{min-width:0}.vs-footer-left{display:contents}.vs-footer-legal{order:3}.vs-footer-brand-stack{position:relative;width:184px;height:138px;margin:0 0 24px;isolation:isolate}.vs-footer-badge-button,.vs-footer-spike-button{position:absolute;left:0;top:0;padding:0;margin:0;background:none;border:0;border-radius:50%;cursor:pointer;transition:transform .52s cubic-bezier(.2,.8,.2,1),filter .3s;will-change:transform}.vs-footer-spike-button{width:118px;height:118px;z-index:3;transform:translate3d(0,0,0) rotate(-4deg) scale(1)}.vs-footer-badge-button{width:108px;height:108px;z-index:2;transform:translate3d(68px,18px,0) rotate(7deg) scale(.93)}.vs-footer-brand-stack.badge-on-top .vs-footer-spike-button{z-index:2;transform:translate3d(66px,18px,0) rotate(6deg) scale(.90)}.vs-footer-brand-stack.badge-on-top .vs-footer-badge-button{z-index:3;transform:translate3d(0,0,0) rotate(-4deg) scale(1)}.vs-footer-spike,.vs-footer-badge{width:100%;height:100%;object-fit:cover;border-radius:50%;display:block}.vs-footer-spike{box-shadow:0 0 0 1px rgba(255,255,255,.13),0 12px 32px rgba(0,0,0,.25);transition:filter .18s}.vs-footer-badge{object-fit:contain;filter:drop-shadow(0 12px 24px rgba(0,0,0,.32))}.vs-footer-badge-button:hover,.vs-footer-spike-button:hover{filter:brightness(1.08)}.vs-footer-badge-button:focus-visible,.vs-footer-spike-button:focus-visible{outline:3px solid #c6f22e;outline-offset:5px}.vs-footer-brand-stack.is-swapping .vs-footer-badge-button,.vs-footer-brand-stack.is-swapping .vs-footer-spike-button{animation:vsBrandFloat .52s ease-in-out}.vs-footer-spike-button:hover .vs-footer-spike,.vs-footer-spike-button:focus-visible .vs-footer-spike{filter:brightness(1.06)}.vs-spike-ring{position:absolute;inset:-5px;border:1px solid rgba(168,85,247,.3);border-radius:50%;pointer-events:none;transition:.2s}.vs-footer-spike-button.is-sparkling .vs-footer-spike{animation:vsSpikePop .82s cubic-bezier(.2,.85,.25,1)}.vs-footer-spike-button.is-sparkling .vs-spike-ring{animation:vsSpikeWave .82s ease-out;box-shadow:0 0 42px rgba(168,85,247,.72);border-color:#c084fc}.vs-footer-spark{position:fixed;z-index:9999;pointer-events:none;transform:translate(-50%,-50%);animation:vsSpark var(--dur,.9s) cubic-bezier(.17,.67,.22,1) forwards;filter:drop-shadow(0 0 5px currentColor)}.vs-footer-spark.dot{width:var(--sz,7px);height:var(--sz,7px);border-radius:50%;background:currentColor;box-shadow:0 0 12px currentColor}.vs-footer-spark.star,.vs-footer-spark.cactus{width:auto;height:auto;background:none;line-height:1;text-shadow:0 0 9px currentColor}.vs-footer-spark.star{font-size:var(--sz,15px);font-weight:900}.vs-footer-spark.cactus{font-size:var(--sz,16px)}@keyframes vsBrandFloat{0%,100%{margin-top:0}45%{margin-top:-9px}}@keyframes vsSpikePop{0%{transform:scale(1) rotate(0)}18%{transform:scale(1.09) rotate(-3deg);filter:brightness(1.18)}38%{transform:scale(1.055) rotate(3deg)}58%{transform:scale(1.075) rotate(-1.5deg)}100%{transform:scale(1) rotate(0);filter:none}}@keyframes vsSpikeWave{0%{opacity:.9;transform:scale(.94);border-width:2px}100%{opacity:0;transform:scale(1.55);border-width:1px}}@keyframes vsSpark{0%{opacity:0;transform:translate(-50%,-50%) scale(.25) rotate(0)}12%{opacity:1}72%{opacity:1}100%{opacity:0;transform:translate(calc(-50% + var(--sx)),calc(-50% + var(--sy))) scale(.35) rotate(var(--rot,120deg))}}.vs-footer-logo{display:inline-block;color:#fff;text-decoration:none;font:800 1.45rem 'Plus Jakarta Sans',sans-serif;letter-spacing:-.045em;margin-bottom:14px}.vs-footer-logo span{color:#ff2e7e}.vs-footer-tagline{color:#bdb1c7;font-size:.95rem;line-height:1.55;margin:0 0 18px}.vs-footer-tagline strong{color:#fff;font-family:'Plus Jakarta Sans',sans-serif}.vs-footer-seo{max-width:420px;margin:0;color:#8f8299;font-size:.79rem;line-height:1.65}.vs-footer-nav{display:flex;flex-direction:column;align-items:flex-start;gap:8px}.vs-footer-explore{min-width:0}.vs-footer-search{display:flex;width:100%;max-width:265px;gap:6px;margin:0 0 8px}.vs-footer-search input{flex:1;min-width:0;border:1px solid rgba(255,255,255,.16);border-radius:9px;background:rgba(255,255,255,.08);color:#fff;padding:10px 11px;font:500 .82rem Inter,sans-serif;outline:none}.vs-footer-search input::placeholder{color:#9f93a8}.vs-footer-search input:focus{border-color:#c6f22e;box-shadow:0 0 0 3px rgba(198,242,46,.11)}.vs-footer-search button{flex:0 0 40px;border:0;border-radius:9px;background:#ff2e7e;color:#fff;cursor:pointer;font-size:.95rem}.vs-footer-search button:hover{background:#ff1f72}.vs-footer-nav h2{margin:0 0 8px;color:#c6f22e;font:800 .72rem 'Plus Jakarta Sans',sans-serif;text-transform:uppercase;letter-spacing:.14em}.vs-footer-nav a{position:relative;color:#b8acbf;text-decoration:none;font-size:.9rem;line-height:1.35;padding:2px 0;transition:color .16s,transform .16s}.vs-footer-nav a:after{content:'';position:absolute;left:0;right:100%;bottom:0;height:1px;background:#a855f7;transition:right .18s}.vs-footer-nav a:hover,.vs-footer-nav a:focus-visible{color:#fff;transform:translateX(2px)}.vs-footer-nav a:hover:after,.vs-footer-nav a:focus-visible:after{right:0}.vs-footer-nav a:focus-visible{outline:2px solid rgba(198,242,46,.6);outline-offset:4px;border-radius:2px}.vs-footer-all{color:#fff!important;font-weight:700}.vs-footer-feature{font-weight:700!important}.vs-footer-feature span{font-size:.7em;margin-right:5px}.vs-feature-guides{color:#9fc4ff!important}.vs-feature-guides span{color:#3b82f6}.vs-feature-deals{color:#ffd46f!important}.vs-feature-deals span{color:#FFB000}.vs-feature-dispatch{color:#9feaf3!important}.vs-feature-dispatch span{color:#0fb5c9}.vs-footer-easter{color:#b46cf4!important;margin-top:3px}.vs-footer-bottom{display:grid;grid-template-columns:auto minmax(260px,560px);justify-content:space-between;gap:28px;border-top:1px solid rgba(255,255,255,.1);margin-top:50px;padding-top:24px;color:#7f7487;font-size:.72rem;line-height:1.55}.vs-footer-bottom span:last-child{text-align:right}
#vs-deal-overlay{position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;padding:16px;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .2s ease;box-sizing:border-box}#vs-deal-overlay.visible{opacity:1;visibility:visible;pointer-events:auto}.vs-deal-backdrop{position:absolute;inset:0;background:rgba(6,3,14,.66);backdrop-filter:blur(2px)}.vs-deal-card{position:relative;z-index:1;width:min(440px,100%);max-height:calc(100dvh - 32px);overflow:auto;box-sizing:border-box;padding:28px 24px 18px;background:#110c20;color:#fff;border:1px solid #59406b;border-top:3px solid #ff2e7e;border-radius:20px;box-shadow:0 24px 60px rgba(0,0,0,.45);font-family:Inter,sans-serif}.vs-deal-close{position:absolute;top:8px;right:8px;width:44px;height:44px;border:0;border-radius:50%;background:none;color:#d2c8dc;font-size:1.3rem;cursor:pointer}.vs-deal-opening{padding-right:35px;color:#c6f22e;font:800 .7rem 'Plus Jakarta Sans',sans-serif;text-transform:uppercase;letter-spacing:.09em;margin-bottom:13px}.vs-deal-intro{display:grid;grid-template-columns:minmax(0,1fr) 82px;align-items:center;gap:10px}.vs-deal-headline{margin:0;font:800 clamp(1.35rem,5.8vw,1.85rem)/1.14 'Plus Jakarta Sans',sans-serif;letter-spacing:-.04em;color:#fff}.vs-deal-headline span{display:block;color:#c6f22e}.vs-deal-spike{width:82px;height:82px;object-fit:contain;border-radius:50%}.vs-deal-tagline{color:#ddd4e5;font-size:.91rem;line-height:1.55;margin:15px 0}.vs-deal-promise{border-top:1px solid #ffffff20;padding-top:13px;margin:0 0 14px;color:#d8cfe2;font-size:.8rem;line-height:1.5}.vs-deal-promise b{color:#c6f22e}.vs-deal-form{display:grid;gap:9px}.vs-deal-input{box-sizing:border-box;width:100%;min-height:48px;padding:12px 13px;background:#251d34;border:1px solid #65576e;border-radius:10px;color:#fff;font:500 16px Inter,sans-serif;outline:none}.vs-deal-input::placeholder{color:#c2b6cb}.vs-deal-input:focus{border-color:#c6f22e;box-shadow:0 0 0 2px #c6f22e35}.vs-deal-btn{border:0;border-radius:10px;min-height:48px;padding:12px;background:#ff2e7e;color:#160724;font:800 .94rem 'Plus Jakarta Sans',sans-serif;cursor:pointer}.vs-deal-btn:disabled{opacity:.65;cursor:wait}.vs-deal-success{display:none;color:#c6f22e;font-weight:700;margin:12px 0}.vs-deal-success.visible{display:block}.vs-deal-status{color:#ffb9ce;font-size:.8rem;line-height:1.4;margin:0}.vs-deal-status:empty{display:none}.vs-deal-skip{display:block;width:100%;min-height:44px;border:0;background:none;color:#d2c8dc;font-size:.85rem;cursor:pointer;margin-top:5px}.vs-deal-close:focus-visible,.vs-deal-btn:focus-visible,.vs-deal-skip:focus-visible{outline:2px solid #c6f22e;outline-offset:2px}@media(max-width:360px){.vs-deal-card{padding:24px 18px 12px}.vs-deal-intro{grid-template-columns:minmax(0,1fr) 62px}.vs-deal-spike{width:62px;height:62px}}@media(prefers-reduced-motion:reduce){#vs-deal-overlay{transition:none}}
@media(max-width:900px){.vs-footer-grid{grid-template-columns:1.2fr 1fr 1fr}.vs-footer-brand{grid-column:1/-1;max-width:600px}.vs-footer-brand-stack{width:164px;height:124px}.vs-footer-spike-button{width:104px;height:104px}.vs-footer-badge-button{width:96px;height:96px;transform:translate3d(59px,15px,0) rotate(7deg) scale(.93)}.vs-footer-brand-stack.badge-on-top .vs-footer-spike-button{transform:translate3d(57px,15px,0) rotate(6deg) scale(.90)}.vs-footer-bottom{grid-template-columns:1fr}.vs-footer-bottom span:last-child{text-align:left}.vs-email-bar-inner{align-items:flex-start;flex-direction:column;gap:16px}.vs-email-action{width:100%}}
@media(max-width:620px){.vs-footer-shell{width:calc(100% - 40px);padding:46px 0 28px}.vs-footer-grid{grid-template-columns:1fr 1fr;gap:36px 26px}.vs-footer-brand{grid-column:1/-1}.vs-footer-brand-stack{width:152px;height:116px}.vs-footer-spike-button{width:96px;height:96px}.vs-footer-badge-button{width:88px;height:88px;transform:translate3d(54px,14px,0) rotate(7deg) scale(.93)}.vs-footer-brand-stack.badge-on-top .vs-footer-spike-button{transform:translate3d(52px,14px,0) rotate(6deg) scale(.90)}.vs-footer-left{display:flex;flex-direction:column;gap:26px;min-width:0}.vs-footer-legal{order:0}.vs-footer-grid{align-items:start}.vs-footer-explore{grid-column:2;grid-row:2}.vs-footer-seo{font-size:.78rem}.vs-email-bar-inner{width:calc(100% - 40px);padding:22px 0}.vs-email-form{display:grid}.vs-email-form button{width:100%}.vs-footer-bottom{margin-top:38px}}
@media(max-width:340px){.vs-footer-grid{grid-template-columns:1fr}.vs-footer-explore{grid-column:auto;grid-row:auto}}
@media(prefers-reduced-motion:reduce){.vs-footer-spark{display:none}.vs-footer-brand-stack.is-swapping .vs-footer-badge-button,.vs-footer-brand-stack.is-swapping .vs-footer-spike-button{animation:none}.vs-footer-badge-button,.vs-footer-spike-button{transition:none!important}.vs-footer-spike-button.is-sparkling .vs-footer-spike{animation:none;filter:brightness(1.08)}.vs-footer-spike-button.is-sparkling .vs-spike-ring{animation:none;box-shadow:0 0 28px rgba(168,85,247,.55)}.vs-footer-spike,.vs-footer-nav a,.vs-footer-nav a:after,.vs-email-form button{transition:none!important}}
</style>`;

  function mountFooter() {
    const target = document.getElementById('vs-footer');
    if (!target) return false;
    if (!document.getElementById('vs-footer-styles')) document.head.insertAdjacentHTML('beforeend', styles);
    document.body.classList.add('vs-2027-chrome');
    if (!document.querySelector('link[href*="/assets/brand-chrome-2027.css"]')) {
      const chrome = document.createElement('link');
      chrome.rel = 'stylesheet';
      chrome.href = '/assets/brand-chrome-2027.css?v=2';
      document.head.appendChild(chrome);
    }
    target.innerHTML = html;
    bindBrandStack();
    bindSpike();
    injectOrganizationSchema();
    initDealOverlay();
    return true;
  }

  function bindBrandStack() {
    const stack = document.getElementById('vsFooterBrandStack');
    const spike = document.getElementById('vsFooterSpike');
    const badge = document.getElementById('vsFooterBadge');
    if (!stack || !spike || !badge || stack.dataset.bound === '1') return;
    stack.dataset.bound = '1';

    function swapFront() {
      const badgeFront = !stack.classList.contains('badge-on-top');
      stack.classList.toggle('badge-on-top', badgeFront);
      spike.setAttribute('aria-label', badgeFront ? 'Bring Spike to the front' : 'Spike is in front — tap to swap');
      badge.setAttribute('aria-label', badgeFront ? 'Vegas Sidekick badge is in front — tap to swap' : 'Bring the Vegas Sidekick badge to the front');
      stack.classList.remove('is-swapping');
      void stack.offsetWidth;
      stack.classList.add('is-swapping');
      setTimeout(function () { stack.classList.remove('is-swapping'); }, 560);
    }

    spike.addEventListener('click', swapFront);
    badge.addEventListener('click', swapFront);
  }

  function bindSpike() {
    const button = document.getElementById('vsFooterSpike');
    if (!button || button.dataset.bound === '1') return;
    button.dataset.bound = '1';
    button.addEventListener('click', function () {
      button.classList.remove('is-sparkling');
      void button.offsetWidth;
      button.classList.add('is-sparkling');
      setTimeout(function () { button.classList.remove('is-sparkling'); }, 860);

      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const rect = button.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const colors = ['#a855f7','#7c3aed','#c084fc','#e879f9','#ff2e7e','#c6f22e','#f5d0fe'];
      const total = 30;

      for (let i = 0; i < total; i++) {
        const p = document.createElement('span');
        const roll = Math.random();
        const type = roll < .08 ? 'cactus' : (roll < .42 ? 'star' : 'dot');
        p.className = 'vs-footer-spark ' + type;

        if (type === 'star') p.textContent = i % 2 ? '✦' : '✧';
        if (type === 'cactus') p.textContent = '🌵';

        const angle = (Math.PI * 2 * i / total) + (Math.random() - .5) * .32;
        const distance = 58 + Math.random() * 78;
        const size = type === 'dot' ? (5 + Math.random() * 5) : (12 + Math.random() * 8);
        const duration = .72 + Math.random() * .36;

        p.style.left = cx + 'px';
        p.style.top = cy + 'px';
        p.style.color = colors[Math.floor(Math.random() * colors.length)];
        p.style.setProperty('--sx', Math.cos(angle) * distance + 'px');
        p.style.setProperty('--sy', Math.sin(angle) * distance + 'px');
        p.style.setProperty('--sz', size + 'px');
        p.style.setProperty('--dur', duration + 's');
        p.style.setProperty('--rot', ((Math.random() > .5 ? 1 : -1) * (80 + Math.random() * 180)) + 'deg');

        document.body.appendChild(p);
        setTimeout(function () { if (p.parentNode) p.parentNode.removeChild(p); }, 1250);
      }
    });
  }

  function injectOrganizationSchema() {
    if (document.getElementById('vs-organization-schema')) return;
    const script = document.createElement('script');
    script.id = 'vs-organization-schema';
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify({
      '@context':'https://schema.org',
      '@type':'Organization',
      '@id':'https://vegassidekick.com/#organization',
      name:'Vegas Sidekick',
      url:'https://vegassidekick.com/',
      logo:{'@type':'ImageObject',url:'https://vegassidekick.com/images/brand/2027/vegas-sidekick-logo-circle.png'},
      founder:{'@type':'Person','@id':'https://vegassidekick.com/about/kris-kidd/#kris',name:'Kris Kidd',url:'https://vegassidekick.com/about/kris-kidd/'}
    });
    document.head.appendChild(script);
  }

  window.vsSubmitEmail = async function (e) {
    if (e) e.preventDefault();
    const input = document.getElementById('vsEmailInput');
    const btn = document.getElementById('vsEmailBtn');
    const form = document.getElementById('vsEmailForm');
    const success = document.getElementById('vsEmailSuccess');
    const error = document.getElementById('vsEmailError');
    const email = input ? input.value.trim() : '';
    if (!email || !email.includes('@')) return false;
    if (error) { error.classList.remove('visible'); error.textContent = ''; }
    if (btn) { btn.disabled = true; btn.textContent = 'Joining…'; }
    try {
      const response = await fetch(WORKER_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email})});
      if (!response.ok) throw new Error('subscribe failed');
      if (form) form.style.display = 'none';
      if (success) success.classList.add('visible');
    } catch (err) {
      if (btn) { btn.disabled = false; btn.textContent = 'Try again'; }
      if (error) { error.textContent = 'Could not subscribe right now.'; error.classList.add('visible'); }
    }
    return false;
  };

  function initDealOverlay() {
    if (document.getElementById('vs-deal-overlay')) return;
    const captured = 'vs_deal_alert_captured';
    const shown = 'vs_deal_alert_shown_session';
    const pending = 'vs_deal_alert_pending_return';
    function read(store,key){try{return store().getItem(key)}catch(e){return null}}
    function write(store,key,value){try{store().setItem(key,value)}catch(e){}}
    function clear(store,key){try{store().removeItem(key)}catch(e){}}
    const local=()=>window.localStorage, session=()=>window.sessionStorage;
    if(read(local,captured)||read(session,shown)) return;
    document.body.insertAdjacentHTML('beforeend', `
      <div id="vs-deal-overlay" role="dialog" aria-modal="true" aria-labelledby="vsDealTitle" aria-hidden="true" inert>
        <div class="vs-deal-backdrop"></div>
        <div class="vs-deal-card">
          <button class="vs-deal-close" type="button" onclick="vsDealClose()" aria-label="Close">✕</button>
          <div class="vs-deal-opening">The Vegas Insider List</div>
          <div class="vs-deal-intro"><h2 class="vs-deal-headline" id="vsDealTitle">Vegas changes fast.<span>Spike keeps up.</span></h2><img class="vs-deal-spike" src="/images/brand/2027/spike-avatar-cream.png" width="82" height="82" alt="Spike" loading="lazy"></div>
          <p class="vs-deal-tagline">New shows, closing dates, ticket deals and the Vegas entertainment news worth knowing.</p>
          <p class="vs-deal-promise"><b>✓</b> Free. Occasional emails. Unsubscribe anytime.</p>
          <form class="vs-deal-form" id="vsDealForm">
            <input type="email" class="vs-deal-input" id="vsDealInput" placeholder="Your email address" autocomplete="email" aria-label="Email address" required>
            <button class="vs-deal-btn" type="submit">Keep me in the loop →</button>
            <p class="vs-deal-status" id="vsDealStatus" role="status"></p>
          </form>
          <div class="vs-deal-success" id="vsDealSuccess" role="status">You're in. Spike's on it.</div>
          <button class="vs-deal-skip" type="button" onclick="vsDealClose()">Maybe later</button>
        </div>
      </div>`);
    const overlay=document.getElementById('vs-deal-overlay');
    const form=document.getElementById('vsDealForm');
    let armed=false, departed=false, displayed=false, previousFocus=null;
    const restore=read(session,pending);
    if(restore){try{const state=JSON.parse(restore);if(state.path===location.pathname && Date.now()-state.time<1800000){armed=true;departed=true}}catch(e){}}
    function offer(){
      if(!armed||!departed||displayed||document.visibilityState!=='visible'||read(local,captured)||read(session,shown))return;
      displayed=true;armed=false;departed=false;
      clear(session,pending);write(session,shown,'1');
      previousFocus=document.activeElement;
      overlay.inert=false;overlay.setAttribute('aria-hidden','false');overlay.classList.add('visible');
      overlay.querySelector('.vs-deal-close').focus({preventScroll:true});
    }
    window.vsDealClose=function(){
      overlay.classList.remove('visible');overlay.inert=true;overlay.setAttribute('aria-hidden','true');
      if(previousFocus&&previousFocus.isConnected)previousFocus.focus({preventScroll:true});
    };
    overlay.querySelector('.vs-deal-backdrop').addEventListener('click',window.vsDealClose);
    form.addEventListener('submit',function(e){e.preventDefault();window.vsDealSubmit()});
    document.addEventListener('keydown',function(e){
      if(!overlay.classList.contains('visible'))return;
      if(e.key==='Escape'){e.preventDefault();window.vsDealClose()}
      if(e.key==='Tab'){
        const controls=Array.from(overlay.querySelectorAll('button,input')).filter(el=>!el.disabled&&el.getClientRects().length);
        const first=controls[0],last=controls[controls.length-1];
        if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
        else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
      }
    });
    document.addEventListener('click',function(e){
      if(displayed||read(local,captured)||read(session,shown)||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
      const link=e.target.closest&&e.target.closest('a[href]');
      if(!link)return;
      let url;try{url=new URL(link.href)}catch(err){return}
      if(url.hostname!=='spotlight.vegas'&&url.hostname!=='www.spotlight.vegas')return;
      armed=true;departed=false;
      // Keep the native ticket link behavior. Never intercept or delay the outbound click.
    },true);
    function leave(){
      if(!armed||displayed)return;
      departed=true;write(session,pending,JSON.stringify({path:location.pathname,time:Date.now()}));
    }
    document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')leave();else offer()});
    window.addEventListener('pagehide',leave);
    window.addEventListener('pageshow',offer);
    // Back navigation can recreate the page rather than restoring its original DOM.
    if(restore&&document.visibilityState==='visible'){
      const nav=performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];
      if(nav&&nav.type==='back_forward')offer();
      else{armed=false;departed=false;clear(session,pending)}
    }
  }

  window.vsDealClose = function () {};

  window.vsDealSubmit = async function () {
    const input=document.getElementById('vsDealInput');
    const form=document.getElementById('vsDealForm');
    const status=document.getElementById('vsDealStatus');
    if(!input||!form||!input.reportValidity())return;
    const button=form.querySelector('button');
    if(button.disabled)return;
    button.disabled=true;button.textContent='Joining…';status.textContent='';
    try {
      const response=await fetch(WORKER_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:input.value.trim()})});
      if(!response.ok)throw new Error('subscribe failed');
      try{localStorage.setItem('vs_deal_alert_captured','1')}catch(e){}
      form.style.display='none';
      document.getElementById('vsDealSuccess').classList.add('visible');
      document.querySelector('#vs-deal-overlay .vs-deal-skip').focus({preventScroll:true});
      setTimeout(window.vsDealClose,2200);
    }catch(err){
      status.textContent='Could not sign you up. Please try again.';
      button.disabled=false;button.textContent='Keep me in the loop →';
    }
  };

  function loadPageEnhancements() {
    const categoryPaths = new Set([
      '/shows/', '/shows/comedy/', '/shows/magic/', '/shows/cirque/',
      '/shows/music/', '/shows/spectaculars/', '/shows/family/', '/shows/adult/'
    ]);
    if (!categoryPaths.has(location.pathname) || document.querySelector('script[data-vs-category-v2]')) return;
    const script = document.createElement('script');
    script.src = '/components/category-v2.js?v=1';
    script.dataset.vsCategoryV2 = '1';
    script.onload = function () {
      if (document.querySelector('script[data-vs-category-v2-post]')) return;
      const post = document.createElement('script');
      post.src = '/components/category-v2-post.js?v=1';
      post.dataset.vsCategoryV2Post = '1';
      document.body.appendChild(post);
    };
    document.body.appendChild(script);
  }

  if (!document.getElementById('vs-fontlink')) {
    const font = document.createElement('link');
    font.id = 'vs-fontlink';
    font.rel = 'stylesheet';
    font.href = 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@600;700;800&family=Inter:wght@400;500;600;700&display=swap';
    document.head.appendChild(font);
  }

  function boot() {
    mountFooter();
    loadPageEnhancements();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
/* Selected from GA4 active show-page views, Nov 9–Dec 8, 2026. Review monthly. */
(() => {
  'use strict';
  const paths = new Set(["/shows/adult/aussie-heat/", "/shows/adult/x-burlesque/", "/shows/adult/atomic-saloon/", "/shows/magic/mat-franco/", "/shows/adult/rouge/"]);
  const label = "Spike's Hot List";
  const explanation = "One of the five most-viewed show pages on Vegas Sidekick over the last 30 days. No paid placement.";
  const clean = (path) => path.replace(/\/index\.html$/, '/').replace(/\/?$/, '/');
  const icon = '<svg aria-hidden="true" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c2 5-2 6 1 9 2-1 3-3 5-5 1 1 2 3 2 5a8 8 0 0 1-16 0c0-4 3-7 8-12z"/></svg>';
  let openButton, tip;
  function close(restoreFocus = false) {
    if (!openButton) return;
    const button = openButton;
    openButton = null;
    button.setAttribute('aria-expanded', 'false');
    button.removeAttribute('aria-controls');
    tip?.remove();
    tip = null;
    if (restoreFocus) button.focus();
  }
  function toggle(button) {
    const wasOpen = openButton === button;
    close();
    if (wasOpen) return;
    openButton = button;
    tip = document.createElement('div');
    tip.id = 'vs-spike-hot-list-popover';
    tip.className = 'vs-spike-hot-tip';
    tip.setAttribute('role', 'status');
    tip.textContent = explanation;
    button.setAttribute('aria-expanded', 'true');
    button.setAttribute('aria-controls', tip.id);
    document.body.appendChild(tip);
    const rect = button.getBoundingClientRect();
    tip.style.left = Math.max(8, Math.min(rect.left, innerWidth - tip.offsetWidth - 8)) + 'px';
    tip.style.top = (rect.bottom + tip.offsetHeight + 14 < innerHeight
      ? rect.bottom + 6 : Math.max(8, rect.top - tip.offsetHeight - 6)) + 'px';
  }
  function badge(kind, inLink = false) {
    const button = document.createElement(inLink ? 'span' : 'button');
    if (inLink) {
      button.setAttribute('role', 'button');
      button.tabIndex = 0;
    } else {
      button.type = 'button';
    }
    button.className = 'vs-spike-hot vs-spike-hot--' + kind;
    button.setAttribute('aria-expanded', 'false');
    button.innerHTML = icon;
    button.append(' ' + label);
    return button;
  }
  document.addEventListener('click', (event) => {
    const button = event.target.closest('.vs-spike-hot');
    if (!button) { close(); return; }
    event.preventDefault();
    event.stopPropagation();
    toggle(button);
  }, true);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') { close(true); return; }
    const embeddedButton = event.target.closest('.vs-spike-hot[role="button"]');
    if (embeddedButton && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      event.stopPropagation();
      toggle(embeddedButton);
    }
  }, true);
  window.addEventListener('resize', () => close());
  window.addEventListener('scroll', () => close(), true);

  if (paths.has(clean(location.pathname))) {
    const hero = document.querySelector('.hero-copy');
    const crumbs = hero?.querySelector('.crumbs');
    if (crumbs) crumbs.before(badge('hero'));
  }
  function markCards(root, selector) {
    for (const card of root.querySelectorAll(selector)) {
      if (card.querySelector('.vs-spike-hot')) continue;
      const link = card.matches('a[href]') ? card : card.querySelector('.card-name-link[href]');
      if (!link || !paths.has(clean(link.pathname))) continue;
      const venue = card.querySelector('.card-venue');
      if (venue) venue.after(badge('card', card === link));
    }
  }
  const grid = document.getElementById('show-grid');
  if (grid) {
    const mark = () => { if (openButton && !openButton.isConnected) close(); markCards(grid, '.show-card'); };
    mark();
    new MutationObserver(mark).observe(grid, {childList:true});
  }
  markCards(document, 'a.show-card[href]');
})();

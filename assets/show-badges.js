/* Vegas Sidekick badge registry. Edit assignments here only.
   Hot List: GA4 show-page views Nov 9–Dec 8, 2026; review monthly.
   Promotions: add a slug only after an actual approved paid placement. */
(function(){
'use strict';
if(window.VSBadges)return;
const defs={
 top:{label:"Kris' Top Pick",color:"#E7C77E",copy:"A personal favorite. No paid placement, just a genuine recommendation.",icon:"M3 6l4 4 5-7 5 7 4-4-2 12H5z M5 21h14",slugs:["carrot-top","absinthe","vegas-the-show","rouge","mac-king","zombie-burlesque"]},
 pick:{label:"Sidekick Pick",color:"#D9F36B",copy:"A show we're happy to recommend. Some selections may be part of a disclosed promotion.",icon:"M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z",slugs:["tape-face","steve-falcons-comedy-hypnosis-hour","brad-garretts-comedy-club","la-comedy-club","colin-cloud","australian-bee-gees","donny-osmond","empire-strips-back"]},
 hot:{label:"Spike's Hot List",color:"#F9B08A",copy:"One of the five most-viewed show pages on Vegas Sidekick over the last 30 days. No paid placement.",icon:"M12 3c2 5-2 6 1 9 2-1 3-3 5-5 1 1 2 3 2 5a8 8 0 0 1-16 0c0-4 3-7 8-12z",slugs:["aussie-heat","x-burlesque","atomic-saloon","mat-franco","rouge"]},
 favorite:{label:"Vegas Favorite",color:"#C8DDF4",copy:"A Vegas staple with a reputation for keeping audiences coming back.",icon:"M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z",slugs:["penn-and-teller","mystere","o","blue-man-group","fantasy","thunder-from-down-under","jabbawockeez","piff-the-magic-dragon","barry-manilow"]},
 gem:{label:"Hidden Gem",color:"#DCD0F2",copy:"A little under the radar, but absolutely worth checking out.",icon:"M3 9l4-6h10l4 6-9 12z M3 9h18 M7 3l5 18 5-18",slugs:["all-motown","the-mentalist","aussie-heat","all-shook-up"]},
 hype:{label:"Worth the Hype",color:"#F1D4DF",copy:"You've probably heard about it. There's a good reason for that.",icon:"M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z M20 2v4 M18 4h4",slugs:["absinthe","michael-jackson-one","ka","atomic-saloon","mat-franco"]}
};
const promotions=new Set([]);
const keys=slug=>Object.keys(defs).filter(k=>defs[k].slugs.includes(slug));
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function html(slug,kind='card',inLink=false){
 const assigned=keys(slug);if(!assigned.length&&!promotions.has(slug))return '';
 const tag=inLink?'span':'button', attrs=inLink?' role="button" tabindex="0"':' type="button"';
 return '<div class="vs-badge-group vs-badge-group--'+kind+'">'+assigned.map(k=>{const d=defs[k];return '<'+tag+attrs+' class="vs-badge" data-vs-badge="'+k+'" style="--vs-badge-color:'+d.color+'" aria-expanded="false" aria-label="'+escape(d.label+' explanation')+'"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+d.icon+'"/></svg><span>'+escape(d.label)+'</span></'+tag+'>';}).join('')+(promotions.has(slug)?'<span class="vs-promoted">Paid promotional placement</span>':'')+'</div>';
}
const labels=slug=>[...keys(slug).map(k=>defs[k].label),...(promotions.has(slug)?['Paid promotional placement']:[])].join(' · ')||'—';
window.VSBadges={html,labels};
let opened,tip;
function close(restore=false){if(!opened)return;const b=opened;opened=null;b.setAttribute('aria-expanded','false');b.removeAttribute('aria-controls');tip?.remove();tip=null;if(restore&&b.isConnected)b.focus();}
function toggle(b){const same=opened===b;close();if(same)return;const d=defs[b.dataset.vsBadge];if(!d)return;opened=b;tip=document.createElement('div');tip.id='vs-badge-popover';tip.className='vs-badge-tip';tip.setAttribute('role','status');tip.textContent=d.copy;b.setAttribute('aria-expanded','true');b.setAttribute('aria-controls',tip.id);document.body.append(tip);const r=b.getBoundingClientRect();tip.style.left=Math.max(8,Math.min(r.left,innerWidth-tip.offsetWidth-8))+'px';tip.style.top=(r.bottom+tip.offsetHeight+8<innerHeight?r.bottom+6:Math.max(8,r.top-tip.offsetHeight-6))+'px';}
document.addEventListener('click',e=>{const b=e.target.closest('.vs-badge');if(!b){close();return;}e.preventDefault();e.stopPropagation();toggle(b);},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){close(true);return;}const b=e.target.closest('.vs-badge[role="button"]');if(b&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopPropagation();toggle(b);}},true);
addEventListener('resize',()=>close());addEventListener('scroll',()=>close(),true);
function slugOf(path){return path.match(/^\/shows\/[^/]+\/([^/]+)(?:\/index\.html|\/)?$/)?.[1];}
function markCards(){if(opened&&!opened.isConnected)close();for(const card of document.querySelectorAll('a.show-card[href],.deal-card')){if(card.querySelector('.vs-badge-group'))continue;const link=card.matches('a')?card:card.querySelector('a[href^="/shows/"]');const slug=link&&slugOf(link.pathname);if(!slug||(!keys(slug).length&&!promotions.has(slug)))continue;const venue=card.querySelector('.card-venue,.deal-venue');const body=card.querySelector('.card-body,.deal-body')||card;if(venue)venue.insertAdjacentHTML('afterend',html(slug,'card',link.contains(body)||card.matches('a')));else body.insertAdjacentHTML('afterbegin',html(slug,'card',link.contains(body)||card.matches('a')));}}
function init(){
 const slug=slugOf(location.pathname),hero=document.querySelector('.hero-copy');
 if(slug&&hero&&(keys(slug).length||promotions.has(slug))){hero.insertAdjacentHTML('afterbegin',html(slug,'hero'));const bar=document.querySelector('.mobile-bar');if(bar){bar.insertAdjacentHTML('afterbegin',html(slug,'sticky'));const group=bar.querySelector('.vs-badge-group--sticky');const h=hero.querySelector('.vs-badge-group--hero');function sync(){const visible=innerWidth<=800&&h.getBoundingClientRect().bottom<=(document.getElementById('vs-nav')?.getBoundingClientRect().bottom||72);bar.classList.toggle('vs-badge-sticky-visible',visible);document.body.classList.toggle('vs-badge-sticky-active',visible);if(!visible&&opened&&group.contains(opened))close();}addEventListener('scroll',sync,{passive:true});addEventListener('resize',sync);sync();}}
 markCards();const root=document.querySelector('main')||document.body;new MutationObserver(records=>{if(records.some(r=>r.addedNodes.length||r.removedNodes.length))markCards();}).observe(root,{childList:true,subtree:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
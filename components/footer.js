// Vegas Sidekick — Shared Footer Loader v35
// Keeps the approved footer implementation in footer-core.js,
// loads canonical show runtime only on individual show pages,
// and loads the isolated Walk the Strip spectacle layer only on its game route.
(function(){
  'use strict';
  function add(src, marker){
    if(marker && document.querySelector('script['+marker+']')) return;
    var s=document.createElement('script');
    s.src=src;
    s.async=false;
    if(marker) s.setAttribute(marker,'1');
    document.body.appendChild(s);
  }
  function addStyle(href, marker){
    if(marker && document.querySelector('link['+marker+']')) return;
    var l=document.createElement('link');
    l.rel='stylesheet';
    l.href=href;
    if(marker) l.setAttribute(marker,'1');
    document.head.appendChild(l);
  }
  addStyle('/assets/site-polish.css?v=4','data-vs-site-polish');
  add('/assets/site-polish.js?v=5','data-vs-site-polish-script');
  add('/components/footer-core.js?v=24','data-vs-footer-core');
  // Automatically mount the approved strip only on discovery and editorial routes.
  function mountTonightStrip(){
    var route=location.pathname.replace(/\/index\.html$/,'/').replace(/\/?$/,'/');
    var shopping=/^\/shows\/(?:deals\/|adult\/|cirque\/|comedy\/|family\/|magic\/|music\/|spectaculars\/)?$/.test(route);
    var venue=/^\/venues\/(?:[^/]+\/)?$/.test(route);
    var index=/^\/sidekick-index\/(?:[^/]+\/)?$/.test(route);
    var guide=/^\/guides\/(?:[^/]+\/)?$/.test(route);
    var dispatch=/^\/news\/(?:[^/]+\/)?$/.test(route);
    var search=route==='/search/';
    var notFound=document.body.hasAttribute('data-vs-not-found')||location.pathname==='/404.html';
    var product=/^\/shows\/(?:adult|cirque|comedy|family|magic|music|spectaculars)\/[^/]+\/$/.test(route);
    if(!(shopping||venue||index||guide||dispatch||product||search||notFound)||document.querySelector('[data-vs-tonight-strip]'))return;
    var footer=document.getElementById('vs-footer');if(!footer)return;
    var shell=document.createElement('section');shell.className='vst-shell';shell.setAttribute('aria-label','Shows tonight');
    var rail=document.createElement('div');rail.className='vst'+(index||guide||dispatch||product||search||notFound?' vst-small':'');rail.setAttribute('data-vs-tonight-strip','');rail.setAttribute('data-vst-autoscroll','');
    shell.appendChild(rail);
    var hero=(shopping||route==='/venues/')&&document.querySelector('section.cat-hero,section.hero,header.hero');
    if(notFound){var errorHero=document.querySelector('main .hero');if(errorHero)errorHero.after(shell);else footer.before(shell);}
    else if(search){var empty=document.getElementById('empty');var main=document.querySelector('main');function position(){if(empty&&empty.classList.contains('show')){if(shell.previousElementSibling!==empty)empty.after(shell);}else if(main){if(shell.parentNode!==main||shell!==main.lastElementChild)main.appendChild(shell);}else footer.before(shell);}position();if(empty)new MutationObserver(position).observe(empty,{attributes:true,attributeFilter:['class']});}
    else if(hero)hero.insertAdjacentElement('afterend',shell);
    else footer.before(shell);
    // Keep an actual link available even if the data request fails.
    var fallback=document.createElement('a');fallback.href='/shows/tonight/';fallback.textContent='See More Shows Tonight →';rail.appendChild(fallback);
    addStyle('/assets/tonight-strip.css?v=3','data-vs-tonight-style');
    function start(){if(!Array.isArray(window.VS_SHOWS))return;if(product&&!notFound&&!window.VS_SHOWS.some(function(show){return show.url===route;})){shell.remove();return;}fallback.remove();add('/assets/tonight-strip.js?v=5','data-vs-tonight-script');}
    if(Array.isArray(window.VS_SHOWS))start();else{var catalog=document.createElement('script');catalog.src='/components/search-data.js';catalog.onload=start;document.body.appendChild(catalog);}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mountTonightStrip,{once:true});else mountTonightStrip();

  if(/^\/shows\/(adult|cirque|comedy|family|magic|music|spectaculars)\/[^/]+\/?$/.test(location.pathname)){
    if(!document.querySelector('link[href*="/assets/show-badges.css"]'))addStyle('/assets/show-badges.css?v=1','data-vs-show-badges-style');
    if(!document.querySelector('script[src*="/assets/show-badges.js"]'))add('/assets/show-badges.js?v=1','data-vs-show-badges-script');
    addStyle('/assets/show-video.css?v=4','data-vs-show-video-style');
    add('/assets/show-video.js?v=4','data-vs-show-video-script');
    add('/components/show-canonical-runtime.js?v=3','data-vs-show-runtime');
    addStyle('/assets/booking-reassurance.css?v=1','data-vs-booking-reassurance-style');
    add('/assets/booking-reassurance.js?v=1','data-vs-booking-reassurance-script');
  }
  if(/^\/play\/walk-the-strip\/?$/.test(location.pathname)){
    // The legacy game is still preserved in the page as a fallback/core reference.
    // Suppress its first RAF registration so it does not burn CPU drawing a detached canvas.
    var nativeRAF=window.requestAnimationFrame;
    window.requestAnimationFrame=function(){ return 0; };
    add('/play/walk-the-strip/v2-shim.js?v=1','data-vs-walk-strip-shim');
    add('/play/walk-the-strip/v2.js?v=2','data-vs-walk-strip-v2');
    document.addEventListener('DOMContentLoaded',function(){ window.requestAnimationFrame=nativeRAF; },{once:true});
  }
})();
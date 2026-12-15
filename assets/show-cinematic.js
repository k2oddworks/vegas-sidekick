(function(){
 if(!document.querySelector('.hero.ct-cinematic'))return;
 const nav=document.querySelector('.subnav'),rail=nav&&nav.querySelector('.wrap');if(!rail)return;
 const pairs=Array.from(rail.querySelectorAll('a[href^="#"]')).map(a=>({a,section:document.getElementById(a.hash.slice(1))})).filter(x=>x.section).sort((a,b)=>a.section.compareDocumentPosition(b.section)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1);
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');let active=null,queued=false,manualUntil=0;
 function headerHeight(){const h=document.getElementById('vs-nav');return h?Math.max(0,h.getBoundingClientRect().bottom):0}
 function offset(){return headerHeight()+nav.getBoundingClientRect().height+12}
 function activate(next){if(!next)return;const changed=active!==next;active=next;for(const p of pairs){const on=p===next;p.a.classList.toggle('active',on);p.a.classList.toggle('is-active',on);if(on)p.a.setAttribute('aria-current','location');else p.a.removeAttribute('aria-current');}if(changed&&Date.now()>manualUntil){const r=rail.getBoundingClientRect(),b=next.a.getBoundingClientRect();if(b.left<r.left+8||b.right>r.right-8){rail.scrollTo({left:rail.scrollLeft+b.left-r.left-(rail.clientWidth-b.width)/2,behavior:reduce.matches?'auto':'smooth'});}}}
 function sync(){queued=false;const gap=offset();const padding=parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)||0;document.documentElement.style.setProperty('--ct-section-offset',Math.max(0,gap-padding)+'px');let next=pairs[0];for(const p of pairs){if(p.section.getBoundingClientRect().top<=gap+25)next=p;else break;}activate(next)}
 function schedule(){if(!queued){queued=true;requestAnimationFrame(sync)}}
 rail.addEventListener('touchstart',()=>{manualUntil=Date.now()+1000},{passive:true});
 rail.addEventListener('pointerdown',()=>{manualUntil=Date.now()+1000},{passive:true});
 rail.addEventListener('click',e=>{const a=e.target.closest('a');const p=pairs.find(x=>x.a===a);if(p){manualUntil=0;activate(p);}});
 addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});addEventListener('load',schedule);if(typeof ResizeObserver!=='undefined'){const ro=new ResizeObserver(schedule);ro.observe(nav);const h=document.getElementById('vs-header');if(h)ro.observe(h)}schedule();
})();

/* Vegas-local show finder. Weekly schedules are not live performance inventory. */
(function(){
'use strict';
const zone='America/Los_Angeles';
const fmt=new Intl.DateTimeFormat('en-US',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',weekday:'long',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const dayFormat=new Intl.DateTimeFormat('en-US',{timeZone:'UTC',weekday:'long',month:'long',day:'numeric',year:'numeric'});
function vegasClock(now,offset){
 const p=Object.fromEntries(fmt.formatToParts(now).map(x=>[x.type,x.value]));
 const date=new Date(Date.UTC(+p.year,+p.month-1,+p.day+offset));
 return {weekday:new Intl.DateTimeFormat('en-US',{timeZone:'UTC',weekday:'long'}).format(date),label:dayFormat.format(date),minute:offset? -1 : +p.hour*60 + +p.minute};
}
function parseTime(value){const m=String(value).trim().match(/^(1[0-2]|[1-9])(?::([0-5][0-9]))?\s*(AM|PM)$/i);return m?(+m[1]%12)*60+(+m[2]||0)+(m[3].toUpperCase()==='PM'?720:0):null;}
function classify(r,clock){const d=r.spotlight||{},days=d.schedule_days||{};if(!Object.keys(days).length)return {kind:'uncertain',times:[]}; if(!Object.prototype.hasOwnProperty.call(days,clock.weekday))return {kind:'regular',times:[]}; if(r.price_source==='Sin City Seats'||r.verification!=='verified_spotlight'||d.schedule_variable!==false)return {kind:'uncertain',times:[]};const raw=days[clock.weekday]||[];if(!Array.isArray(raw))return {kind:'uncertain',times:[]};const parsed=raw.map(label=>({label,minute:parseTime(label)}));if(parsed.some(t=>t.minute===null))return {kind:'uncertain',times:[]};return {kind:'regular',times:parsed.filter(t=>t.minute>clock.minute).sort((a,b)=>a.minute-b.minute)};}
function matchesTime(t,filter){return !filter||filter==='day'&&t.minute<1080||filter==='evening'&&t.minute>=1080&&t.minute<1260||filter==='late'&&t.minute>=1260;}
function money(value){return new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:Number.isInteger(value)?0:2,maximumFractionDigits:2}).format(value);}
if(typeof module!=='undefined'&&module.exports){module.exports={vegasClock,parseTime,classify,matchesTime};return;}
const $=id=>document.getElementById(id);let records=[],offset=0,loaded=false;
const catalog=new Map((Array.isArray(window.VS_SHOWS)?window.VS_SHOWS:[]).map(x=>[x.url,x]));
function el(tag,txt,cls){const x=document.createElement(tag);if(txt!==null)x.textContent=txt;if(cls)x.className=cls;return x;}
function link(label,href,cls){const a=el('a',label,cls);a.href=href;return a;}
function card(r,c,classification){const a=el('article',null,'show'),art=link('',r.page_path,'art'),im=el('img',null);im.src=c.img;im.alt=c.name;im.loading='lazy';art.append(im);const d=el('div',null,'details'),h=el('h3',null);h.append(link(c.name,r.page_path));d.append(h,el('div',[c.venue,c.cat,r.age_summary].filter(Boolean).join(' · '),'meta'),el('div',classification.kind==='regular'?'Usual times: '+classification.times.map(x=>x.label).join(' · '):'Check performance dates','schedule'));if(Number.isFinite(r.our_price)&&r.our_price>0)d.append(el('div','From '+money(r.our_price),'price'));const book=link('Check Dates & Tickets →',r.page_path+'#showtimes','primary');book.addEventListener('click',()=>{if(typeof window.gtag==='function')window.gtag('event','tonight_show_check',{show:r.slug,selected_day:offset?'tomorrow':'today',booking_source:r.price_source||'Spotlight'});});d.append(book,link('Show details & seating',r.page_path,'secondary'));a.append(art,d);return a;}
function render(){const clock=vegasClock(new Date(),offset);$('vegas-date').textContent=clock.label+' · Las Vegas time';$('regular-heading').textContent=offset?'Tomorrow’s shows':'Tonight’s shows';if(!loaded)return;const regular=[],uncertain=[];for(const r of records){const c=catalog.get(r.page_path);if(!c)continue;const x=classify(r,clock);if(x.kind==='uncertain')uncertain.push([r,c,x]);else if(x.times.length)regular.push([r,c,x]);}regular.sort((a,b)=>a[2].times[0].minute-b[2].times[0].minute||a[1].name.localeCompare(b[1].name));uncertain.sort((a,b)=>a[1].name.localeCompare(b[1].name));$('regular-grid').replaceChildren(...regular.concat(uncertain).map(x=>card(...x)));$('regular-empty').hidden=!!(regular.length+uncertain.length);$('finder-status').textContent='';$('finder-status').hidden=true;}
for(const [id,n] of [['today',0],['tomorrow',1]])$(id).addEventListener('click',()=>{offset=n;$('today').setAttribute('aria-pressed',String(!n));$('tomorrow').setAttribute('aria-pressed',String(!!n));render();});render();
fetch('/data/show-database.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('catalog');return r.json();}).then(data=>{if(!Array.isArray(data.records)||!catalog.size)throw Error('catalog');records=data.records.filter(r=>r.status==='active'&&typeof r.page_path==='string'&&/^\/shows\/[^/]+\/[^/]+\/$/.test(r.page_path));loaded=true;render();}).catch(()=>{$('finder-status').textContent='Show finder temporarily unavailable. Use the individual show links below to check dates.';$('regular-section').hidden=true;});
setInterval(render,30000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)render();});
})();

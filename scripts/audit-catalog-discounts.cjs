// Exercise the actual browser discount function and All Shows filter without a browser dependency.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const db=JSON.parse(fs.readFileSync('data/show-database.json','utf8'));
const html=fs.readFileSync('shows/index.html','utf8');
const deals=fs.readFileSync('shows/deals/index.html','utf8');
const source=fs.readFileSync('assets/catalog-savings.js','utf8');
const now=Date.now();
const expected=db.records.filter(r=>r.status==='active'&&Number.isFinite(r.our_price)&&Number.isFinite(r.regular_price)&&r.regular_price-r.our_price>=db.deal_threshold_dollars&&(r.regular_price-r.our_price<20||(/^\d{4}-\d{2}-\d{2}$/.test(r.price_source_last_checked_on)&&Math.floor((now-Date.parse(r.price_source_last_checked_on+'T00:00:00Z'))/86400000)>=0&&Math.floor((now-Date.parse(r.price_source_last_checked_on+'T00:00:00Z'))/86400000)<=30)));
(async()=>{
 let fetches=0,click,rendered=[];
 const button={disabled:true,lastElementChild:{},setAttribute(){},addEventListener(type,fn){assert.equal(type,'click');click=fn}};
 const helper={};
 const ctx=vm.createContext({window:{},document:{querySelectorAll:()=>[],querySelector:()=>null,getElementById:id=>id==='discount-only'?button:helper},fetch:async()=>{fetches++;return{ok:true,json:async()=>db}},console});
 vm.runInContext(source,ctx);
 await ctx.window.vsCatalogSavings.ready;
 const data=html.slice(html.indexOf('const SHOWS ='),html.indexOf('const CAT_LABELS'));
 const filter=html.slice(html.indexOf('function getFiltered()'),html.indexOf('function renderGrid()'));
 // The code uses literal newlines; isolate the initializer by its closing marker.
 const realInit=html.match(/\(function initVerifiedDiscounts\(\) \{[\s\S]*?\n\}\)\(\);/)[0];
 ctx.capture=x=>{rendered=Array.from(x)};
 vm.runInContext(data+"\nlet sort='order',catFilter='all',query='',discountsOnly=false,verifiedDiscounts=null;\n"+filter+"\nfunction renderGrid(){capture(getFiltered().map(x=>x.slug))}\n"+realInit,ctx);
 await Promise.resolve();await Promise.resolve();
 assert.equal(button.disabled,false);assert.equal(fetches,1);assert.equal(typeof click,'function');click();
 assert.deepEqual(rendered.slice().sort(),expected.map(r=>r.slug).sort());
 for(const slug of rendered)assert.ok(ctx.window.vsCatalogSavings.dealFor(slug));
 assert.ok(!rendered.includes('steve-falcons-comedy-hypnosis-hour'));
 const staticPaths=[...deals.matchAll(/<article class="deal-card[^"]*" data-save="\d+"><a href="([^"]+)">/g)].map(m=>m[1]);
 assert.equal(new Set(staticPaths).size,staticPaths.length);
 for(const r of expected)assert.ok(staticPaths.includes(r.page_path),r.slug+' missing on deals page');
 click();assert.equal(rendered.length,vm.runInContext('SHOWS.length',ctx));
 console.log('PASS: '+expected.length+' eligible deals; shared fetch, badges, toggle and deals-page coverage');
})().catch(err=>{console.error(err);process.exitCode=1});

#!/usr/bin/env node
'use strict';
// Run from any directory: node scripts/audit-guides.cjs
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const source = fs.readFileSync(path.join(root,'components/search-data.js'),'utf8');
const catalog = JSON.parse(source.match(/window\.VS_SHOWS\s*=\s*(\[[\s\S]*?\]);/)[1]);
const byUrl = new Map(catalog.map(x=>[x.url,x]));
const plain = s=>s.replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
const errors=[];
const dirs=fs.readdirSync(path.join(root,'guides'),{withFileTypes:true}).filter(x=>x.isDirectory());
for(const dir of dirs){
 const file=path.join(root,'guides',dir.name,'index.html');
 if(!fs.existsSync(file))continue;
 const s=fs.readFileSync(file,'utf8'), fail=m=>errors.push(dir.name+': '+m);
 const schemas=[];
 for(const m of s.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)){try{schemas.push(JSON.parse(m[1]));}catch(e){fail('Invalid JSON-LD: '+e.message);}}
 const ids=new Set([...s.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
 for(const m of s.matchAll(/href="#([^"]+)"/g))if(!ids.has(m[1]))fail('Missing anchor '+m[1]);
 const list=schemas.find(x=>x['@type']==='ItemList');
 if(!list){if(dir.name.startsWith('best-'))fail('Missing ItemList');continue;}
 const cards=[...s.matchAll(/<article\b[^>]*class="(?:card|rank-card)(?: [^"]*)?"[^>]*>[\s\S]*?<\/article>/g)];
 if(cards.length!==list.numberOfItems||cards.length!==list.itemListElement.length)fail('Rank count mismatch');
 const ranked=[];
 cards.forEach((m,i)=>{
  const u=m[0].match(/href="(\/shows\/[^"#]+\/)"/)?.[1],d=byUrl.get(u);
  const p=m[0].match(/class="price-badge"[^>]*>[\s\S]*?\$(\d+(?:\.\d+)?)/)?.[1];
  if(!d)fail('Show missing from catalog: '+u);
  else if(Number(p)!==d.price)fail('Card price mismatch: '+u);
  if(!list.itemListElement[i]?.url?.endsWith(u)||list.itemListElement[i]?.position!==i+1)fail('Rank order mismatch '+u);
  ranked.push(u);
 });
 const table=s.match(/<table\b[\s\S]*?<\/table>/)?.[0];
 if(!table)fail('Missing comparison table');
 else{
  const header=table.match(/<thead>[\s\S]*?<\/thead>/)?.[0]||'';
  const width=[...header.matchAll(/<th\b/g)].length;
  const rows=[...table.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/g)].slice(1);
  if(rows.length!==cards.length)fail('Comparison row count mismatch');
  rows.forEach((m,i)=>{
   const cells=[...m[1].matchAll(/<(td|th)\b[^>]*>([\s\S]*?)<\/\1>/g)];
   if(cells.length!==width)fail('Malformed table row '+(i+1));
   const u=m[1].match(/href="(\/shows\/[^"#]+\/)"/)?.[1],d=byUrl.get(u);
   if(u!==ranked[i]||!d)fail('Comparison order/catalog mismatch '+u);
   else if(!cells.some(c=>plain(c[2])==='$'+d.price))fail('Comparison price mismatch '+u);
  });
 }
 const faq=schemas.find(x=>x['@type']==='FAQPage');
 const visible=[...s.matchAll(/<div class="faq"><h3>([\s\S]*?)<\/h3><p>([\s\S]*?)<\/p>/g)].map(m=>[plain(m[1]),plain(m[2])]);
 if(!faq||faq.mainEntity.length!==visible.length||faq.mainEntity.some((x,i)=>plain(x.name)!==visible[i]?.[0]||plain(x.acceptedAnswer.text)!==visible[i]?.[1]))fail('FAQ schema differs from visible answers');
}
if(errors.length){console.error(errors.join('\n'));process.exitCode=1;}else console.log('Guide audit passed.');

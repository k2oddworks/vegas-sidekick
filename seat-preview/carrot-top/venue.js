// Optional per-show settings. The physical room is shared across productions.
const previewShow=window.seatSampleShow||{},isFantasy=previewShow.slug==='fantasy';
const reservedZone=s=>s.r<3?1:s.r<10?2:s.r<12?3:4
// Distances in meters. Chart coordinates in reference pixels. Physical dimensions estimated.
const spec={pitch:.565,eye:1.18,stage:.83,depth:5.2,halfWidth:7.8,bend:.037,performerZ:-.96,
 // row, count, center Z, riser, chart center Y, chart half-span, sag, category overrides inclusive
 rows:[
 ['A',18,2,0,958,207,46,1],['B',21,2.93,.14,913,242,52,1],['C',24,3.86,.33,862,273,66,1],
 ['D',32,5.36,.58,787,367,113,1,[1,3,5],[11,12,5],[19,22,5],[30,32,5]],
 ['E',31,6.3,.92,739,369,104,1],['F',32,7.24,1.28,691,387,108,2,[9,24,1]],
 ['G',32,8.18,1.66,644,399,106,2],['H',32,9.12,2.06,595,399,98,2],
 ['I',28,10.06,2.48,548,374,81,2],['J',29,11,2.92,499,350,68,3,[11,18,2]],
 ['K',28,11.94,3.38,450,354,67,3],['L',27,12.88,3.86,402,346,59,4,[1,2,3],[11,18,3],[26,27,3]],
 ['M',28,13.82,4.36,356,363,61,4]],wheel:[2,11,19,31]}
const palette=['','#29cc80','#ffa038','#ec8ccb','#6577fa','#92e7ff'],zone=n=>n===5?'ADA seating':'Zone '+n+' · Category '+' ABCD'[n]
const seats=spec.rows.flatMap(([row,count,z,y,cy,w,h,cat,...ranges],r)=>Array.from({length:count},(_,j)=>{
 const n=j+1,t=(2*j-count+1)/(count-1),a=Math.atan(2*h/w),x=-spec.pitch*(count-1)*Math.sin(a*t)/(2*a)
 return {row,n,id:row+n,r,x,y,z:z-spec.bend*x*x,angle:Math.atan(2*spec.bend*x),cat:ranges.find(([l,u])=>n>=l&&n<=u)?.[2]||cat,wheel:row==='D'&&spec.wheel.includes(n),cx:594+w*Math.sin(a*t)/Math.sin(a),cy:cy+h*(1-Math.cos(a*t))/(1-Math.cos(a)),tilt:a*t*180/Math.PI}
}))

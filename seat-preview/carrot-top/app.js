const icons={
 Overview:'M12 2 2 7v10l10 5 10-5V7L12 2M2 7l10 5 10-5M12 12v10',
 Chart:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 Seat:'M4 12V7a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v5M6 15v-3a2 2 0 1 0-4 0v5a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 1 0-4 0v3H6M5 19v2m14-2v2',
 Fullscreen:'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6',
 Reset:'M3 4v6h6M3 10a9 9 0 1 1 1 7',In:'M5 12h14m-7-7v14',Out:'M5 12h14',Back:'M15 5l-7 7 7 7',Next:'M9 5l7 7-7 7'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
const el=id=>$('#'+id),map=el('map'),panel=el('panel'),tip=el('tip'),nav=$('nav'),tools=el('zoomTools'),audienceToggle=el('audienceToggle'),spikeMessage=el('spikeMessage')
let mode=renderer?'Overview':'Chart',A=seats.find(s=>s.id===(previewShow.defaultSeat||'B11'))||seats[0],chosen=false,audience=true,hover=null,Wd,Ht,mobile,short,zoom=1,yaw=.29,pitch=.66,panX=0,panY=0,drag=false,tween,dirty=true,ratio=1.5,spikeBounce=0
const camera=new T.PerspectiveCamera(40,1,.03,150),ray=new T.Raycaster(),modes=['Overview','Chart','Seat'],names=['Explore theater','Seating chart','View from seat'],reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
function button(p,name,k,fn,txt=''){let b=document.createElement('button');b.type='button';p.append(b);b.title=name;b.ariaLabel=name;b.innerHTML=icon(k)+txt;b.onclick=fn;return b}
el('full').innerHTML=icon('Fullscreen')
el('full').onclick=async()=>{try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch{document.body.classList.toggle('expand');resize()}}
document.addEventListener('fullscreenchange',resize)
function hideSpike(){spikeMessage.hidden=true}
spikeMessage.querySelector('button').onclick=hideSpike
const spikeLines=previewShow.spikeLines||['You found me. Now find yourself a good seat.','Don’t tell Carrot Top I’m here.','I’m technically a standing-room-only kind of guy.','Best seat in the house? That’s what we’re here to find out.']
let lastLine=-1
function foundSpike(e){
 lastLine=lastLine<0?0:(lastLine+1+Math.floor(Math.random()*(spikeLines.length-1)))%spikeLines.length
 el('spikeText').textContent=spikeLines[lastLine]
 spikeMessage.hidden=false
 const r=$('main').getBoundingClientRect(),w=spikeMessage.offsetWidth,h=spikeMessage.offsetHeight
 spikeMessage.style.left=Math.max(12,Math.min(Wd-w-12,e.clientX-r.left-w/2))+'px'
 spikeMessage.style.top=Math.max(8,Math.min(Ht-h-120,e.clientY-r.top-h-10))+'px'
 if(!reducedMotion.matches)spikeBounce=performance.now()
 dirty=true
}
function reset(){zoom=1;yaw=mode==='Overview'?.29:0;pitch=mode==='Overview'?.66:0;panX=panY=0;tween=null;hideSpike();dirty=true;chartZoom()}
function go(m,s){
 const fly=renderer&&s&&mode==='Overview'&&m==='Seat'&&!reducedMotion.matches
 const from=fly?{time:performance.now(),pos:camera.position.clone(),q:camera.quaternion.clone(),f:camera.fov}:null
 if(s){A=s;chosen=true;trackPreview('seat_preview_select',{seat_id:A.id})}
 mode=renderer?m:'Chart';reset();if(from)tween=from;ui()
}
function selectSeat(s){go('Seat',s)}
const sectionName=s=>isFantasy?'Reserved '+reservedZone(s):''
const sectionColors=['','#ff2e7e','#7c3aed','#0fb5c9','#159b8c']
function selector(s,parent=panel){
 const wrap=document.createElement('div');wrap.className='line';parent.append(wrap)
 function select(list,v,label,fn){let a=document.createElement('select');a.ariaLabel=label;for(let n of list)a.add(new Option(label+' '+n,n,false,n===v));a.onchange=()=>fn(a.value);wrap.append(a)}
 select(spec.rows.map(r=>r[0]),s.row,'Row',r=>selectSeat(seats.filter(t=>t.row===r).slice(0,s.n).at(-1)))
 select(seats.filter(t=>t.row===s.row).map(t=>t.n),s.n,'Seat',n=>selectSeat(seats.find(t=>t.id===s.row+n)))
 if(s.wheel){const info=document.createElement('span');info.className='seat-position';info.textContent='ADA';wrap.append(info)}
}
function adjacent(offset){selectSeat(seats[(seats.indexOf(A)+seats.length+offset)%seats.length])}
audienceToggle.onclick=()=>{audience=!audience;ui()}
for(let k of [1,-1])button(tools,k>0?'Zoom in':'Zoom out',k>0?'In':'Out',()=>magnify(1.22**k))
button(tools,'Reset camera','Reset',reset)
function ui(){
 hover=null;dirty=true;tip.hidden=true;hideSpike()
 const chartMode=mode==='Chart';map.toggleAttribute('hidden',!chartMode);canvas.hidden=chartMode
 el('intro').hidden=mode==='Seat'
 if(renderer)el('intro').innerHTML=mode==='Chart'
  ?'<label>2D SEATING CHART</label><h1>Choose a seat.</h1><p>Tap a seat to see its 3D view. Zoom in for a closer look.</p>'
  :'<label>3D SEAT PREVIEW · BETA</label><h1>Select a seat.<br><span>See the view.</span></h1><p>Tap a seat or use the seating chart.</p>'
 audienceToggle.hidden=mode==='Chart'
 audienceToggle.setAttribute('aria-pressed',String(audience))
 audienceToggle.querySelector('span:last-child').textContent=audience?'Audience on':'Audience off'
 nav.replaceChildren();modes.forEach((m,i)=>{let b=button(nav,names[i],m,()=>{if(mode!==m)go(m)},names[i]);b.classList.toggle('on',m===mode);b.setAttribute('aria-pressed',String(m===mode))})
 panel.replaceChildren();panel.hidden=mode==='Overview'||(mode==='Chart'&&!!renderer)
 const seatMode=mode==='Seat';panel.classList.toggle('seat-mode',seatMode)
 const zoneLabel=el('seatZone');if(zoneLabel){zoneLabel.hidden=panel.hidden;zoneLabel.textContent=sectionName(A);zoneLabel.classList.toggle('seat-mode',seatMode)}
 const legend=el('sectionLegend');if(legend)legend.hidden=!chartMode
 if(!panel.hidden){
  const controls=document.createElement('div');controls.className='seat-controls';panel.append(controls)
  button(controls,'Previous seat','Back',()=>adjacent(-1));selector(A,controls);button(controls,'Next seat','Next',()=>adjacent(1))
  if(seatMode){
   const primary=el('tickets'),link=document.createElement('a');link.id='seat-tickets';link.className='vs-ticket-primary seat-booking'
   link.href=primary.href;link.rel=primary.rel;link.target=primary.target;link.textContent='Check Ticket Availability ↗'
   link.addEventListener('click',()=>ticketClick('seat'));panel.append(link)
  }
 }
 if(chartMode)chart()
 recolor(chosen&&mode==='Overview'?A:null,null)
}
function chart(){
 map.innerHTML='<path fill="#343641" d="M126 1182L245 975 395 1101 Q594 990 794 1101 L943 975 1063 1182Z"/><g text-anchor="middle" fill="white" font-family="Arial"><text x="594" y="1147" font-size="38" font-weight="bold">STAGE</text>'+seats.map(s=>'<g transform="translate('+s.cx+' '+s.cy+') rotate('+s.tilt+')">'+(s.n===1||s.n===spec.rows[s.r][1]?'<text x="'+(s.n===1?-30:30)+'" y="7" font-size="21">'+s.row+'</text>':'')+'<g data-id="'+s.id+'"><rect x="-11" y="-13" width="22" height="26" rx="6" fill="'+(s===A&&chosen?'#cfff21':isFantasy?sectionColors[reservedZone(s)]:'#62566f')+'" stroke="'+(s===A&&chosen?'white':'none')+'" stroke-width="3"/><text y="5" font-size="13" font-weight="bold" fill="'+(s===A&&chosen?'#080913':isFantasy&&reservedZone(s)!==2?'#080913':'#fff')+'">'+(s.wheel?'♿':s.n)+'</text></g></g>').join('')+'</g>';chartZoom()
}
function chartZoom(){if(mode!=='Chart')return;let size=Math.max(1020,900*Wd/Math.max(100,Ht-(short?80:mobile?210:160)))/zoom
 map.setAttribute('viewBox',[594-size/2-panX*size/Wd,777-size*Ht/Wd*.5-panY*size/Wd+(short?25:mobile?15:56)*size/Wd,size,size*Ht/Wd].join(' '))}
function resize(){
 Wd=$('main').clientWidth;Ht=$('main').clientHeight;short=innerHeight<=540;mobile=Wd<=960||innerHeight<=640
 ratio=Math.min(devicePixelRatio,mobile?1.45:1.8);renderer?.setPixelRatio(ratio);renderer?.setSize(Wd,Ht,false);ui()
}
function magnify(k){zoom=T.MathUtils.clamp(zoom*k,.6,mode==='Chart'?6:2.8);hideSpike();dirty=true;chartZoom()}
function pose(cam,s,aspect){
 let focus=V(0,H+1.19,spec.performerZ),p=cam.position
 cam.aspect=aspect;cam.zoom=zoom;cam.fov=40
 if(mode==='Overview'){
  let target=V(0,3.35,5.3),dist=Math.max(21/(2*Math.tan(.349)),26/(2*Math.tan(.349)*aspect))
  if(short)dist*=1.19;else if(aspect<.8)dist*=.89
  p.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(dist).add(target);cam.lookAt(target)
  p.add(V(-panX,panY+(short?-1.1:mobile?-.45:-.8),0).applyQuaternion(cam.quaternion))
 }else{
  cam.fov=aspect<.85?69:55
  p.set(s.x,s.y+spec.eye,s.z)
  if(aspect<.8)focus.y-=.18
  cam.lookAt(focus);cam.rotation.reorder('YXZ');cam.rotation.y+=yaw;cam.rotation.x=T.MathUtils.clamp(cam.rotation.x+pitch,-1.52,1.52)
 }
 cam.updateProjectionMatrix()
}
function frame(){
 requestAnimationFrame(frame);if(!dirty||!renderer||mode==='Chart')return
 dirty=false;let start=performance.now(),inside=mode==='Seat'
 scene.background=inside?new T.Color(0x080610):null;roof.visible=walls.visible=inside&&!tween;crowd.visible=audience
 spike.visible=!inside||A!==spikeSeat
 if(spikeBounce){const t=Math.min(1,(start-spikeBounce)/650);spike.position.y=spikeSeat.y+.1*Math.sin(Math.PI*t);if(t<1)dirty=true;else spikeBounce=0}
 else spike.position.y=spikeSeat.y
 if(audience)occupy(inside?A:null)
 pose(camera,A,Wd/Ht)
 if(tween){let t=Math.min(1,(start-tween.time)/850),u=t*t*(3-2*t)
  camera.position.lerp(tween.pos,1-u);camera.position.y+=Math.sin(t*Math.PI)*1.5;camera.quaternion.slerp(tween.q,1-u);camera.fov=T.MathUtils.lerp(tween.f,camera.fov,u);camera.updateProjectionMatrix();dirty=true;if(t>=1)tween=null
 }
 renderer.render(scene,camera)
 if(performance.now()-start>45&&ratio>1){ratio=1;renderer.setPixelRatio(1);dirty=true}
}
function hit(e){
 if(mode==='Chart'){
  let pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(map.getScreenCTM().inverse()),best,d=18
  for(let s of seats){let gap=Math.hypot(pt.x-s.cx,pt.y-s.cy);if(gap<d){best=s;d=gap}}
  return best
 }
 if(tween)return null
 let r=canvas.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-r.left)/Wd*2-1,y:1-2*(e.clientY-r.top)/Ht},camera)
 let objects=[...seatParts.slice(0,2),...(audience?people.slice(0,3):[]),...(spike.visible?[spikeHit]:[])]
 let h=ray.intersectObjects(objects,false)[0]
 if(h?.object===spikeHit)return 'spike'
 // The mascot is small on phones: give its visible flower a modest tap tolerance.
 if(mode==='Overview'&&spike.visible){
  const p=spike.localToWorld(V(0,1.18,-.04)).project(camera)
  if(p.z>=-1&&p.z<=1&&Math.hypot(e.clientX-r.left-(p.x+1)*Wd/2,e.clientY-r.top-(1-p.y)*Ht/2)<(mobile?9:6))return 'spike'
  if(h&&seats[h.instanceId]===spikeSeat)return 'spike'
 }
 return mode==='Overview'&&h?seats[h.instanceId]:null
}
function show(e){
 const hitResult=e&&hit(e),s=hitResult==='spike'?null:hitResult
 if(s!==hover){hover=s;recolor(chosen&&mode==='Overview'?A:null,s);dirty=true}
 tip.hidden=!s;canvas.style.cursor=hitResult?'pointer':'grab'
 if(s){tip.textContent=(isFantasy?sectionName(s)+' · ':'')+'Row '+s.row+' · Seat '+s.n+(s.wheel?' · ADA':'');tip.style.left=Math.max(0,Math.min(Wd-(isFantasy?242:154),e.clientX+12))+'px';tip.style.top=Math.max(0,e.clientY-$('main').getBoundingClientRect().top-42)+'px'}
}
let fingers=new Map,origin,pinch=()=>{let [a,b]=[...fingers.values()];return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
for(let surface of [canvas,map]){
 surface.oncontextmenu=e=>e.preventDefault()
 surface.onwheel=e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.0013))}
 surface.onpointerdown=e=>{surface.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e);origin=e;drag=fingers.size>1;show(null)}
 surface.onpointermove=e=>{
  let prev=fingers.get(e.pointerId);if(!prev){if(!fingers.size&&e.pointerType==='mouse')show(e);return}
  let d=fingers.size===2?pinch():0;fingers.set(e.pointerId,e)
  let x=e.clientX-prev.clientX,y=e.clientY-prev.clientY
  if(!drag&&Math.hypot(e.clientX-origin.clientX,e.clientY-origin.clientY)<4)return
  drag=true;tween=null;hideSpike();dirty=true
  if(d)magnify(pinch()/d)
  if(mode==='Chart'){panX+=x;panY+=y;chartZoom()}
  else if(mode==='Overview'&&(d||e.buttons===2||e.shiftKey)){panX+=x*.028/zoom;panY+=y*.028/zoom}
  else if(!d){yaw-=x*.006;pitch=T.MathUtils.clamp(pitch+y*.006,mode==='Overview'?.06:-1.25,1.54)}
 }
 surface.onpointerup=e=>{fingers.delete(e.pointerId);if(!drag){let s=hit(e);if(s==='spike')foundSpike(e);else if(s)selectSeat(s);else hideSpike()}}
 surface.onpointercancel=e=>{fingers.delete(e.pointerId);drag=true}
 surface.onpointerleave=()=>show(null)
}
onresize=resize;onkeydown=e=>{
 if(e.target.tagName==='SELECT')return
 if(e.key==='Escape'){if(!spikeMessage.hidden)hideSpike();else go(renderer?'Overview':'Chart')}
 if(mode==='Seat'&&e.key.startsWith('Arrow')){let k=['ArrowLeft','ArrowUp'].includes(e.key)?-1:1;adjacent(k)}
}
if(!renderer){document.body.classList.add('fallback');el('intro').innerHTML='<h1>Seating chart</h1><p>3D unavailable on this device. Select a row and seat to explore the chart.</p>'}
function ticketClick(placement){trackPreview('seat_preview_ticket_click',{view_mode:mode,seat_id:chosen||mode==='Seat'?A.id:'none',placement})}
el('tickets').addEventListener('click',()=>ticketClick('header'))
resize();frame()

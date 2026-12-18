const icons={
 Overview:'M12 2 2 7v10l10 5 10-5V7L12 2M2 7l10 5 10-5M12 12v10',
 Chart:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 Seat:'M4 12V7a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v5M6 15v-3a2 2 0 1 0-4 0v5a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 1 0-4 0v3H6M5 19v2m14-2v2',
 Side:'M2 20h20V4h-5v5h-5v5H7v4H2z',
 Stage:'M2 4h20v16H2zM9 4q0 6-4 9l2 7m8-16q0 6 4 9l-2 7M9 16h6',
 Compare:'M3 4h7v16H3zM14 4h7v16h-7z',Fullscreen:'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6',
 Audience:'M15 21v-2a6 6 0 0 0-12 0v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M17 4q6 4 0 7m1 3q4 1 4 7',
 Categories:'M3 12a9 9 0 1 1 15 7q-2 1-4-1t-3 2q0 3-4 0t-4-8M8 10h.4m3-3h.4m4 3h.4m-9 4h.4',
 Reset:'M3 4v6h6M3 10a9 9 0 1 1 1 7',In:'M5 12h14m-7-7v14',Out:'M5 12h14',Back:'M15 5l-7 7 7 7',Next:'M9 5l7 7-7 7'}
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
const el=id=>$('#'+id),map=el('map'),panel=el('panel'),tip=el('tip'),nav=$('nav'),tools=el('tools')
let mode='Overview',A=seats.find(s=>s.id==='B11'),B=seats.at(-1),index=0,chosen=false,audience=false,colors=true,hover=null,Wd,Ht,mobile,short,zoom=1,yaw=.29,pitch=.66,panX=0,panY=0,drag=false,tween,dirty=true,ratio=1.5
const camera=new T.PerspectiveCamera(40,1,.03,150),ray=new T.Raycaster(),modes=['Overview','Chart','Seat','Side','Stage'],names=['3D Overview','Seating Chart','View From Seat','Side Profile','Stage View'],tiny=['Overview','Chart','My seat','Side','Stage']
function button(p,name,k,fn,txt=''){let b=document.createElement('button');p.append(b);b.title=name;b.ariaLabel=name;b.innerHTML=icon(k)+txt;b.onclick=fn;return b}
for(let k of ['compare','full']){let name=k==='full'?'Fullscreen':'Compare';el(k).innerHTML=icon(name)+(k==='full'?'':'Compare');el(k).title=name;el(k).ariaLabel=name}
el('full').onclick=async()=>{try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch{document.body.classList.toggle('expand');resize()}}
let picking=false,first=null,section=6
function pickPair(){go('Chart');picking=true;first=null;ui()}
function selectSeat(s){
 if(!renderer){A=s;chosen=true;ui();el('intro').textContent='Row '+s.row+' · Seat '+s.n+' · '+zone(s.cat);return}if(!picking)return go('Seat',s)
 if(first===s){first=null;ui();return}
 if(!first){first=s;ui();return}
 A=first;B=s;chosen=true;go('Compare')
}
el('compare').onclick=()=>mode==='Chart'&&!picking?pickPair():go(mode==='Compare'?'Seat':'Compare')
el('legend').innerHTML='<label>SEATING</label>'+palette.slice(1).map((c,i)=>'<div><i style="--c:'+c+'"></i>'+(i===4?'ADA':'Zone '+(i+1)+'<b>Cat. '+'ABCD'[i]+'</b>')+'</div>').join('')
function reset(){zoom=1;yaw=mode==='Overview'?.29:0;pitch=mode==='Overview'?.66:0;panX=panY=0;tween=null;dirty=true;chartZoom()}
function go(m,s){
 picking=false;first=null;if(s)section=s.r;
 let fly=s&&['Overview','Chart'].includes(mode)&&m==='Seat'&&!matchMedia('(prefers-reduced-motion: reduce)').matches
 if(s){A=s;chosen=true}if(fly&&mode==='Chart'){mode='Overview';reset();pose(camera,A,Wd/Ht)}
 if(['Seat','Stage','Compare'].includes(m)!==['Seat','Stage','Compare'].includes(mode))colors=!['Seat','Stage','Compare'].includes(m);mode=renderer?m:'Chart';if(mode==='Compare'&&B===A)B=A===seats.at(-1)?seats[0]:seats.at(-1)
 if(mode==="Seat"&&s)trackPreview('seat_preview_select',{seat_id:A.id})
 if(mode==='Compare')trackPreview('seat_preview_compare',{seat_a:A.id,seat_b:B.id})
 index=0;reset();if(fly)tween={time:performance.now(),pos:camera.position.clone(),q:camera.quaternion.clone(),f:camera.fov}
 ui()
}
function selector(s,k){
 let wrap=document.createElement('div');wrap.className='line';panel.append(wrap)
 if(mode==='Compare'){let b=document.createElement('button');b.style.minWidth='36px';b.textContent=k?'B':'A';b.className=index===k?'on':'';b.onclick=()=>{index=k;dirty=true;ui()};wrap.append(b)}
 function choose(t){if(k)B=t;else A=t;if(A===B){if(k)A=s;else B=s}index=k;section=t.r;chosen=true;trackPreview('seat_preview_select',{seat_id:t.id});if(mode==='Compare')trackPreview('seat_preview_compare',{seat_a:A.id,seat_b:B.id});reset();ui()}
 function select(list,v,label,fn){let a=document.createElement('select');a.ariaLabel=label+' '+(k?'B':'A');for(let n of list)a.add(new Option((mode==='Seat'?label+' ':'')+n,n,false,n===v));a.onchange=()=>fn(a.value);wrap.append(a)}
 select(spec.rows.map(r=>r[0]),s.row,'Row',r=>choose(seats.filter(t=>t.row===r).slice(0,s.n).at(-1)))
 select(seats.filter(t=>t.row===s.row).map(t=>t.n),s.n,'Seat',n=>choose(seats.find(t=>t.id===s.row+n)))
 let info=document.createElement('div');info.innerHTML='<i style="--c:'+palette[s.cat]+'"></i>'+(mode==='Compare'?'':zone(s.cat));info.title=zone(s.cat);wrap.append(info)
}
let compact=false;function ui(){
 hover=null;dirty=true;tip.hidden=true;map.hidden=mode!=='Chart';map.toggleAttribute('hidden',map.hidden);canvas.hidden=!map.hidden
 el('intro').hidden=renderer&&mode!=='Overview';el('legend').hidden=!colors||!['Overview','Chart'].includes(mode)
 el('compare').classList.toggle('on',mode==='Compare');el('split').hidden=mode!=='Compare'||mobile
 nav.replaceChildren();modes.forEach((m,i)=>{let b=button(nav,names[i],m,()=>go(m),mobile?tiny[i]:names[i]);if(m===mode)b.className='on'})
 tools.replaceChildren();if(mobile){button(tools,compact?'Expand controls':'Collapse controls',compact?'Next':'Back',()=>{compact=!compact;ui()})};tools.classList.toggle('compact',compact&&mobile)
 if(mode!=='Chart'){button(tools,'Show audience','Audience',()=>{audience=!audience;ui()}).setAttribute('aria-pressed',audience)}
 button(tools,'Show seating categories','Categories',()=>{colors=!colors;ui()}).setAttribute('aria-pressed',colors)
 for(let k of [1,-1])button(tools,k>0?'Zoom in':'Zoom out',k>0?'In':'Out',()=>magnify(1.22**k))
 button(tools,'Reset camera','Reset',reset)
 panel.replaceChildren();panel.hidden=!['Compare','Seat'].includes(mode)
 if(mode==='Seat'){
 button(panel,'Previous seat','Back',()=>go('Seat',seats[(seats.indexOf(A)+seats.length-1)%seats.length]))
 selector(A,0);button(panel,'Next seat','Next',()=>go('Seat',seats[(seats.indexOf(A)+1)%seats.length]))
 }else if(mode==='Compare'){selector(A,0);selector(B,1)}
 panel.classList.toggle('pair',mode==='Compare')
 if(!panel.hidden){
 if(mode==='Compare'){let btn=document.createElement('button');btn.textContent='Pick two seats on chart';btn.onclick=pickPair;panel.append(btn)}
 }
 let pick=el('pick');pick.hidden=!picking;pick.replaceChildren()
 if(picking){pick.innerHTML=first?'<b>A · '+first.id+'</b> Tap a second seat':'Tap the first seat'
 let cancel=document.createElement('button');cancel.textContent='Cancel';cancel.onclick=()=>{picking=false;first=null;ui()};pick.append(cancel)}
 el('sectionInfo').hidden=mode!=='Side';el('tags').replaceChildren()
 if(mode==='Side')sideUI()
 if(!map.hidden)chart()
 recolor(chosen&&mode==='Overview'?A:null,colors,null)
}
function chart(){
 map.innerHTML='<path fill="#343641" d="M126 1182L245 975 395 1101 Q594 990 794 1101 L943 975 1063 1182Z"/><g text-anchor="middle" fill="white" font-family="Arial"><text x="594" y="1147" font-size="38" font-weight="bold">STAGE</text>'+seats.map(s=>'<g transform="translate('+s.cx+' '+s.cy+') rotate('+s.tilt+')">'+(s.n===1||s.n===spec.rows[s.r][1]?'<text x="'+(s.n===1?-30:30)+'" y="7" font-size="21">'+s.row+'</text>':'')+'<g data-id="'+s.id+'"><rect x="-11" y="-13" width="22" height="26" rx="6" fill="'+(s===first?'#d9ff23':colors?palette[s.cat]:'#756587')+'" stroke="'+((picking?s===first:s===A&&chosen)?'white':'none')+'" stroke-width="3"/><text y="5" font-size="13" font-weight="bold" fill="#080913">'+(s.wheel?'♿':s.n)+'</text></g></g>').join('')+'</g>';chartZoom()
}
function chartZoom(){if(mode!=='Chart')return;let size=Math.max(1020,900*Wd/(Ht-(short?80:mobile?210:160)))/zoom
 map.setAttribute('viewBox',[594-size/2-panX*size/Wd,777-size*Ht/Wd*.5-panY*size/Wd+(short?25:mobile?15:56)*size/Wd,size,size*Ht/Wd].join(' '))}
function resize(){
 Wd=$('main').clientWidth;Ht=$('main').clientHeight;short=innerHeight<=540;mobile=Wd<=960||innerHeight<=640
 ratio=Math.min(devicePixelRatio,mobile?1.45:1.8);renderer?.setPixelRatio(ratio);renderer?.setSize(Wd,Ht,false);ui()
}
function magnify(k){zoom=T.MathUtils.clamp(zoom*k,.6,mode==='Chart'?6:2.8);dirty=true;chartZoom()}
function pose(cam,s,aspect){
 let focus=V(0,H+1.19,spec.performerZ),p=cam.position
 cam.aspect=aspect;cam.zoom=zoom;cam.fov=40
 if(mode==='Overview'||mode==='Side'){
 let side=mode==='Side',a=side?1.57:yaw,b=side?0:pitch
 let target=V(0,3.35,5.3),dist=Math.max((side?18:21)/(2*Math.tan(.349)),(side?23:26)/(2*Math.tan(.349)*aspect))
 if(side&&aspect<1.2)dist=21.6/(2*Math.tan(.349)*aspect);else if(short)dist*=1.19;else if(aspect<.8)dist*=.89
 p.set(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)).multiplyScalar(dist).add(target);cam.lookAt(target)
 p.add(V(-panX,panY+(short?-1.1:mobile?-.45:-.8),0).applyQuaternion(cam.quaternion))
 }else{
 let st=mode==='Stage';cam.fov=st?72:aspect<.85?69:55
 if(st){p.set(0,H+1.66,spec.performerZ);focus.set(0,3.65,8)}
 else p.set(s.x,s.y+spec.eye,s.z)
 if(!st&&aspect<.8)focus.y-=.18;cam.lookAt(focus);cam.rotation.reorder('YXZ');cam.rotation.y+=yaw;cam.rotation.x=T.MathUtils.clamp(cam.rotation.x+pitch,-1.52,1.52)
 }
 cam.updateProjectionMatrix()
}
function sideUI(){
 const row=spec.rows[section],rise=row[3]
 el('sectionInfo').innerHTML='<b>Row '+row[0]+'</b> · Simulated sightline<small>Select a row to see its angle to the stage</small>'
 spec.rows.forEach(([name,n,z,y],i)=>{
 let b=document.createElement('button');b.textContent=name
 b.title='Row '+name;b.className=i===section?'on':''
 b.onclick=()=>{section=i;ui()};el('tags').append(b)
 })
}
function sideLabels(){
 const [,,,rise]=spec.rows[section]
 sight.children.forEach((o,i)=>o.visible=i===3)
 const line=sight.children[3]
 line.geometry.setFromPoints([V(.39,rise+spec.eye,spec.rows[section][2]),V(.39,H+1.65,spec.performerZ)]);line.computeLineDistances();line.frustumCulled=false
 camera.updateMatrixWorld()
 Array.from(el('tags').children).forEach((b,i)=>{
 let [,,z,y]=spec.rows[i],u=V(.4,y-.58,z).project(camera)
 const narrow=Wd<650&&!short,x=(u.x+1)*Wd/2,py=(1-u.y)*Ht/2
 let tx=short?Wd*(.79-i*.048):narrow?Wd*(12.5-i)/13:x,ty=short?Ht-88:narrow?Ht*.711:py+(mobile?18+i%2*34:23)
 b.style.left=tx+'px';b.style.top=ty+'px'
 b.style.setProperty('--angle',Math.atan2(x-tx,ty-py)+'rad');b.style.setProperty('--len',Math.max(0,Math.hypot(x-tx,py-ty)-15)+'px')
 })
}
function frame(){
 requestAnimationFrame(frame);if(!dirty||!renderer||mode==='Chart')return
 dirty=false;let start=performance.now(),dual=mode==='Compare'&&!mobile,w=dual?Wd/2:Wd
 renderer.clippingPlanes=mode==='Side'?[new T.Plane(V(-1,0,0),.46)]:[];sight.visible=mode==='Side';
 let inside=['Seat','Stage','Compare'].includes(mode)
 scene.background=inside?new T.Color(0x080610):null;roof.visible=walls.visible=inside&&!tween;actor.visible=mode!=='Stage';crowd.visible=audience
 renderer.setScissorTest(true)
 for(let k=0;k<(dual?2:1);k++){
 let s=mode==='Compare'&&(dual?k:index)?B:A
 if(audience)occupy(mode==='Stage'?null:s)
 pose(camera,s,w/Ht)
 if(tween){let t=Math.min(1,(start-tween.time)/850),u=t*t*(3-2*t)
 camera.position.lerp(tween.pos,1-u);camera.position.y+=Math.sin(t*Math.PI)*1.5;camera.quaternion.slerp(tween.q,1-u);camera.fov=T.MathUtils.lerp(tween.f,camera.fov,u);camera.updateProjectionMatrix();dirty=true;if(t>=1)tween=null}
 if(mode==='Side')sideLabels();renderer.setViewport(w*k,0,w,Ht);renderer.setScissor(w*k,0,w,Ht);renderer.render(scene,camera)
 }
 if(performance.now()-start>45&&ratio>1){ratio=1;renderer.setPixelRatio(1);dirty=true}
}

function hit(e){
 if(mode==='Chart'){
 let pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(map.getScreenCTM().inverse()),best,d=18
 for(let s of seats){let gap=Math.hypot(pt.x-s.cx,pt.y-s.cy);if(gap<d){best=s;d=gap}}
 return best
 }
 if(mode!=='Overview')return
 let r=canvas.getBoundingClientRect();ray.setFromCamera({x:e.clientX/Wd*2-1,y:1-2*(e.clientY-r.top)/Ht},camera)
 let h=ray.intersectObjects(audience?[...seatParts.slice(0,2),...people.slice(0,3)]:seatParts.slice(0,2),false)[0];return h?seats[h.instanceId]:null
}
function show(e){
 let s=e&&hit(e)
 if(s!==hover){hover=s;recolor(chosen&&mode==='Overview'?A:null,colors,s);dirty=true}
 tip.hidden=!s;canvas.style.cursor=s?'pointer':'grab'
 if(s){tip.innerHTML='Row '+s.row+' · Seat '+s.n+'<small>'+zone(s.cat)+'</small>';tip.style.left=Math.max(0,Math.min(Wd-166,e.clientX+12))+'px';tip.style.top=Math.max(0,e.clientY-$('main').offsetTop-72)+'px'}
}
let fingers=new Map,origin,pinch=()=>{let [a,b]=[...fingers.values()];return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
for(let el of [canvas,map]){
 el.oncontextmenu=e=>e.preventDefault()
 el.onwheel=e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.0013))}
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e);origin=e;drag=fingers.size>1;show(null)}
 el.onpointermove=e=>{
 let prev=fingers.get(e.pointerId);if(!prev){if(!fingers.size&&e.pointerType==='mouse')show(e);return}
 let d=fingers.size===2?pinch():0;fingers.set(e.pointerId,e)
 let x=e.clientX-prev.clientX,y=e.clientY-prev.clientY
 if(!drag&&Math.hypot(e.clientX-origin.clientX,e.clientY-origin.clientY)<4)return
 drag=true;tween=null;dirty=true
 if(d)magnify(pinch()/d)
 if(mode==='Side'){panX+=x*.034/zoom;panY+=y*.034/zoom}else if(mode==='Chart'){panX+=x;panY+=y;chartZoom()}
 else if(['Overview','Side'].includes(mode)&&(d||e.buttons===2||e.shiftKey)){panX+=x*.028/zoom;panY+=y*.028/zoom}
 else if(!d){yaw-=x*.006;pitch=T.MathUtils.clamp(pitch+y*.006,mode==='Overview'?.06:-1.25,1.54)}
 }
 el.onpointerup=e=>{fingers.delete(e.pointerId);if(!drag){let s=hit(e);if(s)selectSeat(s)}}
 el.onpointercancel=e=>{fingers.delete(e.pointerId);drag=true}
 el.onpointerleave=()=>show(null)
}
onresize=resize;onkeydown=e=>{if(e.target.tagName==='SELECT')return;if(e.key==='Escape')go(picking?'Chart':'Overview');if(mode==='Seat'&&e.key.startsWith('Arrow')){let k=['ArrowLeft','ArrowUp'].includes(e.key)?1:-1;go('Seat',seats[(seats.indexOf(A)+seats.length+k)%seats.length])}}
if(!renderer){mode='Chart';document.body.classList.add('fallback');el('intro').innerHTML='WebGL unavailable. Enable hardware acceleration for 3D.'}
el('tickets').addEventListener('click',()=>trackPreview('seat_preview_ticket_click',{view_mode:mode,seat_id:mode==='Compare'?(index?B:A).id:chosen||mode==='Seat'?A.id:'none'}))
resize();frame()


const T=THREE,$=s=>document.querySelector(s),canvas=$('canvas'),scene=new T.Scene(),V=(...p)=>new T.Vector3(...p)
let renderer
try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})}catch{}
const group=(p=scene)=>{let o=new T.Group;p.add(o);return o},house=group(),stage=group(),roof=group(),walls=group(),crowd=group(),actor=group(stage)
const basic=color=>new T.MeshBasicMaterial({color,side:T.DoubleSide}),mat=color=>new T.MeshPhongMaterial({color,shininess:19,side:T.DoubleSide})
function mesh(p,g,m,x=0,y=0,z=0){let o=new T.Mesh(g,m.isMaterial?m:mat(m));o.position.set(x,y,z);p.add(o);return o}
const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(.5,16,12)
function shape(p,g,m,x,y,z,w,h,d,rot=0){let o=mesh(p,g,m,x,y,z);o.scale.set(w,h,d);o.rotation.z=rot;return o}
const box=(p,...v)=>shape(p,cube,...v),oval=(p,...v)=>shape(p,ball,...v)
function texture(w,h,paint){let c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
function plane(p,map,x,y,z,w,h,flat=false,add=false){let o=mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending}),x,y,z);if(flat)o.rotation.x=-Math.PI/2;return o}
const glow=texture(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'white');g.addColorStop(.32,'#ffffff69');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)})
function wash(p,x,y,z,w,h,color,flat=false,opacity=1){let o=plane(p,glow,x,y,z,w,h,flat,true);o.material.color.set(color);o.material.opacity=opacity;return o}
const logo=texture(1024,400,(c,w,h)=>{let g=c.createRadialGradient(512,210,20,512,210,550);g.addColorStop(0,isFantasy?'#a71365':'#ba3309');g.addColorStop(.55,isFantasy?'#49174f':'#441526');g.addColorStop(1,'#100923');c.fillStyle=g;c.fillRect(0,0,w,h);for(let i=0;i<390;i++){c.fillStyle=(isFantasy?'rgba(255,115,190,':'rgba(255,142,38,')+Math.random()+')';c.fillRect(Math.random()*w,Math.random()*h,3,3)}c.font='italic 1000 175px Arial';c.textAlign='center';c.lineWidth=13;c.strokeStyle=isFantasy?'#f43fa8':'#ff5911';c.strokeText(isFantasy?'FANTASY':'CARROT TOP',512,269,933);c.fillStyle='white';c.fillText(isFantasy?'FANTASY':'CARROT TOP',512,260,933)})
const dark=mat(0x181929),steel=mat(0x60617a),blue=basic(0x96efff),amber=basic(0xffb05a),H=spec.stage,W=spec.halfWidth
scene.add(new T.HemisphereLight(0xfffaff,0x8b80be,1.65))
let key=new T.DirectionalLight(0xfff0e4,2.05);key.position.set(-4,10,6);scene.add(key)
function light(x,y,z,col,p){let l=new T.PointLight(col,p,11,1.7);l.position.set(x,y,z);scene.add(l)}
light(0,5,-1,0x5145ff,55);light(0,3,0,0xffbe88,9)
function slab(p,path,top,thick,m){let s=new T.Shape(path.map(([x,z])=>new T.Vector2(x,-z)));let o=mesh(p,new T.ExtrudeGeometry(s,{depth:thick,bevelEnabled:false}),m,0,top-thick,0);o.rotation.x=-Math.PI/2;return o}
const arc=(z,w,k=spec.bend)=>Array.from({length:49},(_,i)=>{let x=w*(i/24-1);return [x,z-k*x*x]})
const rug=texture(128,128,c=>{for(let i=0;i<16384;i++){let n=24+Math.random()*17;c.fillStyle='rgb('+n+','+n+','+(n+13)+')';c.fillRect(i%128,i>>7,1,1)}});rug.wrapS=rug.wrapT=T.RepeatWrapping
let carpet=mat(0xffffff);carpet.map=rug;carpet.bumpMap=rug;carpet.bumpScale=.013;carpet.shininess=2
spec.rows.forEach(([r,n,z,y],i)=>{
 let w=i<3?5.8+i*.78:9.1,front=i?z-(i===3?.97:.47):.12,back=i===12?z+.9:spec.rows[i+1][2]-(i===2?.97:.47)
 slab(house,[...arc(front,w),...arc(back,w).reverse()],y,.54,carpet)
 for(let s of [-1,1])for(let j=0;j<2;j++){
 let x=s*(w+.5),level=y-j*(y-(spec.rows[i-1]?.[3]||0))/2,d=(back-front)/2
 let o=group(house);o.position.set(x,level,front-spec.bend*w*w+d*(1.5-j))
 box(o,dark,0,-.27,0,1,.54,d);box(o,amber,0,.004,-d/2+.045,.8,.014,.026)
 }
})
slab(stage,[[-W,-spec.depth],[-W,1.47],...arc(0,4,.055),[W,1.47],[W,-spec.depth]],H,1,mat(0x24223c))
box(stage,dark,0,H+3.8,-5.25,15.7,8,.24)
for(let i=-48;i<=48;i++)oval(stage,0x141026,i*.16,H+3.25,-5.06,.28,8.2,.38)
// Approved show artwork on a simulated stage screen, with aspect ratio preserved.
const screenZ=-3.93,screenY=H+3.94
box(stage,dark,0,screenY,screenZ-.13,4.84,3.7,.17)
let photo=new T.TextureLoader().load(previewShow.photo||'/images/product-photos/carrot-top/carrot-top-las-vegas-comedy-closeup.jpg',tex=>{requestAnimationFrame(()=>{if(isFantasy){const a=tex.image.width/tex.image.height;screenPanel.scale.set(Math.min(1,a/(4.64/3.48)),Math.min(1,(4.64/3.48)/a),1)}dirty=true})},undefined,()=>{screenPanel.material.map=logo;dirty=true})
photo.colorSpace=T.SRGBColorSpace
const screenPanel=plane(stage,photo,0,screenY,screenZ,4.64,3.48)
screenPanel.material.transparent=false;screenPanel.material.depthWrite=true
for(let s of [-1,1]){
 for(let d of [0,.23]){
 box(stage,steel,s*(2.43+d),screenY,screenZ,.044,4.32,.055)
 box(stage,steel,0,screenY+s*(1.86+d),screenZ,5.33,.044,.055)
 }
 for(let j=0;j<12;j++)box(stage,steel,s*2.545,screenY-1.92+.35*j,screenZ,.029,.42,.029,(j%2?1:-1)*.6)
 for(let j=0;j<16;j++)box(stage,steel,-2.47+.329*j,screenY+s*1.975,screenZ,.4,.028,.028,(j%2?1:-1)*.61)
}
plane(stage,logo,0,H+.014,-.73,4.4,1.02,true).material.opacity=.64
wash(stage,0,H+.02,-1,8,3,isFantasy?0xc133be:0x5036ff,true);wash(stage,0,H+.03,-.98,2.6,1.5,isFantasy?0xff639b:0xffb588,true,.6)
const arch=[[-5.65,0],[-5.82,2.3],[-6,4.6],[-5.6,6.1],[-4.3,6.85],[-2.2,6.94],[0,6.94],[2.2,6.94],[4.3,6.85],[5.6,6.1],[6,4.6],[5.82,2.3],[5.65,0]]
arch.slice(1).forEach(([x,y],i)=>{let [a,b]=arch[i],l=Math.hypot(x-a,y-b),q=Math.atan2(y-b,x-a),X=(x+a)/2,Y=H+(y+b)/2
box(stage,dark,X,Y,-1.45,l+.1,.49,.52,q);box(stage,basic(isFantasy?0xc52f9c:0x3738fe),X,Y,-1.175,l-.04,.35,.04,q);box(stage,isFantasy?basic(0xffa6d6):blue,X,Y,-1.14,l-.12,.21,.04,q)
wash(stage,X,Y,-1.09,l*2.2,1.95,isFantasy?0xc92dba:0x2745ff).rotation.z=q})
for(let s of [-1,1]){
 light(4*s,3,-2,isFantasy?0xa22bff:0x3434ff,38)
 light(4*s,4,-4,isFantasy?0xff3588:0xff5208,10)
 for(let k=0;k<7;k++)oval(stage,0x7e2221,s*(3.7+k*.18),3.17,-4.4,.3,6.25,.51)
 wash(stage,s*4.25,4.1,-4,2.1,5.7,isFantasy?0xd934b7:0xff6312)
 // Carrot Top's simulated prop cases are production-specific.
 if(!isFantasy)for(let j=0;j<3;j++){
 let x=s*(1.88+1.23*j)
 box(stage,dark,x,H+.45,-2.72,1.19,.9,.86)
 box(stage,steel,x,H+1.24,-3.13,1.19,.75,.08)
 box(stage,0xa31935,x,H+1.24,-3.07,1.1,.66,.05)
 for(let y of [.15,.86])box(stage,steel,x,H+y,-2.28,1.18,.035,.05)
 for(let k of [-1,1])box(stage,steel,x+k*.55,H+.51,-2.28,.027,.73,.05)
 }
 if(!isFantasy)box(stage,steel,s*1.18,H+.03,-2.73,.055,.06,2.65)
 box(stage,dark,s*4.55,H+.21,-.65,.86,.42,.57)
 for(let j=0;j<6;j++){let z=j*2.95
 box(walls,carpet,s*10.2,4.4,z,.25,10,2.9)
 box(walls,amber,s*10.04,4.6,z,.04,1,.065)}
}
box(walls,carpet,0,4.7,15.4,20.7,10,.3)
box(roof,dark,0,9.65,5,21,.24,21)
for(let z of [1,6,11]){
 box(roof,steel,0,8.82,z,18,.1,.13)
 for(let x=-7;x<=7;x+=2){let o=group(roof);o.position.set(x,8.5,z);o.rotation.x=.82;box(o,dark,0,0,0,.43,.55,.52);box(o,blue,0,-.28,0,.27,.02,.31)}
}
actor.position.set(0,H,spec.performerZ)
// Use only show artwork for Fantasy, not an invented performer or choreography.
actor.visible=!isFantasy
const ink=mat(0x0e0e19)
function lathe(profile,x,z,rot=0){
 let g=new T.LatheGeometry(profile.map(([y,r])=>new T.Vector2(r,y)),24),o=mesh(actor,g,ink,x,0,z)
 o.scale.z=.69;o.rotation.z=rot
}
lathe([[.83,0],[.85,.18],[.93,.194],[1.09,.167],[1.25,.204],[1.39,.236],[1.44,.219],[1.49,.11],[1.52,.067],[1.61,.066],[1.62,0]],0,0)
oval(actor,ink,0,1.69,0,.194,.269,.23)
oval(actor,ink,0,1.642,.077,.146,.17,.104)
oval(actor,ink,0,1.752,-.007,.212,.16,.237)
function limb(a,b,r,t,m=ink){
 let start=V(...a),end=V(...b),v=end.clone().sub(start)
 let o=mesh(actor,new T.CylinderGeometry(t,r,v.length(),14),m,...start.lerp(end,.5).toArray())
 o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize())
}
for(let s of [-1,1]){
 lathe([[.045,0],[.051,.072],[.13,.073],[.3,.077],[.47,.07],[.53,.078],[.76,.094],[.94,.1],[.97,0]],.175*s,0,s*.093)
 oval(actor,ink,.17*s,.056,.058,.148,.116,.31)
 let e=[s*.29,1.124,.061],hand=s>0?[.141,1.454,.243]:[-.295,.87,.133]
 oval(actor,ink,s*.213,1.38,0,.172,.178,.197)
 limb([s*.206,1.39,0],e,.088,.062);oval(actor,ink,...e,.125,.124,.125)
 limb(e,hand,.066,.04);oval(actor,ink,...hand,.095,.148,.11)
}
limb([.19,1.362,.28],[.057,1.605,.184],.018,.027,steel)
oval(actor,dark,.052,1.611,.18,.073,.083,.075)
oval(actor,0x070612,0,.039,0,.93,.009,.45)
// Rounded seat pads, shared geometry and per-position transforms.
function pad(w,h,d,r){
 let a=w/2-r,b=h/2-r,s=new T.Shape()
 s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);s.closePath()
 return new T.ExtrudeGeometry(s,{depth:d-2*r,bevelThickness:r,bevelSize:r,bevelSegments:3}).center()
}
const seatParts=[],people=[],tmp=new T.Object3D(),body=new T.Object3D()
function batch(parent,geo,parts,fn,cloth=false){
 let o=new T.InstancedMesh(geo,mat(0xffffff),seats.length);parent.add(o);parts.push(o);o.cloth=cloth
 seats.forEach((s,i)=>{
 let [x,y,z,w,h,d,color,tilt=0,roll=0]=fn(s,i)
 body.position.set(s.x,s.y,s.z);body.rotation.y=s.angle;body.updateMatrix()
 tmp.position.set(x,y,z);tmp.rotation.set(tilt,0,roll);tmp.scale.set(w,h,d);tmp.updateMatrix()
 o.setMatrixAt(i,body.matrix.clone().multiply(tmp.matrix));o.setColorAt(i,new T.Color(color))
 });return o
}
const chair=(g,f,c)=>batch(house,g,seatParts,f,c)
const backs=chair(pad(.47,.69,.135,.055),s=>[0,.71,.218,s.wheel?.73:1,1,1,0xffffff,.12],true)
chair(pad(.45,.138,.46,.056),s=>[0,.444,-.04,1,1,1,0xffffff],true)
chair(cube,s=>[0,.22,.05,.3,.42,.28,0x12121a])
const cloth=texture(256,256,c=>{
 c.fillStyle='#ddd9de';c.fillRect(0,0,256,256)
 for(let y=0;y<256;y+=3)for(let x=0;x<256;x+=3){
 c.fillStyle='rgba(46,34,51,'+Math.random()*.34+')';c.fillRect(x,y,2,2)}
});cloth.wrapS=cloth.wrapT=T.RepeatWrapping;cloth.repeat.set(3,3)
for(let o of seatParts)if(o.cloth){o.material.map=cloth;o.material.bumpMap=cloth;o.material.bumpScale=.006;o.material.shininess=10}
chair(pad(.43,.133,.066,.026),s=>[0,.973,.279,1,1,1,0xffffff,.115],true)
for(let k of [-1,1]){
 chair(pad(.065,.084,.46,.029),s=>[k*.247,.635,0,1,1,1,0x333044])
 chair(cube,s=>[k*.243,.36,.046,.042,.48,.28,0x191a26])
}
const rand=i=>Math.abs(Math.sin(981.7*i+3)*19815)%1,pick=(a,i)=>a[Math.floor(rand(i)*a.length)]
const detailBall=new T.SphereGeometry(.5,8,6),headBall=new T.SphereGeometry(.5,14,10)
const person=(f)=>batch(crowd,people.length<3?headBall:detailBall,people,(s,i)=>f(i,.91+rand(i+6)*.18,rand(i+49)*.065,pick([0x402337,0x333251,0x515272,0x862e32,0x30333c,0x805446,0x2f7376,0x1a1a29,0x903d63,0x977985],i+11),pick([0xac6648,0xe1ae90,0x7c483d,0xc98560],i+31)))
person((i,h,z,c)=>[0,.52+.28*h,-z,.39,.665*h,.264,c,-z*2])
person((i,h,z,c,t)=>[0,.52+.69*h,-z*2,.19,.252,.211,t])
const hair=i=>pick([0x241420,0x502e23,0x9b693c,0x363039,0x14131c,0xb0a49c,0x642f17],i+15),style=i=>Math.floor(rand(3*i+33)*7)
person((i,h,z)=>[0,.57+.69*h,.026-z*2,.205,.195+rand(i)*.058,.21,hair(i)])
person((i,h,z)=>[0,.48+.69*h,.082-z*2,.194,style(i)===1?.44:.18,.118,hair(i)])
person((i,h,z)=>[0,.62+.69*h,.117-z*2,...(style(i)===2?[.136,.147,.137]:[0,0,0]),hair(i)])
person((i,h,z,c,t)=>[0,.43+.69*h,-z*2,.132,.199,.138,t])
person((i,h,z,c)=>[0,.518+.43*h,-z,.425,.206,.238,c])
person((i,h,z,c)=>[0,.505+.49*h,.06-z,...(style(i)===4?[.33,.2,.203]:[0,0,0]),c])
for(let k of [-1,1]){
 person((i,h,z,c,t)=>[k*.092,.511+.69*h,-z*2,.044,.069,.038,t])
 person((i,h,z)=>[k*.085,.516+.69*h,.022-z*2,.057,style(i)===1?.34:.134,.137,hair(i)])
 person((i,h,z,c,t)=>[k*.035,.533+.69*h,-.102-z*2,.023,.013,.012,0x221923])
}
person((i,h,z,c,t)=>[0,.512+.69*h,-.103-z*2,.032,.053,.042,t])
for(let k of [-1,1]){
 person((i,h,z,c)=>[k*.166,.52+.29*h,-.072-z,.112,.42*h,.137,c,-.39])
 person((i,h,z,c,t)=>[k*.161,.685,-.219,.09,.105,.3,t])
 person(()=>[k*.102,.585,-.187,.169,.157,.5,0x282638])
 person(()=>[k*.11,.313,-.368,.125,.539,.163,0x282638,.19])
 person(()=>[k*.11,.073,-.498,.126,.139,.268,0x151524])
}
// Spike swaps places with one randomly chosen guest. Keep the pick stable
// for the session, and out of ADA positions.
const spikeCandidates=seats.filter(s=>!s.wheel&&s.cat!==5&&s.r>=6&&Math.abs(s.x)<5)
const spikeSeat=spikeCandidates[Math.floor(Math.random()*spikeCandidates.length)]
const spikeIndex=seats.indexOf(spikeSeat),spike=group()
spike.position.set(spikeSeat.x,spikeSeat.y,spikeSeat.z);spike.rotation.y=spikeSeat.angle
const cactus=new T.MeshPhongMaterial({color:0x79c83a,emissive:0x264c0c,emissiveIntensity:.52,shininess:15})
const rib=new T.MeshPhongMaterial({color:0x458d27,emissive:0x142d0a,emissiveIntensity:.4,shininess:12})
const gold=new T.MeshPhongMaterial({color:0xffc94a,emissive:0x66420a,emissiveIntensity:.4,shininess:74})
const lens=new T.MeshPhongMaterial({color:0x161b1d,shininess:100})
oval(spike,cactus,0,.87,-.04,.34,.64,.31)
for(let i=0;i<9;i++){
 const a=i*Math.PI*2/9
 const o=oval(spike,i%2?cactus:rib,.138*Math.sin(a),.87,-.04+.13*Math.cos(a),.075,.57,.07)
 o.rotation.y=a
}
for(let k of [-1,1]){
 oval(spike,cactus,k*.18,.82,-.04,.19,.13,.14)
 oval(spike,cactus,k*.248,.91,-.04,.11,.25,.12,k*-.12)
 oval(spike,gold,k*.08,.99,-.182,.143,.118,.045,k*.13)
 oval(spike,lens,k*.08,.99,-.205,.116,.091,.026,k*.13)
 box(spike,gold,k*.145,1.025,-.12,.025,.018,.15)
}
box(spike,gold,0,1.014,-.207,.06,.019,.026)
const bloom=mat(0xf83e9c);bloom.emissive.setHex(0x8a1645)
for(let i=0;i<7;i++){
 const a=i*Math.PI*2/7,o=oval(spike,bloom,.064*Math.cos(a),1.205,-.04+.064*Math.sin(a),.078,.063,.115)
 o.rotation.y=-a
}
oval(spike,0xffba25,0,1.234,-.04,.085,.045,.085)
// Raycast against an invisible, seat-sized hit area for mobile taps.
const spikeHit=box(spike,new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,colorWrite:false}),0,1.015,-.04,.48,.56,.43)

function recolor(current,hover){
 for(let o of seatParts)if(o.cloth){seats.forEach((s,i)=>o.setColorAt(i,new T.Color(s===hover?'#a7b351':s===current?'#cfff21':'#453452')));o.instanceColor.needsUpdate=true}
}
let lastExcept
function occupy(except){
 if(lastExcept===except)return
 lastExcept=except
 for(let o of people){
  if(!o.original)o.original=o.instanceMatrix.array.slice()
  let a=o.instanceMatrix.array;a.set(o.original)
  a[spikeIndex*16+13]=-100
  if(except)a[seats.indexOf(except)*16+13]=-100
  o.instanceMatrix.needsUpdate=true
 }
}
for(let o of people){o.material.color.set(0x756999);o.material.shininess=5}
box(walls,dark,0,3,-5.51,21,14,.15)
box(walls,dark,0,-.72,4,21,.2,24)
for(let s of [-1,1]){
 box(walls,dark,s*10.37,4,5,.15,12,22)
 box(walls,dark,s*8.15,4,-2.01,4.3,10,.25)
 for(let k=0;k<18;k++)oval(walls,0x121024,s*(6.29+k*.219),4,-1.88,.35,12,.31)
 if(!isFantasy)for(let j=0;j<3;j++){
   let x=s*(1.88+1.23*j)
   for(let k of [-1,1])box(stage,steel,x+k*.32,H+.78,-2.23,.1,.13,.04)
   for(let k=-2;k<=2;k++)oval(stage,basic(0x7f82ae),x+.17*k,H+.085,-2.24,.09,.09,.045)
 }
}
for(let s of [-1,1]){
 let beam=texture(128,256,(c,w,h)=>{
 for(let y=0;y<h;y++){let span=6+y*.22,g=c.createLinearGradient(64-span,0,64+span,0)
 g.addColorStop(0,'#717dff00');g.addColorStop(.5,'rgba(79,93,255,'+(.56*(1-y/h))+')');g.addColorStop(1,'#717dff00');c.fillStyle=g;c.fillRect(0,y,w,1)}
 })
 plane(stage,beam,s*2.92,3.99,-1.84,2.7,6.52,false,true).rotation.z=-s*.37
 wash(stage,s*4.08,6.98,-1.89,1.2,1.2,0x668dff)
 wash(stage,s*3,H+.027,-1.65,5,2.3,0x3324ff,true,.68)
}
// Small curls around a stationary height reference.
const curls=new T.InstancedMesh(ball,mat(0xffffff),90)
actor.add(curls)
for(let i=0;i<90;i++){
 let a=i*2.39996,b=Math.acos(1-1.57*(i+.5)/90),d=.048+rand(i)*.037
 tmp.position.set(.118*Math.sin(b)*Math.cos(a),1.718+.113*Math.cos(b),-.034+.129*Math.sin(b)*Math.sin(a))
 tmp.scale.set(d,d,d);tmp.updateMatrix();curls.setMatrixAt(i,tmp.matrix);curls.setColorAt(i,new T.Color(pick([0xff6817,0xbc3707,0xec4a04,0xff9133],i+8)))
}
curls.material.emissive.set(0x762100)
const shadowMap=texture(128,128,c=>{let g=c.createRadialGradient(64,64,1,64,64,64);g.addColorStop(0,'#000000df');g.addColorStop(.6,'#00000087');g.addColorStop(1,'#00000000');c.fillStyle=g;c.fillRect(0,0,128,128)})
let foot=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false}),seats.length)
house.add(foot)
seats.forEach((s,i)=>{tmp.position.set(s.x,s.y+.006,s.z);tmp.rotation.set(-Math.PI/2,0,0);tmp.scale.set(.83,.83,1);tmp.updateMatrix();foot.setMatrixAt(i,tmp.matrix)})
for(let s of [-1,1]){
 if(!isFantasy)for(let j=0;j<3;j++){
 let x=s*(1.88+1.23*j)
 plane(stage,shadowMap,x,H+.008,-2.6,2.3,1.8,true)
 box(stage,0x10101c,x,H+.902,-2.72,1.08,.012,.736)
 box(stage,steel,x,H+.48,-2.23,.29,.115,.042)
 box(stage,dark,x,H+.476,-2.205,.205,.056,.026)
 for(let k of [-1,1]){
 box(stage,steel,x+k*.518,H+.188,-2.242,.128,.1,.045)
 box(stage,steel,x+k*.51,H+.811,-2.242,.134,.121,.048)
 }
 }
 // Stage monitors, grilles and downstage footlights
 for(let j=0;j<8;j++)box(stage,steel,s*4.55,H+.092+j*.034,-.356,.69,.009,.01)
 for(let j=0;j<4;j++){oval(stage,blue,s*(3.17+j*.25),H+.039,-.9,.106,.044,.088)}
 wash(stage,s*3.56,H+.09,-.884,1.5,.31,0x5744ff)
 for(let j=0;j<5;j++){
 let z=2.46+j*2.74
 box(walls,dark,s*9.95,6.77,z,.56,1.03,.62)
 for(let k of [-1,1])box(walls,steel,s*9.64,6.77+k*.42,z,.03,.043,.54)
 for(let k of [-1,1])box(walls,steel,s*10,4.35,z+k*.94,.045,8,.034)
 }
}


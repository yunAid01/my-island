import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {kit,type Kit} from './city-kit.ts'
import {lightsUp,poolMaterial} from './nightfall.ts'
import {cityRoads,cityPlaza} from '../world/city-district.ts'
import {signalAt,walkAt,stopLineAt,laneOf,busStopX,type Junction,type SignalGroup} from '../world/city-traffic.ts'

// 미래도시 streets at real scale, laid out the way Korean roads are:
// double yellow centre lines, white edge lines and stop lines, zebra
// crossings striped along the traffic, turn arrows, granite kerbs with a
// concrete gutter, storm drains and manholes; raised block sidewalks with
// yellow tactile strips at the crossings; horizontal signal heads on mast
// arms over the lanes, pedestrian signals at every signalled crossing,
// blue guide signs, road name plates and 8 m LED streetlights.
// The signal lenses and every sign face are one draw call each.
const {PI,sin,cos,floor}=Math
const asphalt=0x515b66,white=0xf1efe8,yellow=0xf0c03a,kerb=0xc9c5bc,gutter=0x979ba0,pole=0x6b7580,darkPole=0x3d4651
const reach=95,lineY=.053

type Gap=readonly [number,number]
function cut(a:number,b:number,gaps:readonly Gap[]){
 let parts:[number,number][]=[[a,b]]
 for(const [g0,g1] of gaps)parts=parts.flatMap(([p,q]):[number,number][]=>q<=g0||p>=g1?[[p,q]]:[...(p<g0?[[p,g0] as [number,number]]:[]),...(q>g1?[[g1,q] as [number,number]]:[])])
 return parts.filter(([p,q])=>q-p>.05)
}
// A strip running along a road: from a to b on the road axis, offset across it.
function strip(k:Kit,alongX:boolean,c:number,centre:number,a:number,b:number,off:number,w:number,y:number,h=.006){
 if(alongX)k.box(c,(a+b)/2,y,centre+off,b-a,h,w);else k.box(c,centre+off,y,(a+b)/2,w,h,b-a)
}
type Road={alongX:boolean,centre:number,a:number,b:number,half:number,double:boolean,marks:readonly Gap[],openings:readonly [side:-1|1,gap:Gap][]}
function roadway(k:Kit,r:Road){
 const {alongX,centre,a,b,half}=r
 strip(k,alongX,asphalt,centre,a,b,0,half*2,.025,.05)
 for(const side of [-1,1] as const){
  const open=r.openings.filter(([s])=>s===side).map(([,g])=>g)
  for(const [p,q] of cut(a,b,open)){
   strip(k,alongX,kerb,centre,p,q,side*(half+.125),.25,.075,.15)
   strip(k,alongX,gutter,centre,p,q,side*(half-.15),.3,.051,.004)
  }
  for(const [p,q] of cut(a,b,[...open,...r.marks]))strip(k,alongX,white,centre,p,q,side*(half-.45),.15,lineY)
  // Tyre polish: two darker bands where wheels run in each lane.
  const lane=r.double?side*1.5:0
  if(r.double||side>0)for(const w of [-.8,.8])for(const [p,q] of cut(a,b,r.marks))strip(k,alongX,0x4a535d,centre,p,q,lane+w,.42,.0505,.001)
 }
 if(r.double)for(const [p,q] of cut(a,b,r.marks))for(const s of [-1,1])strip(k,alongX,yellow,centre,p,q,s*.11,.12,lineY)
 // Patches of newer and older asphalt, manholes and drains at the kerb.
 const len=b-a,seed=centre*7.1+(alongX?3:9)
 for(let i=0;i<len/22;i++){
  const u=a+((sin(seed+i*12.9898)*43758.5453)%1+1)%1*len,v=((sin(seed*2.3+i*78.233)*43758.5453)%1+1)%1
  strip(k,alongX,v<.5?0x5a646e:0x47515b,centre,u,u+1.4+v*2.4,(v-.5)*half,1+v*1.2,.0503,.001)
 }
 for(let u=a+9;u<b-4;u+=31){
  const off=(r.double?1.5:0)*(floor(u)%2?1:-1)
  if(alongX){k.cyl(0x6b737a,u,.052,centre+off,.36,.004,10);k.cyl(0x3e454c,u,.054,centre+off,.3,.004,10)}
  else{k.cyl(0x6b737a,centre+off,.052,u,.36,.004,10);k.cyl(0x3e454c,centre+off,.054,u,.3,.004,10)}
 }
 for(const side of [-1,1] as const){
  const open=r.openings.filter(([s])=>s===side).map(([,g])=>g)
  for(let u=a+4;u<b-2;u+=18){
   if(open.some(([g0,g1])=>u>g0-1.5&&u<g1+1.5)||r.marks.some(([g0,g1])=>u>g0&&u<g1))continue
   strip(k,alongX,0x2f353b,centre,u-.45,u+.45,side*(half-.2),.34,.053,.004)
   for(let i=0;i<4;i++)strip(k,alongX,0x80878e,centre,u-.33+i*.22,u-.27+i*.22,side*(half-.2),.3,.056,.004)
  }
 }
}
// Zebra crossing: bars 45 cm wide, 45 cm apart, running with the traffic.
function zebra(k:Kit,alongX:boolean,at:number,centre:number,half:number,len=4){
 for(let u=-half+.4;u+.45<=half-.25;u+=.9){
  if(alongX)k.box(white,at,.056,centre+u+.225,len,.007,.45);else k.box(white,centre+u+.225,.056,at,.45,.007,len)
 }
}
// Road arrows in (forward, left) coordinates, laid flat.
const arrowShapes={
 straight:[[0,.08],[2.5,.08],[2.5,.3],[3.6,0],[2.5,-.3],[2.5,-.08],[0,-.08]],
 right:[[0,.08],[2.31,.08],[2.31,-.66],[2.62,-.66],[2.23,-1.2],[1.84,-.66],[2.15,-.66],[2.15,-.08],[0,-.08]]
} as const
function arrow(k:Kit,kind:'straight'|'right'|'left',x:number,z:number,yaw:number){
 const pts=kind==='straight'?arrowShapes.straight:arrowShapes.right
 const s=new T.Shape(pts.map(([u,v])=>new T.Vector2(u,kind==='left'?-v:v)))
 const g=new T.ShapeGeometry(s);g.rotateX(-PI/2)
 k.geo(g,white,x,lineY+.002,z,1,1,1,yaw-PI/2)
}

// Raised block sidewalk, its joints drawn per pixel in world space.
function blockPaving(){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.9})
 m.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWalk;').replace('#include <project_vertex>','#include <project_vertex>\nvWalk=(modelMatrix*vec4(transformed,1.)).xyz;')
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWalk;\nfloat walkHash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}')
   .replace('#include <color_fragment>',`#include <color_fragment>
   {
    // 30 x 20 cm blocks in running bond, each a touch lighter or darker.
    vec2 p=vWalk.xz/vec2(.3,.2);p.x+=step(1.,mod(floor(p.y),2.))*.5;
    vec2 cell=floor(p),f=fract(p),w=fwidth(p)*1.2;
    float joint=1.-min(smoothstep(0.,w.x+.04,f.x)*smoothstep(0.,w.x+.04,1.-f.x),smoothstep(0.,w.y+.05,f.y)*smoothstep(0.,w.y+.05,1.-f.y));
    float fade=clamp(1.-length(fwidth(vWalk.xz))*14.,0.,1.);
    diffuseColor.rgb*=mix(1.,.93+.12*walkHash(cell),fade)*mix(1.,.78,joint*fade);
   }`)
 }
 m.customProgramCacheKey=()=>'city-block-paving'
 return m
}

// Signal lenses: one mesh; each lens knows its signal group and colour slot.
// state per group: car 0 red / 1 yellow / 2 green; walk 0 stop / 2 walk / 3 dark.
const groups:[Junction,SignalGroup,'car'|'walk'][]=[['avenue','main','car'],['avenue','side','car'],['street','main','car'],['street','side','car'],['avenue','main','walk'],['avenue','side','walk'],['street','main','walk'],['street','side','walk']]
const gid=(j:Junction,g:SignalGroup,kind:'car'|'walk')=>groups.findIndex(([a,b,c])=>a===j&&b===g&&c===kind)
class Lenses{
 parts:T.BufferGeometry[]=[]
 add(g:T.BufferGeometry,color:number,sig:number,slot:number,x:number,y:number,z:number,yaw:number){
  const p=g.clone().toNonIndexed();p.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,yaw,0)),new T.Vector3(1,1,1)))
  p.deleteAttribute('uv');p.deleteAttribute('normal')
  const n=p.getAttribute('position').count,c=new T.Color(color),rgb=new Float32Array(n*3),gs=new Float32Array(n).fill(sig),sl=new Float32Array(n).fill(slot)
  for(let i=0;i<n;i++)c.toArray(rgb,i*3)
  p.setAttribute('color',new T.BufferAttribute(rgb,3));p.setAttribute('sig',new T.BufferAttribute(gs,1));p.setAttribute('slot',new T.BufferAttribute(sl,1))
  this.parts.push(p)
 }
 mesh(state:{value:number[]}){
  const m=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
  m.onBeforeCompile=s=>{
   s.uniforms.sigState=state
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float sig;attribute float slot;uniform float sigState[8];varying float vLit;')
    .replace('#include <begin_vertex>','#include <begin_vertex>\nfloat st=0.;for(int i=0;i<8;i++)if(abs(float(i)-sig)<.5)st=sigState[i];\nvLit=abs(slot-st)<.5?1.:0.;')
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vLit;')
    .replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=mix(.14,1.35,vLit);')
  }
  m.customProgramCacheKey=()=>'city-signal-lens'
  const mesh=new T.Mesh(mergeGeometries(this.parts,false)!,m);mesh.name='city-signal-lenses'
  return mesh
 }
}
// A horizontal head facing `yaw` (towards the drivers it serves): from the
// driver's left, red, yellow, green, each under a visor, on a black backplate.
function carHead(k:Kit,L:Lenses,x:number,y:number,z:number,yaw:number,sig:number){
 const fx=sin(yaw),fz=cos(yaw),lx=-cos(yaw),lz=sin(yaw)
 k.box(0x1f2429,x,y,z,1.32,.42,.26,yaw);k.box(0x14181c,x-fx*.14,y,z-fz*.14,1.5,.56,.03,yaw)
 const lens=new T.CircleGeometry(.12,14);
 [[0xff3b30,0],[0xffb21f,1],[0x2fd36b,2]].forEach(([c,slot],i)=>{
  const u=(1-i)*.42,cx=x+lx*u+fx*.135,cz=z+lz*u+fz*.135
  L.add(lens,c!,sig,slot!,cx,y,cz,yaw)
  k.box(0x1f2429,cx+fx*.09,y+.15,cz+fz*.09,.3,.025,.2,yaw)
 })
}
function walkHead(k:Kit,L:Lenses,x:number,y:number,z:number,yaw:number,sig:number){
 const fx=sin(yaw),fz=cos(yaw)
 k.box(0x1f2429,x,y,z,.36,.72,.2,yaw)
 const lens=new T.PlaneGeometry(.26,.26)
 L.add(lens,0xff4a3a,sig,0,x+fx*.105,y+.17,z+fz*.105,yaw)
 L.add(lens,0x37e07a,sig,2,x+fx*.105,y-.17,z+fz*.105,yaw)
 // Little figures in the lenses: standing above, walking below.
 for(const [dy,dx,lean] of [[.17,0,0],[-.17,.02,.35]] as const){
  k.box(0x1f2429,x+fx*.112-cos(yaw)*dx,y+dy-.02,z+fz*.112+sin(yaw)*dx,.035,.12,.004,yaw,0,lean)
  k.box(0x1f2429,x+fx*.112,y+dy+.07,z+fz*.112,.05,.05,.004,yaw)
 }
}
// Pole with a mast arm reaching `arm` metres out along `armYaw`; the head hangs at its tip.
function mast(k:Kit,L:Lenses,x:number,z:number,armYaw:number,arm:number,faceYaw:number,sig:number){
 k.box(0xb9b3a7,x,.18,z,.6,.36,.6)
 k.cyl(pole,x,3.2,z,.15,6.1,12,.7)
 const ax=sin(armYaw),az=cos(armYaw),top=5.9
 k.box(pole,x+ax*arm/2,top,z+az*arm/2,.12,.14,arm,armYaw)
 k.box(pole,x+ax*arm*.25,top-.45,z+az*arm*.25,.05,.05,arm*.55,armYaw,-.32)
 carHead(k,L,x+ax*(arm-.2),top-.42,z+az*(arm-.2),faceYaw,sig)
}
function walkPost(k:Kit,L:Lenses,x:number,z:number,faceYaw:number,sig:number){
 k.cyl(pole,x,1.5,z,.06,3,8);k.box(0xb9b3a7,x,.16,z,.3,.12,.3)
 walkHead(k,L,x+sin(faceYaw)*.14,2.55,z+cos(faceYaw)*.14,faceYaw,sig)
 // Push button for the crossing.
 k.box(0xf0c23a,x+sin(faceYaw)*.08,1.1,z+cos(faceYaw)*.08,.14,.22,.1,faceYaw)
}
// 8 m LED streetlight with a short rising arm over the carriageway.
const lampHeads:[number,number,number][]=[]
function streetlight(k:Kit,x:number,z:number,yaw:number){
 const ax=sin(yaw),az=cos(yaw)
 lampHeads.push([x+ax*1.85,z+az*1.85,yaw])
 k.box(0xb9b3a7,x,.2,z,.42,.16,.42)
 k.cyl(0x8a949d,x,.6,z,.13,.8,10)
 k.cyl(0x8a949d,x,4.6,z,.11,7.4,10,.6)
 k.box(0x8a949d,x+ax*.9,8.18,z+az*.9,.08,.08,1.9,yaw,-.12)
 k.box(0x6d767e,x+ax*1.85,8.27,z+az*1.85,.32,.09,.72,yaw)
}
// Lamp lenses (one mesh that glows after dark) and the pools of light they
// throw on the road and pavement (one additive mesh, hidden by day).
function lamps(root:T.Object3D){
 const faces=kit(),pools:T.BufferGeometry[]=[]
 for(const [x,z,yaw] of lampHeads){
  faces.box(0xfff5d8,x,8.215,z,.26,.02,.6,yaw)
  const g=new T.PlaneGeometry(11,11);g.rotateX(-PI/2);g.translate(x,.16,z);pools.push(g)
 }
 lampHeads.length=0
 root.add(faces.mesh('city-lamp-lenses',lightsUp(new T.MeshStandardMaterial({vertexColors:true,emissive:0xffe2a8,emissiveIntensity:.05}),{emissive:[.05,2.4]})))
 const pool=new T.Mesh(mergeGeometries(pools,false)!,poolMaterial(0xffc978,.55));pool.name='city-lamp-pools';pool.visible=false;pool.renderOrder=3;root.add(pool)
}

// Every painted sign face shares one canvas: guide signs, name plates,
// speed limits, crossings, one-way and the bus stop plate.
type Face={draw:(g:CanvasRenderingContext2D,w:number,h:number)=>void,w:number,h:number}
const blue='#1f5fae'
function rounded(g:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,r:number){g.beginPath();g.roundRect(x,y,w,h,r)}
function arrowGlyph(g:CanvasRenderingContext2D,x:number,y:number,size:number,dir:'up'|'left'|'right'|'upRight'){
 g.save();g.translate(x,y);g.rotate({up:0,left:-PI/2,right:PI/2,upRight:0}[dir])
 g.fillStyle='#fff';g.beginPath()
 if(dir==='upRight'){
  g.moveTo(-size*.1,size*.6);g.lineTo(-size*.1,-size*.05);g.quadraticCurveTo(-size*.1,-size*.25,size*.15,-size*.25);g.lineTo(size*.15,-size*.45);g.lineTo(size*.55,-size*.15);g.lineTo(size*.15,size*.15);g.lineTo(size*.15,-size*.05);g.lineTo(size*.1,-size*.05);g.lineTo(size*.1,size*.6)
 }else{
  g.moveTo(-size*.1,size*.6);g.lineTo(-size*.1,-size*.1);g.lineTo(-size*.38,-size*.1);g.lineTo(0,-size*.6);g.lineTo(size*.38,-size*.1);g.lineTo(size*.1,-size*.1);g.lineTo(size*.1,size*.6)
 }
 g.closePath();g.fill();g.restore()
}
const faces:Record<string,Face>={
 guideEast:{w:1024,h:384,draw(g,w,h){
  g.fillStyle=blue;rounded(g,0,0,w,h,28);g.fill();g.strokeStyle='#fff';g.lineWidth=10;rounded(g,14,14,w-28,h-28,20);g.stroke()
  g.fillStyle='#fff';g.font='bold 92px sans-serif';g.textBaseline='middle'
  arrowGlyph(g,110,h/2,190,'up');g.textAlign='left';g.fillText('하늘 정원',190,h/2-40);g.font='bold 48px sans-serif';g.fillText('Sky Garden',192,h/2+52)
  g.fillRect(w/2+40,50,6,h-100)
  arrowGlyph(g,w/2+130,h/2,190,'upRight');g.font='bold 80px sans-serif';g.fillText('해변 · 기록관',w/2+210,h/2-36);g.font='bold 44px sans-serif';g.fillText('Beach · Archive',w/2+212,h/2+50)
 }},
 guideNorth:{w:1024,h:384,draw(g,w,h){
  g.fillStyle=blue;rounded(g,0,0,w,h,28);g.fill();g.strokeStyle='#fff';g.lineWidth=10;rounded(g,14,14,w-28,h-28,20);g.stroke()
  g.fillStyle='#fff';g.textBaseline='middle';g.textAlign='center'
  const col=(x:number,ko:string,en:string)=>{g.font='bold 60px sans-serif';g.fillText(ko,x,h/2-10,215);g.font='bold 34px sans-serif';g.fillText(en,x,h/2+56,215)}
  arrowGlyph(g,70,h/2+4,120,'left');col(278,'시장 골목','Market')
  g.fillRect(w/2-120,60,5,h-120);g.fillRect(w/2+115,60,5,h-120)
  arrowGlyph(g,w/2,h/2-104,86,'up');col(w/2,'중앙역','Central Stn.')
  arrowGlyph(g,w-70,h/2+4,120,'right');col(w-278,'하늘 정원','Sky Garden')
 }},
 nameAvenue:{w:512,h:128,draw:(g,w,h)=>namePlate(g,w,h,'미래대로','Mirae-daero')},
 nameSpine:{w:512,h:128,draw:(g,w,h)=>namePlate(g,w,h,'중앙로','Jungang-ro')},
 nameStreet:{w:512,h:128,draw:(g,w,h)=>namePlate(g,w,h,'바닷길','Badat-gil')},
 limit50:{w:256,h:256,draw:(g,w,h)=>limit(g,w,h,'50')},
 limit30:{w:256,h:256,draw:(g,w,h)=>limit(g,w,h,'30')},
 crossing:{w:256,h:256,draw(g,w,h){
  g.fillStyle=blue;g.fillRect(0,0,w,h);g.fillStyle='#fff';g.beginPath();g.moveTo(w/2,26);g.lineTo(w-24,h-34);g.lineTo(24,h-34);g.closePath();g.fill()
  g.fillStyle='#111';for(let i=0;i<5;i++)g.fillRect(58+i*30,h-70,18,22)
  g.beginPath();g.arc(w/2+6,92,15,0,PI*2);g.fill();g.lineWidth=13;g.strokeStyle='#111';g.lineCap='round'
  g.beginPath();g.moveTo(w/2+2,110);g.lineTo(w/2-8,150);g.lineTo(w/2-26,174);g.moveTo(w/2-8,150);g.lineTo(w/2+14,176);g.moveTo(w/2,120);g.lineTo(w/2-22,138);g.moveTo(w/2,120);g.lineTo(w/2+22,140);g.stroke()
 }},
 oneWay:{w:512,h:160,draw(g,w,h){g.fillStyle=blue;g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='bold 58px sans-serif';g.textAlign='left';g.textBaseline='middle';g.fillText('일방통행',30,h/2);g.save();g.translate(w-130,h/2);g.rotate(PI/2);arrowGlyph(g,0,0,150,'up');g.restore()}},
 busStop:{w:256,h:512,draw(g,w,h){
  g.fillStyle='#1d8a5c';rounded(g,0,0,w,h,24);g.fill();g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle'
  g.font='bold 40px sans-serif';g.fillText('정류소',w/2,54);g.fillRect(28,90,w-56,4)
  g.font='bold 34px sans-serif';g.fillText('미래도시',w/2,140);g.fillText('중앙역',w/2,182)
  for(const [i,[n,c]] of ([['740','#2c64c6'],['1711','#4aa02c'],['05','#f2a12e']] as const).entries()){g.fillStyle=c;rounded(g,36,236+i*78,w-72,60,12);g.fill();g.fillStyle='#fff';g.font='bold 40px sans-serif';g.fillText(n,w/2,267+i*78)}
 }}
}
function namePlate(g:CanvasRenderingContext2D,w:number,h:number,ko:string,en:string){
 g.fillStyle=blue;g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=5;g.strokeRect(8,8,w-16,h-16)
 g.fillStyle='#fff';g.textAlign='left';g.textBaseline='middle';g.font='bold 60px sans-serif';g.fillText(ko,30,h/2-6);g.font='bold 28px sans-serif';g.textAlign='right';g.fillText(en,w-26,h/2+28)
}
function limit(g:CanvasRenderingContext2D,w:number,h:number,n:string){
 g.fillStyle='#fff';g.beginPath();g.arc(w/2,h/2,w/2-2,0,PI*2);g.fill();g.strokeStyle='#d92b25';g.lineWidth=30;g.beginPath();g.arc(w/2,h/2,w/2-18,0,PI*2);g.stroke()
 g.fillStyle='#111';g.font='bold 108px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(n,w/2,h/2+6)
}
class SignFaces{
 canvas=document.createElement('canvas');rects=new Map<string,[number,number,number,number]>();parts:T.BufferGeometry[]=[]
 constructor(){
  // Shelf-pack the faces into one 2048 x 1024 canvas.
  const c=this.canvas;c.width=2048;c.height=1024;const g=c.getContext('2d')!
  let x=0,y=0,row=0
  for(const [name,f] of Object.entries(faces)){
   if(x+f.w>c.width){x=0;y+=row;row=0}
   g.save();g.translate(x,y);g.beginPath();g.rect(0,0,f.w,f.h);g.clip();f.draw(g,f.w,f.h);g.restore()
   this.rects.set(name,[x,y,f.w,f.h]);x+=f.w+4;row=Math.max(row,f.h+4)
  }
 }
 // A face of width w (height from its aspect) centred at x,y,z facing yaw.
 add(name:string,x:number,y:number,z:number,w:number,yaw:number){
  const [rx,ry,rw,rh]=this.rects.get(name)!,h=w*rh/rw,g=new T.PlaneGeometry(w,h),uv=g.getAttribute('uv'),W=this.canvas.width,H=this.canvas.height
  for(let i=0;i<uv.count;i++)uv.setXY(i,(rx+uv.getX(i)*rw)/W,1-(ry+(1-uv.getY(i))*rh)/H)
  g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,yaw,0)),new T.Vector3(1,1,1)))
  this.parts.push(g);return h
 }
 mesh(){
  const t=new T.CanvasTexture(this.canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
  const m=new T.Mesh(mergeGeometries(this.parts,false)!,new T.MeshStandardMaterial({map:t,roughness:.55}))
  m.name='city-sign-faces';return m
 }
}
// Sign on its own post (or several stacked), with a metal back.
function postSign(k:Kit,S:SignFaces,x:number,z:number,yaw:number,stack:[string,number][],top=2.9){
 k.cyl(pole,x,top/2,z,.045,top,8);k.box(0xb9b3a7,x,.15,z,.22,.1,.22)
 let y=top
 for(const [name,w] of stack){
  const h=S.add(name,x+sin(yaw)*.06,y-0,z+cos(yaw)*.06,w,yaw)
  k.box(0x9aa2a8,x+sin(yaw)*.035,y,z+cos(yaw)*.035,w+.04,h+.04,.03,yaw)
  y-=h+.12
 }
}

export function cityStreets(k:Kit,root:T.Object3D){
 const {avenue,street,spine,half}=cityRoads,sh=2
 // Carriageways. The spine is a T at the avenue and a crossroads at the street.
 roadway(k,{alongX:true,centre:avenue,a:-reach,b:reach,half,double:true,marks:[[stopLineAt.eastAvenue,stopLineAt.westAvenue],[-16.2,-11.8]],openings:[[1,[spine-half,spine+half]]]})
 roadway(k,{alongX:true,centre:street,a:-reach,b:reach,half:sh,double:false,marks:[[stopLineAt.eastStreet,8.2],[21.8,26.2]],openings:[[-1,[spine-half,spine+half]],[1,[spine-half,spine+half]]]})
 roadway(k,{alongX:false,centre:spine,a:avenue+half,b:street-sh,half,double:true,marks:[[avenue+half,stopLineAt.northSpine],[stopLineAt.southSpine,street-sh]],openings:[]})
 roadway(k,{alongX:false,centre:spine,a:street+sh,b:38.4,half,double:true,marks:[[street+sh,20.8]],openings:[]})
 k.box(kerb,spine,.075,38.5,half*2+.5,.15,.25)
 // Crossings, stop lines and arrows (stop lines from the traffic rules).
 for(const x of [-6,6,-14])zebra(k,true,x,avenue,half)
 zebra(k,false,-13,spine,half)
 for(const x of [-5.5,5.5,24])zebra(k,true,x,street,sh)
 for(const z of [9.5,18.6])zebra(k,false,z,spine,half)
 const stop=(x:number,z:number,w:number,d:number)=>k.box(white,x,.057,z,w,.008,d)
 stop(stopLineAt.eastAvenue,avenue+half/2,.45,half);stop(stopLineAt.westAvenue,avenue-half/2,.45,half)
 stop(spine+half/2,stopLineAt.northSpine,half,.45);stop(spine-half/2,stopLineAt.southSpine,half,.45)
 stop(stopLineAt.eastStreet,street,.45,sh*2);stop(-stopLineAt.eastStreet,street,.45,sh*2)
 arrow(k,'straight',-20,laneOf('avenue',1),PI/2);arrow(k,'right',-20,laneOf('avenue',1),PI/2)
 arrow(k,'straight',20,laneOf('avenue',-1),-PI/2)
 arrow(k,'left',laneOf('spine',-1),-3,PI);arrow(k,'right',laneOf('spine',-1),-3,PI)
 arrow(k,'left',laneOf('spine',1),1,0)
 arrow(k,'straight',-16,street,PI/2);arrow(k,'left',-16,street,PI/2)
 // Raised sidewalks (block paving) with tactile strips where crossings land.
 const walk:[number,number,number,number][]=[]
 const pave=(x0:number,x1:number,z0:number,z1:number)=>{if(x1>x0&&z1>z0)walk.push([x0,x1,z0,z1])}
 const plazaHalf=cityPlaza.w/2
 for(const [p,q] of cut(-reach,reach,[[-plazaHalf,plazaHalf]]))pave(p,q,avenue-half-2.2,avenue-half-.25)
 pave(-plazaHalf,plazaHalf,avenue-half-.95,avenue-half-.25)
 for(const [p,q] of cut(-reach,reach,[[spine-half-.25,spine+half+.25]])){pave(p,q,avenue+half+.25,avenue+half+2.4);pave(p,q,street-sh-2.1,street-sh-.25);pave(p,q,street+sh+.25,street+sh+2.1)}
 for(const s of [-1,1]){pave(...(s<0?[spine-half-2.1,spine-half-.25]:[spine+half+.25,spine+half+2.1]) as [number,number],avenue+half+2.4,street-sh-.25);pave(...(s<0?[spine-half-2.1,spine-half-.25]:[spine+half+.25,spine+half+2.1]) as [number,number],street+sh+.25,38.6)}
 const S=new SignFaces(),L=new Lenses()
 const walkMesh=new T.Group();walkMesh.name='city-sidewalks'
 {
  const geos:T.BufferGeometry[]=[],tint=new T.Color()
  const slab=(x0:number,x1:number,z0:number,z1:number,c:number,top=.125)=>{
   const g=new T.BoxGeometry(x1-x0,top,z1-z0);g.translate((x0+x1)/2,top/2,(z0+z1)/2);g.deleteAttribute('uv')
   tint.setHex(c);const n=g.getAttribute('position').count,rgb=new Float32Array(n*3);for(let i=0;i<n;i++)tint.toArray(rgb,i*3)
   g.setAttribute('color',new T.BufferAttribute(rgb,3));geos.push(g.index?g.toNonIndexed():g)
  }
  for(const [x0,x1,z0,z1] of walk)slab(x0,x1,z0,z1,0xc9c3b7)
  // Tactile strips: 60 cm of yellow dots at each crossing landing.
  const tactile=(x:number,z:number,w:number,d:number)=>slab(x-w/2,x+w/2,z-d/2,z+d/2,0xe7bf3d,.135)
  for(const x of [-6,6,-14]){tactile(x,avenue-half-.6,3.2,.6);tactile(x,avenue+half+.6,3.2,.6)}
  for(const x of [-5.5,5.5,24]){tactile(x,street-sh-.6,3.2,.6);tactile(x,street+sh+.6,3.2,.6)}
  for(const z of [-13,9.5,18.6])for(const s of [-1,1])tactile(spine+s*(half+.6),z,.6,3.2)
  const mesh=new T.Mesh(mergeGeometries(geos,false)!,blockPaving());mesh.name='city-sidewalk-blocks';mesh.receiveShadow=true;walkMesh.add(mesh)
 }
 root.add(walkMesh)
 // Signals: far-side mast arms over each approach, a walk light at both ends of every signalled crossing.
 // Arm lengths put each head over the middle of the lane it controls.
 mast(k,L,10.3,avenue+half+.9,PI,avenue+half+.9-laneOf('avenue',1)+.2,-PI/2,gid('avenue','main','car'))
 mast(k,L,-10.3,avenue-half-.9,0,laneOf('avenue',-1)-(avenue-half-.9)+.2,PI/2,gid('avenue','main','car'))
 mast(k,L,spine+half+1.2,avenue-half-1.1,-PI/2,spine+half+1.2-laneOf('spine',-1)+.2,0,gid('avenue','side','car'))
 mast(k,L,8.9,street+sh+.9,PI,sh+.9+.2,-PI/2,gid('street','main','car'))
 mast(k,L,spine-half-1.1,21.3,PI/2,laneOf('spine',1)-(spine-half-1.1)+.2,PI,gid('street','side','car'))
 for(const x of [-6,6]){walkPost(k,L,x+2.3,avenue-half-.5,0,gid('avenue','main','walk'));walkPost(k,L,x-2.3,avenue+half+.5,PI,gid('avenue','main','walk'))}
 for(const s of [-1,1])walkPost(k,L,spine+s*(half+.5),-13+s*2.3,s<0?PI/2:-PI/2,gid('avenue','side','walk'))
 for(const x of [-5.5,5.5]){walkPost(k,L,x+2.3,street-sh-.5,0,gid('street','main','walk'));walkPost(k,L,x-2.3,street+sh+.5,PI,gid('street','main','walk'))}
 for(const z of [9.5,18.6])for(const s of [-1,1])walkPost(k,L,spine+s*(half+.5),z+s*2.3,s<0?PI/2:-PI/2,gid('street','side','walk'))
 // Mast-arm guide signs and plates.
 const gantry=(x:number,z:number,armYaw:number,arm:number,faceYaw:number,name:string)=>{
  k.cyl(pole,x,3.4,z,.17,6.8,12,.75);k.box(0xb9b3a7,x,.2,z,.7,.4,.7)
  const ax=sin(armYaw),az=cos(armYaw)
  k.box(pole,x+ax*arm/2,6.3,z+az*arm/2,.16,.16,arm,armYaw)
  const cx=x+ax*(arm-1.6),cz=z+az*(arm-1.6),h=S.add(name,cx+sin(faceYaw)*.08,5.55,cz+cos(faceYaw)*.08,4,faceYaw)
  k.box(0x9aa2a8,cx+sin(faceYaw)*.03,5.55,cz+cos(faceYaw)*.03,4.06,h+.06,.05,faceYaw)
  for(const q of [-1,1])k.box(pole,cx+cos(faceYaw)*q*1.2,6.0,cz-sin(faceYaw)*q*1.2,.06,.5,.06,faceYaw)
 }
 gantry(-34,avenue+half+.9,PI,half+.9-.3,-PI/2,'guideEast')
 gantry(spine+half+1.1,4,-PI/2,spine+half+1.1-laneOf('spine',-1)+1.6,0,'guideNorth')
 postSign(k,S,-11.6,avenue+half+.75,-PI/2,[['nameAvenue',.9],['limit50',.6]])
 postSign(k,S,spine+half+.75,-15.2,0,[['nameSpine',.9]])
 postSign(k,S,-11.2,street-sh-.6,-PI/2,[['oneWay',1],['nameStreet',.9],['limit30',.6]])
 for(const [x,z,yaw] of [[-8.6,avenue+half+.75,-PI/2],[8.6,avenue-half-.75,PI/2],[-8,street+sh+.75,-PI/2],[spine-half-.75,7,PI],[spine+half+.75,-10.4,0]] as const)postSign(k,S,x,z,yaw,[['crossing',.6]],2.6)
 // Bus stop plate where the front door of the stopped bus opens.
 postSign(k,S,busStopX-5.6,avenue-half-.6,PI/2,[['busStop',.5]],2.9)
 // Streetlights: staggered along each sidewalk, clear of crossings.
 for(const x of [-82,-60,-38,-20,18,38,60,82])streetlight(k,x,avenue+half+.75,PI)
 for(const x of [-71,-49,-27,20,39,61,83])streetlight(k,x,avenue-half-.75,0)
 for(const x of [-83,-57,-31,-14,14,37,57,83])streetlight(k,x,street-sh-.75,0)
 for(const x of [-70,-44,-20,17,44,70])streetlight(k,x,street+sh+.75,PI)
 for(const z of [-6,27])streetlight(k,spine-half-.75,z,PI/2)
 for(const z of [-2,31])streetlight(k,spine+half+.75,z,-PI/2)
 root.add(S.mesh())
 lamps(root)
 const state={value:groups.map(()=>0)}
 root.add(L.mesh(state))
 return {tick(t:number){
  groups.forEach(([j,g,kind],i)=>{
   if(kind==='car'){const s=signalAt(t,j,g);state.value[i]=s==='red'?0:s==='yellow'?1:2}
   else{const w=walkAt(t,j,g);state.value[i]=w==='stop'?0:w==='walk'||t%1<.5?2:3}
  })
 }}
}

import * as T from 'three'
import {box,oval,shape,group,batch} from './toys.ts'
import {span,rise} from '../world/harbor.ts'
import {waterparkDeck as deck,waterparkGate as gate,waterparkPools as pools,waterparkProps,waterparkSwimming,waterparkPoolFloor,waterparkSlidePoint,waterparkSlideDuration} from '../world/waterpark.ts'
const cream=0xf4e5c4,wood=0xa86e48,teal=0x348d8a,navy=0x315966,coral=0xe77968,aqua=0x88dbd1
const round=new T.CylinderGeometry(1,1,1,14)
const torus=new T.TorusGeometry(.53,.105,8,28)
let swimmers:{root:T.Group,rings:T.Mesh[],drops:T.Mesh[]}[]=[]
const poolClock={value:0}
function waterMaterial(){
 const mat=new T.MeshStandardMaterial({color:0x42c9d9,transparent:true,opacity:.42,roughness:.23,metalness:.03,depthWrite:false,side:T.DoubleSide})
 mat.onBeforeCompile=shader=>{
  shader.uniforms.parkTime=poolClock
  shader.vertexShader='varying vec2 poolUV;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\npoolUV=uv;')
  shader.fragmentShader='uniform float parkTime; varying vec2 poolUV;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 uv=poolUV*vec2(34.,26.);
   float a=sin(uv.x+.7*sin(uv.y*.48+parkTime*.9)+parkTime*1.7);
   float b=sin(uv.y*.84+.74*sin(uv.x*.53-parkTime*.7)-parkTime*.98);
   float caustic=pow(max(0.,1.-abs(a+b)),12.);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.67,.98,.94),caustic*.24);
   diffuseColor.rgb*=.93+.07*sin(uv.x*.31+uv.y*.19+parkTime*.45);`)
 }
 mat.customProgramCacheKey=()=> 'seaside-pool-v2'
 return mat
}
function gateSign(root:T.Group){
 if(typeof document==='undefined')return
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128
 const c=canvas.getContext('2d');if(!c)return
 c.fillStyle='#fff3d8';c.fillRect(0,0,512,128);c.strokeStyle='#287f7d';c.lineWidth=12;c.strokeRect(5,5,502,118)
 c.fillStyle='#275f63';c.font='bold 58px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('파도 워터파크',256,66)
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
 const m=new T.Mesh(new T.PlaneGeometry(2.36,.59),new T.MeshBasicMaterial({map:tex}))
 m.position.set(-10.43,deck.y+2.68,(gate.back+gate.front)/2);m.rotation.y=Math.PI/2;root.add(m)
}
function slab(parent:T.Group,l:number,r:number,b:number,f:number){
 const cols=Math.max(1,Math.ceil((r-l)/.64)),rows=Math.max(1,Math.ceil((f-b)/1.0))
 const w=(r-l)/cols,d=(f-b)/rows
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)
  box(parent,[0xddc59b,0xe5cea6,0xd6bd91][(i*7+j*5)%3]!,l+w*(i+.5),deck.y-.085,b+d*(j+.5),w-.014,.17,d-.016)
}
function rail(root:T.Group,x0:number,z0:number,x1:number,z1:number,glass=false){
 const d=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.ceil(d/.82))
 for(let i=0;i<=n;i++){
  const t=i/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t
  box(root,cream,x,deck.y+.49,z,.12,.98,.12)
  box(root,navy,x,deck.y+1.02,z,.21,.09,.21)
 }
 for(const y of glass?[1.01]:[.42,1.01]){
  const b=box(root,glass?cream:teal,(x0+x1)/2,deck.y+y,(z0+z1)/2,d,.095,.095)
  b.rotation.y=-Math.atan2(z1-z0,x1-x0)
 }
}
function lifering(root:T.Group,x:number,z:number){
 const ring=group(root,x,deck.y+.76,z)
 ring.rotation.y=Math.PI/2
 shape(ring,torus,coral,0,0,0,.62,.62,.62)
 for(let a=0;a<4;a++){
  const b=a*Math.PI/2
  const patch=box(ring,cream,.33*Math.cos(b),.33*Math.sin(b),0,.14,.15,.16)
  patch.rotation.z=b
 }
}
function lounger(root:T.Group,x:number,z:number,color:number){
 const g=group(root,x,deck.y,z)
 for(const xx of [-.64,.64])for(const zz of [-.36,.36])box(g,wood,xx,.19,zz,.13,.37,.13)
 box(g,wood,0,.39,0,1.57,.13,.88)
 box(g,color,-.23,.49,0,.94,.15,.78)
 const back=box(g,color,.52,.65,0,.65,.142,.78);back.rotation.z=.57
 box(g,cream,.66,.79,0,.26,.11,.55).rotation.z=.57
}
function umbrella(root:T.Group,x:number,z:number,c:number){
 shape(root,round,wood,x,deck.y+1.18,z,.055,2.36,.055)
 const g=group(root,x,deck.y+2.36,z)
 const cloth=new T.ConeGeometry(.88,.38,8)
 shape(g,cloth,c,0,.06,0)
 for(let i=0;i<8;i++){const a=i*Math.PI/4;oval(g,cream,.72*Math.cos(a),-.09,.72*Math.sin(a),.18,.10,.18)}
 oval(g,navy,0,.26,0,.085)
}
function cabin(root:T.Group){
 const g=group(root,-24,deck.y,111.8)
 box(g,cream,0,1.05,0,2.51,2.08,2.11)
 box(g,teal,0,2.17,0,2.76,.22,2.35)
 for(let j=-3;j<=3;j++)box(g,j%2?teal:cream,j*.35,2.07,1.22,.35,.18,.46).rotation.x=.2
 for(const s of [-1,1]){
  box(g,navy,s*.59,.94,1.075,.87,1.76,.09)
  box(g,aqua,s*.59,1.24,1.135,.65,.74,.06)
  box(g,cream,s*.59,.64,1.135,.71,.35,.06)
  oval(g,wood,s*.59+.28,.92,1.19,.062)
 }
 box(g,navy,0,1.86,1.19,1.65,.25,.11)
}
function slide(root:T.Group){
 // Steps rise towards the flume. Solid slide sides protect the whole trough.
 for(let i=0;i<8;i++){
  const u=(i+.5)/8,p=waterparkSlidePoint(u*1.6)
  box(root,cream,p.x,deck.y+(p.y-deck.y)/2,p.z,.18,p.y-deck.y,.86)
  box(root,teal,p.x,p.y-.065,p.z,.19,.13,.98)
 }
 for(const z of [101.05,102.05])for(const x of [-14.1,-13.55])box(root,navy,x,deck.y+1.32,z,.13,2.65,.13)
 const samples=28
 for(let i=0;i<samples;i++){
  const a=waterparkSlidePoint(1.6+(waterparkSlideDuration-1.6)*i/samples)
  const b=waterparkSlidePoint(1.6+(waterparkSlideDuration-1.6)*(i+1)/samples)
  const delta=new T.Vector3(b.x-a.x,b.y-a.y,b.z-a.z),len=delta.length()
  if(len<.001)continue
  const dx=b.x-a.x,dz=b.z-a.z,flat=Math.hypot(dx,dz)
  const g=group(root,(a.x+b.x)/2,(a.y+b.y)/2+.012,(a.z+b.z)/2)
  // Segment coordinate: local Z along horizontal path, pitch down the incline.
  g.rotation.set(-Math.atan2(delta.y,flat),Math.atan2(dx,dz),0,'YXZ')
  box(g,coral,0,0,0,.87,.14,len+.065)
  box(g,cream,0,.085,0,.67,.035,len+.07)
  for(const s of [-1,1])box(g,coral,s*.44,.13,0,.13,.27,len+.065)
  if(i%5===0&&a.y>deck.y+.4)box(root,navy,(a.x+b.x)/2,deck.y+(a.y-deck.y)/2,(a.z+b.z)/2,.10,a.y-deck.y,.1)
 }
}
export function waterparkView(parent:T.Object3D){
 const root=group(parent);root.scale.set(1/span,1/rise,1/span);root.name='seaside-waterpark'
 const dry=group(root)
 // Real columns extend all the way to the local seabed, under the deck.
 for(const x of [-25.6,-20.2,-15.3,-10.8])for(const z of [99.1,104,109.5,113]){
  box(dry,0xa7a8a0,x,-4.21,z,.66,8.58,.66)
  box(dry,navy,x,-.23,z,.83,.27,.83)
 }
 for(const z of [deck.back+.22,deck.front-.22])box(dry,wood,(deck.left+deck.right)/2,deck.y-.36,z,deck.right-deck.left,.35,.38)
 const xs=[deck.left,...pools.flatMap(p=>[p.left,p.right]),deck.right].sort((a,b)=>a-b)
 const zs=[deck.back,...pools.flatMap(p=>[p.back,p.front]),deck.front].sort((a,b)=>a-b)
 for(let i=0;i<xs.length-1;i++)for(let j=0;j<zs.length-1;j++){
  const l=xs[i]!,r=xs[i+1]!,b=zs[j]!,f=zs[j+1]!,x=(l+r)/2,z=(b+f)/2
  if(!pools.some(p=>x>p.left&&x<p.right&&z>p.back&&z<p.front))slab(dry,l,r,b,f)
 }
 slab(dry,gate.left,gate.right,gate.back,gate.front)
 box(dry,wood,(gate.left+gate.right)/2,deck.y-.27,gate.back+.19,gate.right-gate.left,.22,.23)
 box(dry,wood,(gate.left+gate.right)/2,deck.y-.27,gate.front-.19,gate.right-gate.left,.22,.23)
 rail(dry,gate.left,gate.back+.035,gate.right,gate.back+.035);rail(dry,gate.left,gate.front-.035,gate.right,gate.front-.035)
 rail(dry,deck.right-.04,deck.back,deck.right-.04,gate.back)
 rail(dry,deck.right-.04,gate.front,deck.right-.04,deck.front)
 rail(dry,deck.left,deck.back,deck.right,deck.back)
 rail(dry,deck.left,deck.front,deck.right,deck.front)
 rail(dry,deck.left,deck.back,deck.left,pools[0].back)
 rail(dry,deck.left,pools[0].front,deck.left,deck.front)
 rail(dry,deck.left,pools[0].back,deck.left,pools[0].front,true)
 // Pool basin retaining walls: true support below the floor, no water over solid deck.
 for(const p of pools){
  const w=p.right-p.left,d=p.front-p.back,x=(p.left+p.right)/2,z=(p.back+p.front)/2
  box(dry,0x73a9b5,x,deck.y-p.depth-.13,z,w,.24,d)
  for(const xx of [p.left,p.right])box(dry,0xa5d7cd,xx,deck.y-p.depth/2-.01,z,.10,p.depth,d)
  for(const zz of [p.back,p.front])box(dry,0xa5d7cd,x,deck.y-p.depth/2-.01,zz,w,p.depth,.10)
 }
 lifering(dry,deck.right-.1,gate.back-.7)
 for(const [i,p] of waterparkProps.slice(0,3).entries()){
  const x=(p.left+p.right)/2,z=(p.back+p.front)/2
  lounger(dry,x,z,[teal,coral,aqua][i]!)
  umbrella(dry,x,z+.48,[cream,0xffc79c,0xa9dcd1][i]!)
 }
 cabin(dry);slide(dry)
 // Open gate header and lifeguard rack.
 for(const zz of [gate.back+.08,gate.front-.08])box(dry,navy,-10.63,deck.y+1.34,zz,.18,2.68,.18)
 box(dry,teal,-10.63,deck.y+2.64,(gate.back+gate.front)/2,.28,.30,gate.front-gate.back+.24)
 batch(dry);gateSign(root)
 // Ocean glass and nonplanar pool floors remain individual, lightweight meshes.
 const glass=new T.MeshPhysicalMaterial({color:0xaee8eb,transparent:true,opacity:.24,roughness:.2,metalness:0,depthWrite:false,side:T.DoubleSide})
 const panel=new T.Mesh(new T.BoxGeometry(.05,.89,pools[0].front-pools[0].back),glass)
 panel.position.set(deck.left,deck.y+.52,(pools[0].back+pools[0].front)/2);root.add(panel)
 for(const p of pools){
  const w=p.right-p.left,d=p.front-p.back,x=(p.left+p.right)/2,z=(p.back+p.front)/2
  const mesh=new T.PlaneGeometry(w,d,Math.ceil(w/.4),Math.ceil(d/.4));mesh.rotateX(-Math.PI/2);mesh.translate(x,0,z)
  const pos=mesh.attributes.position!,colors=new Float32Array(pos.count*3)
  for(let i=0;i<pos.count;i++){
   const xx=pos.getX(i),zz=pos.getZ(i)
   pos.setY(i,waterparkPoolFloor(p,xx,zz)-.025)
   const c=new T.Color((Math.round(xx*3)+Math.round(zz*3))%4===0?0x7ac7c9:0xb0e4d8);c.toArray(colors,i*3)
  }
  mesh.setAttribute('color',new T.BufferAttribute(colors,3));mesh.computeVertexNormals()
  root.add(new T.Mesh(mesh,new T.MeshStandardMaterial({vertexColors:true,roughness:.85})))
  const water=new T.Mesh(new T.PlaneGeometry(w,d),waterMaterial())
  water.rotation.x=-Math.PI/2;water.position.set(x,deck.y-.085,z);water.renderOrder=2;root.add(water)
 }
 const overflow=new T.Mesh(new T.PlaneGeometry(pools[0].front-pools[0].back,2.15),new T.MeshStandardMaterial({color:0x8bdcdf,transparent:true,opacity:.58,side:T.DoubleSide,depthWrite:false}))
 overflow.rotation.y=Math.PI/2;overflow.position.set(deck.left-.075,-.91,(pools[0].back+pools[0].front)/2);root.add(overflow)
 swimmers=Array.from({length:4},()=>{
  const fx=group(root);fx.visible=false
  const rings=Array.from({length:3},()=>{const m=new T.Mesh(new T.RingGeometry(.77,.86,30),new T.MeshBasicMaterial({color:0xd9ffff,transparent:true,opacity:.5,depthWrite:false,side:T.DoubleSide}));m.rotation.x=-Math.PI/2;m.renderOrder=3;fx.add(m);return m})
  const drops=Array.from({length:6},()=>{const m=new T.Mesh(new T.SphereGeometry(.045,6,4),new T.MeshBasicMaterial({color:0xb5f9ff}));fx.add(m);return m})
  return {root:fx,rings,drops}
 })
}
export function waterparkFrame(t:number,people:readonly {x:number,y:number,z:number,visible?:boolean}[]){
 poolClock.value=t
 swimmers.forEach((fx,i)=>{
  const p=people[i]
  fx.root.visible=!!p&&p.visible!==false&&waterparkSwimming(p.x,p.z)&&p.y<deck.y+.16
  if(!fx.root.visible||!p)return
  fx.root.position.set(p.x,deck.y-.063,p.z)
  fx.rings.forEach((m,j)=>{const phase=(t*.9+j/3)%1;m.scale.setScalar(.45+phase*1.2);(m.material as T.MeshBasicMaterial).opacity=(1-phase)*.6})
  fx.drops.forEach((m,j)=>{const a=j*2.4+t*2.7,phase=(t*2+j*.17)%1,d=.25+phase*.52;m.position.set(Math.cos(a)*d,.09+Math.sin(Math.PI*phase)*.27,Math.sin(a)*d)})
 })
}

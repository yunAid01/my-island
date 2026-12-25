import * as T from 'three'
import {rise} from '../world/harbor.ts'
import {spanFor} from '../world/scale.ts'
import {carve} from './carvings.ts'
import {kerbGeometry} from './stone-path.ts'
import {box,group,shape} from './toys.ts'
import {litGlass} from './window-glow.ts'

// The old monuments of the voyage islands, built in player metres inside the
// stretched terrain so a block stays square and a column stays round.
const {sin,cos,PI}=Math,tau=PI*2
export function metres(parent:T.Object3D,id:'lava'|'desert'|'moon'|'squirrel',x:number,y:number,z:number){
 const g=group(parent,x,y,z),unit=spanFor(id)
 g.scale.set(1/unit,1/rise,1/unit)
 return g
}
// One buffer of each cut stone, kept between visits.
const once=<G extends T.BufferGeometry>(make:()=>G)=>{let g:G|undefined;return ()=>g??=make()}
const crisp=(g:T.BufferGeometry)=>{const flat=g.toNonIndexed();g.dispose();flat.computeVertexNormals();return flat}
const cut=once(kerbGeometry),round=once(()=>new T.CylinderGeometry(1,1,1,24)),tapered=once(()=>new T.CylinderGeometry(.62,1,1,8))
const globe=once(()=>new T.SphereGeometry(1,14,10)),capstone=once(()=>crisp(new T.ConeGeometry(1,1,4,1)))
const moonHorn=once(()=>{
 const moon=new T.Shape()
 moon.absarc(0,0,1.7,-1.25,1.25,false);moon.absarc(-.95,0,1.42,.95,-.95,true);moon.closePath()
 return new T.ExtrudeGeometry(moon,{depth:.4,bevelEnabled:true,bevelSize:.07,bevelThickness:.07,bevelSegments:2,curveSegments:18})
})
const hash=(i:number,j=0)=>{const v=sin(i*127.1+j*311.7)*43758.5453;return v-Math.floor(v)}

// Ten courses of dressed blocks, with a stair, a portal and a gilded cap. The
// base keeps the square that walkers already go around.
export function pyramid(parent:T.Object3D,w:number){
 const g=metres(parent,'desert',0,0,0),unit=spanFor('desert'),block=cut()
 const sand=[0xe9b873,0xdda35d,0xf2c987,0xd6964f,0xe4ad68] as const,joint=0xa8683a,gold=0xffcc4d
 const levels=Array.from({length:10},(_,j)=>({half:w*(1-j*.09)*unit/2,from:j?(j*w*.098-.24-w*.1)*rise:-3.1*rise,to:(j===0?w*.1:j*w*.098-.24+w*.1)*rise}))
 for(const [j,l] of levels.entries()){
  if(j)l.from=levels[j-1]!.to-.02
  const h=l.to-l.from
  // A recessed core closes the joints between neighbouring blocks.
  box(g,joint,0,l.from+h/2-.05,0,l.half*2-.7,h-.06,l.half*2-.7)
  const rows=j===0?[[l.to-1.1,1.1],[l.to-2.3,1.2],[l.to-3.6,1.3]] as const:[[l.from,h]] as const
  for(const [r,[y,tall]] of rows.entries()){
   const count=Math.max(1,Math.round(l.half*2/2.5)),size=l.half*2/count
   for(let side=0;side<4;side++)for(let i=0;i<count;i++){
    const n=hash(i+j*17,side*7+r*3),at=(i+.5)*size-l.half,deep=1.1+.3*n
    // The stair and the portal interrupt the southern face.
    if(side===0&&Math.abs(at)<1.7&&(j>0||r<3))continue
    const out=l.half-deep/2-.09*hash(i,side+j)
    const m=shape(g,block,sand[Math.floor(n*5)]!,side%2?(side===1?out:-out):at,y,side%2?at:side===0?out:-out,size*.985,tall*.985,deep)
    if(side%2)m.rotation.y=PI/2
   }
  }
 }
 const front=levels[0]!.half
 // Two treads to a course, held between low cheeks.
 for(const [j,l] of levels.entries()){
  if(!j||j===9)continue
  const last=levels[j-1]!,h=l.to-last.to,run=last.half-l.half
  for(let k=0;k<4;k++)shape(g,block,k%2?0xf6d9a0:0xeac382,0,last.to-.05,l.half+run*(.86-.25*k),3,h*(k+1)/4+.05,run*.27)
  box(g,0xe4ad68,0,(l.from+l.to)/2,l.half-.6,3.3,h,1.2)
  for(const s of [-1,1])shape(g,block,0xcf8f4c,s*1.72,last.to-.05,l.half+run*.42,.46,h+.36,run*1.06)
 }
 const top=levels[0]!.to
 box(g,0x5a3526,0,top-1.9,front-.95,3,3.7,.5)
 box(g,0x2f7f78,0,top-2.05,front-.66,1.9,2.9,.14)
 for(const s of [-1,1]){
  box(g,gold,s*.06,top-2.05,front-.57,.07,2.8,.06)
  shape(g,block,0xf2c987,s*1.35,top-3.7,front-.45,.78,3.1,.82)
  shape(g,block,gold,s*1.35,top-.62,front-.45,.9,.18,.92)
 }
 shape(g,block,0xf2c987,0,top-.46,front-.45,3.7,.52,.95)
 carve('spark',g,gold,0,top-.2,front+.06,.24,.24,.16)
 const cap=levels[9]!
 const peak=shape(g,capstone(),gold,0,cap.to+1.12,0,cap.half*1.28,2.3,cap.half*1.28)
 peak.rotation.y=PI/4
 return g
}

// Basalt cools into six-sided columns: each cluster is one tight honeycomb that
// steps down from its heart, paler and clean on the broken tops.
let hex:T.BufferGeometry|undefined
function column(){
 if(hex)return hex
 const rows=[[0,1],[.965,1],[1,.86]] as const,pos:number[]=[],index:number[]=[]
 for(const [y,r] of rows)for(let i=0;i<6;i++)pos.push(r*cos(i*tau/6),y,r*sin(i*tau/6))
 for(let k=0;k<2;k++)for(let i=0;i<6;i++){const a=k*6+i,b=k*6+(i+1)%6;index.push(a,a+6,b,b,a+6,b+6)}
 for(let i=1;i<5;i++)index.push(12,12+i+1,12+i)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index)
 hex=g.toNonIndexed();hex.computeVertexNormals()
 return hex
}
export function basalt(parent:T.Group,x:number,y:number,z:number,wide:number,tall:number,seed:number){
 const g=metres(parent,'lava',x,y,z),r=wide*spanFor('lava')/2.75,high=tall*rise
 g.rotation.y=seed*.7
 const tones=[0x3d2f42,0x4a3548,0x332738,0x57394a] as const
 const spots=[[0,0],...Array.from({length:6},(_,i)=>[cos(i*tau/6+PI/6),sin(i*tau/6+PI/6)])] as [number,number][]
 for(const [i,[a,b]] of spots.entries()){
  const n=hash(i,seed),h=high*(i?.46+.44*n:1)
  const cx=a*r*1.735,cz=b*r*1.735
  shape(g,column(),tones[Math.floor(n*4)]!,cx,-1,cz,r*.985,h+1,r*.985)
  // A worn cap in warmer stone; some still breathe a little heat.
  shape(g,column(),i%3===1?0x8a4f4c:0x6d5266,cx,h-.02,cz,r*.8,.07,r*.8)
 }
}

// The lunar halt: a trussed tower carrying a crescent and two sweeps of rail.
export function lunarHalt(parent:T.Object3D){
 const g=metres(parent,'moon',0,0,0)
 const iron=0x4d4680,pale=0xcfcaf0,rail=0x9fe3ff,brass=0xffd27a,stone=0x8b84ba
 const drum=round(),taper=tapered()
 for(const [r,y,c] of [[5.2,.25,stone],[4.7,.6,pale],[4.2,.86,stone]] as const)shape(g,drum,c,0,y,0,r,.42,r)
 for(let i=0;i<16;i++){const a=i*tau/16;shape(g,cut(),i%2?pale:0xb3aee0,4.95*cos(a),.42,4.95*sin(a),1.7,.32,.5).rotation.y=-a+PI/2}
 for(let i=0;i<4;i++){
  const a=i*PI/2+PI/4,x=cos(a),z=sin(a)
  const leg=shape(g,taper,iron,x*2.25,4.5,z*2.25,.34,7.6,.34)
  leg.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(-x*.2,1,-z*.2).normalize())
  shape(g,drum,brass,x*3,1.15,z*3,.52,.24,.52)
 }
 shape(g,drum,0x6f68ad,0,2.7,0,.5,3.8,.5)
 // The turn in the middle of the tower is a small lit waiting room.
 shape(g,drum,iron,0,4.55,0,2.15,.3,2.15);shape(g,drum,0x6f68ad,0,5.6,0,1.75,1.9,1.75);shape(g,drum,brass,0,6.62,0,2.02,.2,2.02)
 for(let i=0;i<8;i++){
  const a=i*tau/8+PI/8,w=group(g,1.74*cos(a),5.62,1.74*sin(a));w.rotation.y=-a+PI/2
  box(w,brass,0,0,0,.86,1.3,.1);litGlass(box(w,0xfff0a8,0,0,.05,.66,1.1,.1),0xfff0a8,.25,1.4)
  box(w,brass,0,0,.09,.05,1.1,.07)
 }
 shape(g,taper,iron,0,7.5,0,1.9,1.6,1.9);shape(g,drum,pale,0,8.36,0,1.45,.22,1.45)
 // Rails sweep over the tower on curved ties, as the old canopy did.
 const arc=(t:number)=>({x:t*7.6,y:9.1+1.7*(1-t*t)+.2})
 for(let i=0;i<22;i++){
  const a=arc(-1+i*2/22),b=arc(-1+(i+1)*2/22),mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2},turn=Math.atan2(b.y-a.y,b.x-a.x)
  for(const s of [-1,1])box(g,rail,mid.x,mid.y+.2,s*1.02,.8,.17,.17).rotation.z=turn
  box(g,i%2?0x7a72b8:0x8f88cc,mid.x,mid.y,0,.42,.16,2.9).rotation.z=turn
  box(g,iron,mid.x,mid.y-.22,0,.8,.2,.9).rotation.z=turn
 }
 for(const s of [-1,1]){
  const end=arc(s)
  shape(g,taper,iron,end.x,end.y/2+.1,0,.42,end.y-.3,.42);shape(g,drum,brass,end.x,.95,0,.75,.3,.75);shape(g,drum,stone,end.x,.2,0,1.2,1.3,1.2)
  litGlass(shape(g,globe(),0xfff2b8,end.x,end.y+.72,0,.42,.42,.42),0xfff2b8,.3,1.5)
 }
 shape(g,moonHorn(),brass,.1,13,-.2).rotation.z=.35
 box(g,brass,0,11.3,0,.16,1.1,.16)
 return g
}

// Weathered boulders: one lumpy, settled form instead of a twelve-sided die.
let weathered:T.BufferGeometry|undefined
export function boulderGeometry(){
 if(weathered)return weathered
 const g=new T.SphereGeometry(1,14,9),p=g.attributes.position!,v=new T.Vector3()
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i)
  const flat=Math.round(v.x*2.1)*.09+Math.round(v.z*2.3+v.y)*.07
  v.multiplyScalar(.93+.1*sin(v.x*3.1+v.y*2)+.08*cos(v.z*3.7-v.x)+.25*flat*flat)
  if(v.y>.62)v.y=.62+(v.y-.62)*.35
  p.setXYZ(i,v.x,v.y,v.z)
 }
 // The seam of the sphere shares one normal, so no line runs down the back.
 g.computeVertexNormals()
 const n=g.attributes.normal!
 for(let j=0;j<=9;j++){
  const a=j*15,b=a+14
  v.set(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize()
  n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)
 }
 return weathered=g
}

// A broad stair winds round the trunk on brackets, with a rope along its edge.
export function trunkStair(parent:T.Object3D,y:number){
 const g=metres(parent,'squirrel',0,y,0),plank=cut(),count=35
 const post=(i:number)=>{const a=-i*.29;return new T.Vector3(24.6*cos(a),(.13*i-1.4)*rise+.25,24.6*sin(a))}
 for(let i=0;i<count;i++){
  const step=group(g,0,(.13*i-1.4)*rise,0)
  step.rotation.y=i*.29
  for(let k=0;k<3;k++)shape(step,plank,[0xe0a566,0xd3945a,0xeab677][(i+k)%3]!,21.3,-.16,(k-1)*2.5,7.4,.42,2.42)
  const arm=box(step,0x7a4630,20.4,-1.05,0,5.4,.5,.75);arm.rotation.z=.32
  box(step,0x7a4630,24.6,.72,0,.3,1.5,.3);box(step,0xf0c070,24.6,1.5,0,.4,.16,.4)
  if(i%3===0){box(step,0x7a4630,24.6,1.72,0,.1,.4,.1);litGlass(box(step,0xffe49a,24.6,2.06,0,.42,.5,.42),0xffe49a,.2,1.5);box(step,0x7a4630,24.6,2.38,0,.56,.14,.56)}
  if(i===count-1)continue
  const a=post(i),b=post(i+1)
  a.y+=1.05;b.y+=1.05
  for(let k=0;k<4;k++){
   const p=a.clone().lerp(b,k/4),q=a.clone().lerp(b,(k+1)/4),sag=(t:number)=>-.42*Math.sin(PI*t)
   p.y+=sag(k/4);q.y+=sag((k+1)/4)
   const rope=box(g,0xe8cf9c,(p.x+q.x)/2,(p.y+q.y)/2,(p.z+q.z)/2,.11,.11,p.distanceTo(q)+.05)
   rope.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),q.sub(p).normalize())
  }
 }
}

// The great trunk: buttress roots flare into the ground and flutes run upwards.
export function ancientTrunk(parent:T.Object3D,radius:number,low:number,high:number){
 const g=metres(parent,'squirrel',0,0,0),r=radius*spanFor('squirrel'),rows=26,cols=72
 const pos:number[]=[],tint:number[]=[],index:number[]=[],bark=new T.Color(0x6f3c28),lit=new T.Color(0xb06a41),moss=new T.Color(0x8a8f3e),c=new T.Color()
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const t=j/rows,a=(i%cols)*tau/cols,y=(low+(high-low)*t)*rise
  const flare=Math.exp(-Math.max(0,y)*.42),root=cos(a*7+.5*sin(a*2))
  const flute=.5+.5*cos(a*21+1.6*sin(y*.23+a*3)+y*.09)
  const d=r*(1-.2*t)*(.93+flare*(.02+.1*Math.max(0,root)))+.42*(flute-.5)
  pos.push(d*cos(a),y,d*sin(a))
  c.copy(bark).lerp(lit,flute**1.6*.85).lerp(moss,flare*.45*Math.max(0,cos(a*3+1)))
  c.multiplyScalar(.92+.12*hash(i%cols,j));tint.push(c.r,c.g,c.b)
  if(i<cols&&j<rows){const k=j*(cols+1)+i;index.push(k,k+cols+1,k+1,k+1,k+cols+1,k+cols+2)}
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(tint,3));geo.setIndex(index);geo.computeVertexNormals()
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.9}))
 mesh.castShadow=mesh.receiveShadow=true;g.add(mesh);g.userData.skin=true
 return g
}

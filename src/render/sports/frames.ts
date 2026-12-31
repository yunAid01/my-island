import * as T from 'three'
import {benchAt,courtBench,courtHalf,courtRoad,local,fenceInset,futsal,gateHalf,hoops,tennis,type Court} from '../../world/sports/courts.ts'
import {joiner,type Joiner} from '../parts/house-kit.ts'
import {brickLane,laneSlabs} from '../highland/park/paving.ts'

const post=0x3f6f5c,cream=0xfff4dc,oak=0xb57a48,stone=0xd9ccb4,steel=0x6d7f88,red=0xd9573f
export const fenceHigh=2.3
// Netting: one small tile of crossed cords, clear in between.
function cords(size:number,thick:number,slant:boolean){
 const n=64,at=new Uint8Array(n*n*4)
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const a=slant?(i+j)%n:i,b=slant?(i-j+n)%n:j,on=Math.min(a,n-a)<thick||Math.min(b,n-b)<thick
  at.set([255,255,255,on?255:0],(j*n+i)*4)
 }
 const t=new T.DataTexture(at,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true
 t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.anisotropy=8;t.repeat.set(1/size,1/size);t.needsUpdate=true;return t
}
const netting=(name:string,color:number,size:number,thick:number,slant:boolean,opacity:number)=>{
 const m=new T.MeshStandardMaterial({name,color,map:cords(size,thick,slant),transparent:true,opacity,depthWrite:false,side:T.DoubleSide,roughness:.9});return m
}
let made:Record<'wire'|'mesh',T.Material>|undefined
const nets=()=>made??={wire:netting('court-wire',0x2f5c4b,.3,3.2,true,.85),mesh:netting('court-net',0xfffcf0,.17,5,false,.95)}
type P3=readonly [number,number,number]
// Flat panels of netting, measured in metres so the cords keep one size.
function panels(){
 const at:number[]=[],uv:number[]=[]
 return {add(a:P3,b:P3,c:P3,d:P3){
  const long=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),low=Math.hypot(d[0]-a[0],d[1]-a[1],d[2]-a[2]),high=Math.hypot(c[0]-b[0],c[1]-b[1],c[2]-b[2])
  for(const [p,u,v] of [[a,0,0],[b,long,0],[c,long,high],[a,0,0],[c,long,high],[d,0,low]] as const){at.push(...p);uv.push(u,v)}
 },mesh(name:string,m:T.Material){
  const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(at,3)).setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals()
  const o=new T.Mesh(g,m);o.name=name;o.userData.ownGeometry=true;return o
 }}
}
function fence(k:Joiner,c:Court,wire:ReturnType<typeof panels>){
 const w=c.w-fenceInset,d=c.d-fenceInset,g=gateHalf
 const run=(a:readonly [number,number],b:readonly [number,number])=>{
  const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/2)),ry=-Math.atan2(b[1]-a[1],b[0]-a[0]),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
  for(let i=0;i<=n;i++){const t=i/n,u=a[0]+(b[0]-a[0])*t,v=a[1]+(b[1]-a[1])*t;k.pole(post,u,fenceHigh/2,v,.045,fenceHigh);k.ball(cream,u,fenceHigh+.03,v,.07)}
  for(const h of [.14,fenceHigh-.06])k.box(post,x,h,z,l,.055,.055,{ry})
  // A low kerb the netting stands on.
  k.box(stone,x,.04,z,l+.16,.12,.17,{ry})
  wire.add([a[0],.12,a[1]],[b[0],.12,b[1]],[b[0],fenceHigh-.06,b[1]],[a[0],fenceHigh-.06,a[1]])
 }
 const edge=c.gate*(courtHalf(c).z-fenceInset),at=local(c,{x:c.x+c.gateX,z:c.z+edge}),s=c.gate
 if(c.turn){run([-s*w,-d],[-s*w,d]);run([-w,-d],[w,-d]);run([-w,d],[w,d]);run([s*w,-d],[s*w,at.v-g]);run([s*w,at.v+g],[s*w,d])}
 else{run([-w,-s*d],[w,-s*d]);run([-w,-d],[-w,d]);run([w,-d],[w,d]);run([-w,s*d],[at.u-g,s*d]);run([at.u+g,s*d],[w,s*d])}
 // The gateway: two stout posts, a beam and the board above it.
 k.within(at.u,0,at.v,{ry:-c.turn},()=>{
  for(const e of [-1,1]){k.box(oak,e*g,1.4,0,.17,2.8,.17);k.box(stone,e*g,.1,0,.32,.22,.32);k.ball(cream,e*g,2.86,0,.1)}
  k.box(oak,0,2.62,0,g*2+.5,.13,.15);k.box(stone,0,.02,0,g*2-.2,.07,.26)
 })
}
function bench(k:Joiner,c:Court){
 const p=benchAt(c)
 k.within(p.u,0,p.v,{ry:p.yaw},()=>{
  const {half}=courtBench
  for(let i=0;i<3;i++)k.box(oak,0,.46,-.17+i*.17,half*2,.055,.15)
  for(let i=0;i<2;i++)k.box(oak,0,.7+i*.17,-.29-i*.03,half*2,.13,.045,{rx:-.16})
  for(const e of [-1,1]){k.box(steel,e*(half-.2),.23,.13,.07,.46,.07);k.box(steel,e*(half-.2),.45,-.27,.07,.9,.07,{rx:-.1})}
 })
}
function rounded(k:Joiner,c:Court){
 // A stone kerb round the coat, so its edge never frays into the lawn.
 for(const e of [-1,1]){k.box(stone,0,.0,e*(c.d-.02),c.w*2+.12,.1,.12);k.box(stone,e*(c.w-.0),.0,0,.12,.1,c.d*2+.1)}
}
function tennisNet(k:Joiner,mesh:ReturnType<typeof panels>){
 const {net,post:v}=tennis,sag=.06,n=10
 for(const e of [-1,1]){k.pole(post,0,(net+.12)/2,e*v,.055,net+.12);k.ball(cream,0,net+.14,e*v,.075)}
 const top=(t:number)=>net+.05-sag*(1-(2*t-1)**2)
 for(let i=0;i<n;i++){
  const a=-v+2*v*i/n,b=-v+2*v*(i+1)/n,p=top(i/n),q=top((i+1)/n)
  mesh.add([0,.05,a],[0,.05,b],[0,q,b],[0,p,a])
  k.box(cream,0,(p+q)/2,(a+b)/2,.045,.085,Math.hypot(b-a,q-p)+.01,{rx:-Math.atan2(q-p,b-a)})
 }
 k.box(cream,0,(top(.5)+.05)/2,0,.03,top(.5)-.05,.06)
 // The umpire's high chair behind the far post.
 k.within(0,0,-v-1.05,{},()=>{
  for(const a of [-1,1])for(const b of [-1,1])k.box(oak,a*.3,.72,b*.26,.06,1.46,.06,{rz:a*.07,rx:-b*.06})
  k.box(cream,0,1.45,0,.56,.07,.5);k.box(cream,0,1.78,-.22,.56,.5,.05,{rx:-.1});for(let i=0;i<4;i++)k.box(oak,0,.28+i*.3,.33-i*.025,.56,.045,.06)
 })
}
function hoop(k:Joiner,mesh:ReturnType<typeof panels>,e:number){
 const {rim,high,ring,board,pole}=hoops,at=(u:number)=>e*u
 k.pole(steel,at(pole),1.55,0,.1,3.1);k.pole(red,at(pole),.65,0,.15,1.3);k.box(stone,at(pole),.05,0,.6,.14,.6)
 k.box(steel,at((pole+board)/2+.05),3.1,0,pole-board-.02,.1,.1);k.box(steel,at((pole+board)/2+.05),2.75,0,pole-board+.1,.07,.07,{rz:e*.55})
 // Board, its painted frame and square.
 k.box(cream,at(board+.05),high+.46,0,.07,1.16,1.72)
 for(const s of [-1,1]){k.box(red,at(board+.01),high+.46+s*.55,0,.02,.06,1.72);k.box(red,at(board+.01),high+.46,s*.83,.02,1.16,.06);k.box(red,at(board+.01),high+.34,s*.3,.02,.44,.045)}
 k.box(red,at(board+.01),high+.56,0,.02,.045,.64);k.box(red,at(board+.01),high+.12,0,.02,.045,.64)
 k.box(red,at((rim+ring+board)/2),high-.01,0,board-rim-ring+.05,.05,.16)
 const circle=new T.TorusGeometry(ring,.024,7,28).rotateX(Math.PI/2);k.put(circle,red,at(rim),high,0);circle.dispose()
 const n=14,low=high-.42
 for(let i=0;i<n;i++){
  const a=i/n*Math.PI*2,b=(i+1)/n*Math.PI*2,p=(r:number,h:number,q:number):P3=>[at(rim)+Math.cos(q)*r,h,Math.sin(q)*r]
  mesh.add(p(.19,low,a),p(.19,low,b),p(ring,high-.01,b),p(ring,high-.01,a))
 }
}
function goal(k:Joiner,mesh:ReturnType<typeof panels>,e:number){
 const {long,goal:g,high,depth}=futsal,f=e*(long+.03),b=e*(long+depth),r=.055,back=high-.42
 for(const s of [-1,1]){
  k.pole(cream,f,high/2,s*g,r,high);k.pole(steel,b,back/2,s*g,.03,back);k.box(steel,(f+b)/2,.04,s*g,depth,.05,.05)
  k.tube(steel,.028,[[f,high,s*g],[f+(b-f)*.45,high-.02,s*g],[b,back,s*g]])
  mesh.add([f,.03,s*g],[b,.03,s*g],[b,back,s*g],[f,high,s*g])
 }
 k.pole(cream,f,high,0,r,g*2+r*2,{rx:Math.PI/2});k.pole(steel,b,back,0,.028,g*2,{rx:Math.PI/2});k.box(steel,b,.04,0,.05,.05,g*2)
 mesh.add([b,.03,-g],[b,.03,g],[b,back,g],[b,back,-g]);mesh.add([f,high,-g],[f,high,g],[b,back,g],[b,back,-g])
}
/** All that stands on a court: one painted mesh and two of netting. */
export function courtFrames(c:Court,y:number){
 const k=joiner(1201+c.id.length),wire=panels(),mesh=panels(),root=new T.Group()
 root.position.set(c.x,y,c.z);root.rotation.y=c.turn
 rounded(k,c);fence(k,c,wire);bench(k,c)
 if(c.id==='tennis')tennisNet(k,mesh)
 else for(const e of [-1,1])(c.id==='hoops'?hoop:goal)(k,mesh,e)
 laneSlabs(k,0,[c.z+c.gate*(courtHalf(c).z+.02),courtRoad.z-c.gate*courtRoad.half].map(z=>{const p=local(c,{x:c.x+c.gateX,z});return [p.u,p.v] as const}),{...brickLane,half:gateHalf-.1,kerb:0xe9dcc0})
 root.add(k.bake('court-frame-'+c.id),wire.mesh('court-wire-'+c.id,nets().wire),mesh.mesh('court-net-'+c.id,nets().mesh))
 return root
}

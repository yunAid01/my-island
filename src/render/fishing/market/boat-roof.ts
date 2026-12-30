import * as T from 'three'
import type {Joiner} from '../../parts/house-kit.ts'

// An old fishing boat, turned over, makes the roof of the tackle shop. The
// bow points along +x; every strake is its own band and laps over the next.
const half=2.62
const beam=(u:number)=>1.62*(u>.1?Math.sqrt(Math.max(0,1-Math.min(1,(u-.1)/.9)**2.3)):1-.12*((.1-u)/1.1)**2)
const depth=(u:number)=>1.32+.16*u*u
function strake(k:Joiner,from:number,to:number,color:number,out:number){
 const nu=30,nv=3,points:number[]=[],faces:number[]=[]
 for(const s of [-1,1])for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){
  const u=i/nu*2-1,v=from+(to-from)*j/nv,a=Math.min(.99999,v)*Math.PI/2,lap=out*(1-j/nv)
  const w=beam(u)
  points.push(u*half,depth(u)*Math.sin(a)**.92+.02,s*(w*Math.cos(a)**.8+(w>.02?lap:0)))
  if(i&&j){const n=nv+1,base=s<0?0:(nu+1)*n,p=base+(i-1)*n+j-1;faces.push(...s<0?[p,p+1,p+n,p+1,p+n+1,p+n]:[p,p+n,p+1,p+1,p+n,p+n+1])}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(faces);g.computeVertexNormals()
 k.put(g,color,0,0,0,undefined,.05);g.dispose()
}
export function boatRoof(k:Joiner,y:number){
 k.within(0,y,0,{},()=>{
  const paint=[0x2f7f86,0x2f7f86,0xfff3da,0xf7e6c4,0xfff3da,0xf7e6c4,0xd9553d,0xc94a35]
  paint.forEach((c,i)=>strake(k,i/8,(i+1)/8+.01,c,.045))
  // Gunwale, the flat transom at the stern, and the keel along the ridge.
  for(const s of [-1,1])for(let i=0;i<16;i++){const u=(i+.5)/8-1,a=beam(u-1/16),b=beam(u+1/16),d=half/8;k.box(0x7a4c31,u*half,.03,s*(a+b)/2+s*.03,Math.hypot(d,b-a)+.05,.15,.14,{ry:-s*Math.atan2(b-a,d)})}
  const plate=new T.Shape(),w=beam(-1),tall=depth(-1);plate.moveTo(-w,0);for(let i=0;i<=20;i++){const v=i/20*Math.PI,c=Math.cos(v);plate.lineTo(-Math.sign(c)*w*Math.abs(c)**.8,tall*Math.sin(v)**.92)}
  const cut=new T.ExtrudeGeometry(plate,{depth:.09,bevelEnabled:false});k.put(cut,0xf0dcb4,-half-.05,.02,0,{ry:Math.PI/2},0,p=>Math.abs(p.y%.27)<.03?.8:1);cut.dispose()
  for(let i=1;i<5;i++)k.box(0xa88a5c,-half-.055,i*.27,0,.03,.03,2*w*(1-(i*.27/tall)**2.2)**.45)
  for(let i=0;i<10;i++){const u=(i+.5)/5-1;k.box(0x7a4c31,u*half,depth(u)+.08,0,half/5+.03,.22,.15,{rz:.12*u})}
  k.tube(0x7a4c31,.09,[[half-.12,0,0],[half+.06,.7,0],[half-.14,1.52,0]],7)
  // Rudder and a brass screw at the stern.
  k.box(0xd9553d,-half-.2,1.35,0,.42,.62,.07);k.pole(0xe5b867,-half-.24,.82,0,.07,.2,{rz:Math.PI/2});for(let i=0;i<3;i++)k.within(-half-.33,.82,0,{rx:i*Math.PI*2/3},()=>k.ball(0xe5b867,0,.17,0,.035,.17,.09,{ry:.5}))
 })
}
// The shop's sign is its best catch: a long rod bent over the lane.
export function bigCatch(k:Joiner){
 const rod=[[-1.95,.4,1.3],[-1.62,2.4,1.42],[-1.2,4.2,1.52],[-.5,5.2,1.6],[.55,5.55,1.66],[1.75,5.2,1.7]] as const
 k.tube(0x8b5834,.055,rod,7);k.tube(0xf2d9a0,.062,rod.slice(0,2),7)
 k.pole(0xd9553d,-1.8,1.35,1.36,.09,.34,{rz:-.16});k.pole(0x44575f,-1.68,1.72,1.52,.16,.2,{rx:Math.PI/2});k.ball(0xe5b867,-1.52,1.72,1.66,.05)
 k.tube(0xf4f0e2,.012,[[1.75,5.2,1.7],[1.78,4.8,1.7],[1.78,4.4,1.7]],4)
 k.within(1.78,3.98,1.7,{rz:1.18},()=>{
  const body=new T.SphereGeometry(1,18,11);body.scale(.62,.28,.17);k.put(body,0xf0894c,0,0,0,undefined,0,p=>p.y<-.05?1.28:.9+.12*Math.sin(p.x*20));body.dispose()
  for(const e of [-1,1])k.ball(0xd06b3c,-.72,e*.13,0,.21,.08,.05,{rz:-e*.75});k.ball(0xd06b3c,.02,.29,0,.22,.1,.04,{rz:-.2})
  k.ball(0xfff6e0,.4,.06,.13,.07,.07,.04);k.ball(0x2c2a35,.415,.06,.165,.034,.038,.018)
 })
}

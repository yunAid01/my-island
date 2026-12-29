import * as T from 'three'
import type {IslandId} from '../world/islands.ts'
import type {WoodKind} from '../world/island-trees.ts'
import {softNormals,woodlandGeometry} from './woodland.ts'

// Segmented leaning trunk, a folded midrib with individual split leaflets and fruit.
function palm(nuts:boolean){
 const vertices:number[]=[],colors:number[]=[],paint=new T.Color()
 function face(a:T.Vector3,b:T.Vector3,c:T.Vector3,hex:number){
  paint.setHex(hex)
  for(const p of [a,b,c]){
   vertices.push(p.x,p.y,p.z)
   colors.push(paint.r,paint.g,paint.b)
  }
 }
 const spine=(t:number)=>new T.Vector3(-1.2*t*t,6.4*t,.29*Math.sin(t*Math.PI))
 const ring=(c:T.Vector3,r:number)=>Array.from({length:11},(_,j)=>{
  const a=j*2*Math.PI/11
  return new T.Vector3(r*Math.sin(a),0,r*Math.cos(a)).add(c)
 })
 function join(bottom:T.Vector3[],top:T.Vector3[],color:number){
  bottom.forEach((a,j)=>{
   const k=(j+1)%bottom.length
   face(a,bottom[k]!,top[j]!,color)
   face(top[j]!,bottom[k]!,top[k]!,color)
  })
 }
 let previous=ring(spine(-.08),.74)
 for(let j=0;j<=16;j++){
  const r=.45-.18*j/16+(j===0?.17:0)
  const lip=ring(spine(j/16-.012),r+.04),neck=ring(spine(j/16),r)
  join(previous,lip,[0xa3613d,0xc98651,0xb97543][j%3]!)
  join(lip,neck,0x77402b)
  previous=neck
 }
 const top=spine(1)
 for(let j=0;j<13;j++){
  const a=j*2.4,dx=Math.cos(a),dz=Math.sin(a),len=3.33-.49*(j%3),lift=1.92+.78*(j%3)
  const point=(t:number,w:number,h=0)=>new T.Vector3(dx*t*len-dz*w,t*(lift-3*t)+h,dz*t*len+dx*w).add(top)
  const hue=[0x177958,0x57a947,0x93c838][j%3]!
  for(let k=0;k<10;k++){
   const t=k/10,w=.08+.56*Math.sin(Math.PI*(t+.08)),end=t+.1
   // Continuous golden-green rib and tapered leaflets meet along actual folds.
   // Small connected planes replace broad disconnected arrowhead triangles.
   const rib=.023*(1-t)+.007
   for(const side of [-1,1]){
    const a=point(t,0),b=point(end,0),r0=point(t,rib*side,-.025),r1=point(end,rib*side,-.025)
    face(a,b,r0,0x7fae49);face(r0,b,r1,0x7fae49)
    const mid=Math.min(1,t+.115),tip=Math.min(1,t+.19)
    const left=point(mid,w*side*.62,-.09),right=point(mid,w*side,-.16)
    const peak=point(tip,w*side*.83,-.23)
    face(r0,r1,left,hue);face(r0,left,right,hue)
    face(left,r1,peak,k%3?hue:0x78bc3c);face(left,peak,right,hue)
   }
  }
  if(nuts&&j<5){
   const center=point(.14,0,-.52)
   let last=ring(center.clone().add(new T.Vector3(0,-.34,0)),.08)
   for(const y of [-.2,.08,.24,.35]){
    const next=ring(center.clone().add(new T.Vector3(0,y,0)),.31*Math.sqrt(1-(y/.351)**2))
    join(last,next,y<0?0xaa551f:0xe59731);last=next
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 return softNormals(geo)
}

// Repaint the authored canopy while retaining the original bark, veins and light levels.
const foliage:Record<IslandId,Partial<Record<WoodKind,[number,number]>>>={
 lava:{maple:[0xb42023,0xffc129],pine:[0x482337,0xbd5341],birch:[0x982638,0xff9851]},
 sky:{maple:[0xdf5387,0xffead9],willow:[0x37aaa7,0xaffece]},
 ice:{pine:[0x21647f,0xf1ffff],birch:[0x5091c4,0xf2ffff],willow:[0x6982bb,0xd2eeff]},
 amazon:{maple:[0x126641,0x9bcd38],birch:[0x136745,0x66cc75]},
 deep:{willow:[0x205ba6,0x7cfff1],maple:[0xab3673,0xffbd84],pine:[0x5844b5,0xf790ff]},
 desert:{birch:[0x536826,0xe7cf48],willow:[0x347953,0xabcb53]},
 squirrel:{},
 moon:{birch:[0x7963bd,0xffecfd],pine:[0x373984,0x9dcbff],willow:[0x584591,0xe7c7ff]}
}
export function islandWood(id:IslandId,kind:WoodKind,bare=false){
 if(kind==='palm')return palm(!bare)
 const g=woodlandGeometry(kind),palette=foliage[id][kind]
 if(!palette)return g
 const tint=new T.Color(),low=new T.Color(palette[0]),high=new T.Color(palette[1])
 const color=g.getAttribute('color'),pos=g.getAttribute('position')
 for(let i=0;i<color.count;i++){
  const r=color.getX(i),green=color.getY(i),b=color.getZ(i)
  if(pos.getY(i)<1.38)continue
  if(kind==='maple'?r<.39:green<=b*1.7||green<r*.63)continue
  const l=kind==='maple'?r*.49+green:green*(kind==='pine'?2.5:1.24)
  const tip=pos.getY(i)/g.boundingBox!.max.y
  tint.lerpColors(low,high,T.MathUtils.smoothstep(l*.79+tip*.29,.17,.97))
  color.setXYZ(i,tint.r,tint.g,tint.b)
 }
 return g
}

import * as T from 'three'
import type {Link,Surface,FencePlan} from '../../world/vehicles/custom-links.ts'
import {railJoiner} from '../island-rail/parts.ts'

const tones={stone:[0x9d9a8d,0xb5afa0,0xcfcbc0],brick:[0xc07d56,0xa96545,0xd79a72],timber:[0xb88252,0xa87346,0xd29c68]}
const coord=(p:Surface)=>[p.x,p.y,p.z] as [number,number,number]
function tube(k:ReturnType<typeof railJoiner>,c:number,r:number,a:Surface,b:Surface){k.tube(c,r,[coord(a),coord(b)],6)}
// One indexed surface with shallow skirts anchored to sampled terrain, plus
// one baked bridge rail/plank mesh. The collider is the same sampled profile.
export function customLink(plan:Link){
 const root=new T.Group();root.name='custom-'+plan.kind
 const palette=tones[plan.style],verts:number[]=[],cols:number[]=[],faces:number[]=[]
 const color=new T.Color(),width=5,lower=plan.kind==='bridge'?.14:.07
 for(const [i,station] of plan.stations.entries()){
  for(const [j,p] of station.across.entries()){
   verts.push(p.x,p.y,p.z)
   color.set(palette[(j*3+Math.floor(i/2))%palette.length]!)
   cols.push(color.r,color.g,color.b)
  }
  if(i>0)for(let j=0;j<width-1;j++){
   const a=(i-1)*width+j,b=i*width+j
   faces.push(a,a+1,b,a+1,b+1,b)
  }
 }
 const topCount=verts.length/3
 for(const station of plan.stations)for(const p of station.across){
  verts.push(p.x,p.y-lower,p.z);color.set(palette[1]!);cols.push(color.r,color.g,color.b)
 }
 function skirt(a:number,b:number){faces.push(a,b,b+topCount,a,b+topCount,a+topCount)}
 const last=(plan.stations.length-1)*width
 for(let i=0;i<plan.stations.length-1;i++){
  skirt(i*width,(i+1)*width);skirt((i+1)*width+4,i*width+4)
 }
 for(let j=0;j<4;j++){skirt(j+1,j);skirt(last+j,last+j+1)}
 // Grout and plank seams are a shallow overlay on the same sampled facets.
 // Staggered cross joints keep stone/brick readable from close-up; timber
 // has full-width transverse seams. The profile and collider are unchanged.
 const jointColor=new T.Color(plan.style==='timber'?0x795239:plan.style==='brick'?0x9e6147:0x8b897f)
 function joint(a:Surface,b:Surface,c:Surface,d:Surface){
  const start=verts.length/3
  for(const p of [a,b,c,d]){verts.push(p.x,p.y+.005,p.z);cols.push(jointColor.r,jointColor.g,jointColor.b)}
  faces.push(start,start+1,start+2,start+2,start+1,start+3)
 }
 const blend=(a:Surface,b:Surface,t:number):Surface=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t})
 for(let i=1;i<plan.stations.length;i++){
  const a=plan.stations[i-1]!,b=plan.stations[i]!
  const amount=Math.min(.12,.016/(b.distance-a.distance))
  if(plan.style==='timber'||i%2===0)for(let j=0;j<4;j++){
   joint(blend(a.across[j]!,b.across[j]!,.5-amount),blend(a.across[j+1]!,b.across[j+1]!,.5-amount),
    blend(a.across[j]!,b.across[j]!,.5+amount),blend(a.across[j+1]!,b.across[j+1]!,.5+amount))
  }
  if(plan.style!=='timber')for(const j of i%2?[1,3]:[2]){
   joint(blend(a.across[j-1]!,a.across[j]!,.97),blend(a.across[j]!,a.across[j+1]!,.03),
    blend(b.across[j-1]!,b.across[j]!,.97),blend(b.across[j]!,b.across[j+1]!,.03))
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.setIndex(faces);g.computeVertexNormals()
 root.add(new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.94,side:T.DoubleSide})))
 if(plan.kind==='bridge'){
  const k=railJoiner(914),wood=plan.style==='stone'?0x8a8985:0x785137
  for(const pile of plan.piles){
   const {top,bottom}=pile,h=top.y-bottom.y
   k.box(wood,top.x,bottom.y+h*.5,top.z,.26,h,.26,undefined,.045)
   k.box(0x88857c,top.x,bottom.y+.13,top.z,.43,.28,.43,undefined,.025)
  }
  for(let i=0;i<plan.piles.length;i+=2){
   const a=plan.piles[i]!.top,b=plan.piles[i+1]!.top
   tube(k,wood,.12,{...a,y:a.y-.05},{...b,y:b.y-.05})
  }
  const stations=plan.stations
  for(let i=0;i<stations.length;i+=6){
   const a=stations[i]!,next=stations[Math.min(i+6,stations.length-1)]!
   for(const side of [0,4]){
    const p=a.across[side]!,b=next.across[side]!
    k.box(wood,p.x,p.y+.51,p.z,.13,1.02,.13,undefined,.03)
    k.box(0xe0bc74,p.x,p.y+1.04,p.z,.19,.1,.19)
    if(next!==a){
     for(const h of [.48,.94])tube(k,wood,.055,{...p,y:p.y+h},{...b,y:b.y+h})
     tube(k,wood,.10,{...p,y:p.y-.17},{...b,y:b.y-.17})
    }
   }
  }
  // Endpost at an uneven last interval.
  if((stations.length-1)%6)for(const side of [0,4]){
   const p=stations.at(-1)!.across[side]!
   k.box(wood,p.x,p.y+.51,p.z,.13,1.02,.13);k.box(0xe0bc74,p.x,p.y+1.04,p.z,.19,.1,.19)
  }
  root.add(k.bake('custom-bridge-structure'))
 }
 return root
}
// Warm painted pickets with round caps keep the island's cozy proportions.
export function customFence(plan:FencePlan,color=0xe4d6b5){
 const k=railJoiner(917)
 for(const [i,p] of plan.posts.entries()){
  const h=plan.height
  k.box(color,p.x,p.y+(h-.12)*.5,p.z,.13,h+.12,.13,undefined,.025)
  k.box(0xf3e6cc,p.x,p.y+h,p.z,.18,.10,.18)
  const q=plan.posts[i+1]
  if(q)for(const y of [h*.32,h*.76])tube(k,color,.055,{...p,y:p.y+y},{...q,y:q.y+y})
 }
 return k.bake('custom-fence-grounded')
}
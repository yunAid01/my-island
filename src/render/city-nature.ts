import * as T from 'three'
import {cityBridge,cityLake} from '../world/city-district.ts'
import {cityTrees} from '../world/city-props.ts'
import {made} from './city-finish.ts'
import {cutaway,type Kit} from './city-kit.ts'
import {sceneryBatch} from './scenery-pass.ts'
import {tuft} from './wild-grass.ts'
import {woodlandGeometry} from './woodland.ts'

// The city's green: the very trees and grass that grow on 꾸익섬, planted in
// grates, gardens and round the lake. Only the seaside palms are its own.
const {sin,cos,PI}=Math
const roll=(i:number)=>{const v=sin(i*127.1+31.7)*43758.5453;return v-Math.floor(v)}

// A maple dressed for spring: the bark stays, every leaf turns to blossom.
function blossom(){
 const g=woodlandGeometry('maple'),c=g.getAttribute('color'),leaf=g.getAttribute('mapleFoliage'),low=new T.Color(0xd9789a),high=new T.Color(0xffd3df),at=new T.Color()
 let least=9,most=0
 for(let i=0;i<c.count;i++)if(leaf.getX(i)>.5){const v=c.getY(i);least=Math.min(least,v);most=Math.max(most,v)}
 for(let i=0;i<c.count;i++)if(leaf.getX(i)>.5){at.copy(low).lerp(high,(c.getY(i)-least)/(most-least||1));c.setXYZ(i,at.r,at.g,at.b)}
 return g
}
// One frond: a creased blade that arches over, its edges cut into leaflets.
function frond(){
 const at:number[]=[],n=14
 const spine=(u:number)=>[2.5*u,.75*u-1.75*u*u] as const
 for(let i=0;i<n;i++)for(const s of [-1,1]){
  const u=i/n,v=(i+1)/n,[ax,ay]=spine(u),[bx,by]=spine(v),wide=.5*sin(PI*Math.min(1,.16+u*.86))**.7+.03
  // A leaflet springs from the rib and leans to the tip; both sides show.
  const tip=[bx+.16,(ay+by)/2-.16-.12*u,s*wide],a=[ax,ay,0],b=[bx,by,0]
  at.push(...a,...tip,...b,...a,...b,...tip)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.computeVertexNormals();g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(at.length/3*2),2))
 return g
}
function palm(k:Kit,x:number,z:number,leaf:T.BufferGeometry){
 for(let i=0;i<8;i++)k.as(made.timber).cyl(i%2?0xa98458:0x947047,x+.012*i*i,.3+i*.54,z,.19-i*.011,.58,9,.84,0,0,-.05-.018*i)
 const tx=x+.68,ty=4.5
 for(let l=0;l<13;l++){const top=l>7,a=l/(top?5:8)*PI*2+(top?.4:0),s=(top?.72:1)*(.92+.08*sin(l*3));k.geo(leaf,l%3?0x55a552:0x78bd58,tx,ty+(top?.14:0),z,s,s*(top?.6:1),s*1.15,a)}
 for(let i=0;i<3;i++)k.ball(0x8a6a3a,tx+.17*sin(i*2.1),ty-.05,z+.17*cos(i*2.1),.14)
}
// Clipped box hedge: rounded clumps grown into one another, in a stone edge.
export function hedge(k:Kit,x:number,z:number,w:number){
 k.as(made.stone).box(0xcfc7b8,x,.16,z,w+.16,.2,1)
 const n=Math.round(w/.42)
 for(let i=0;i<n;i++)for(const s of [-1,1])k.as(made.leaves).ball(i%3?0x5a9e50:0x67ab57,x+((i+.5)/n-.5)*w,.5,z+s*.17,.33,.4+.04*sin(i*2.3),.3,9)
}
export function cityNature(root:T.Object3D,k:Kit){
 const wood=cutaway(new T.MeshStandardMaterial({vertexColors:true,roughness:.9,side:T.DoubleSide,shadowSide:T.BackSide}))
 const at=new T.Object3D()
 for(const [x,z,,,grate] of cityTrees)if(grate){k.box(0x6e6152,x,.13,z,1.3,.05,1.3);k.as(made.gravel).box(0x7d5a3e,x,.14,z,1.06,.05,1.06)}
 // Half of the street trees are birches, so an avenue is not one tree repeated.
 const kinds=[['pine',woodlandGeometry('pine'),.46],['maple',woodlandGeometry('maple'),.43],['birch',woodlandGeometry('birch'),.41],['blossom',blossom(),.43]] as const
 for(const [name,geometry,size] of kinds){
  const mine=cityTrees.filter(([,,kind],i)=>name===(kind==='round'?i%2?'birch':'maple':kind))
  if(!mine.length)continue
  const mesh=new T.InstancedMesh(geometry,wood,mine.length);mesh.name='city-tree-'+name;mesh.castShadow=mesh.receiveShadow=true
  mine.forEach(([x,z,,s],i)=>{at.position.set(x,.1,z);at.rotation.set(0,x*2.4+z,0);at.scale.setScalar(size*s*(.92+.16*roll(i+x)));at.updateMatrix();mesh.setMatrixAt(i,at.matrix)})
  sceneryBatch(mesh);root.add(mesh)
 }
 const leaf=frond();for(const [x,z,kind] of cityTrees)if(kind==='palm')palm(k,x,z,leaf)
 // Long grass and flowers in drifts on the garden lawn, clear of path and lake.
 const spots:[number,number][]=[]
 for(let i=0;spots.length<340&&i<2400;i++){
  const x=14.6+42.8*roll(i*3.1),z=-14.4+24.8*roll(i*5.7+2)
  const lake=Math.hypot((x-cityLake.x)/(cityLake.rx+3.1),(z-cityLake.z)/(cityLake.rz+3.1))
  if(lake<1||Math.abs(x-cityBridge.x)<2||Math.hypot(x-21,z+10)<5||sin(x*.5)*cos(z*.6)<-.12)continue
  spots.push([x,z])
 }
 const grass=new T.InstancedMesh(tuft('sedge'),new T.MeshStandardMaterial({vertexColors:true,roughness:.9,side:T.DoubleSide}),spots.length)
 grass.name='city-grass';grass.receiveShadow=true
 spots.forEach(([x,z],i)=>{at.position.set(x,.15,z);at.rotation.set(0,i*2.4,0);at.scale.setScalar(.6+.5*roll(i));at.updateMatrix();grass.setMatrixAt(i,at.matrix)
  if(i%4)return
  const c=[0xf58ea0,0xffd560,0xfff6e6,0xb795ec][i/4%4]!,u=x+.35,h=.42+.12*roll(i+5)
  k.cyl(0x5c9a48,u,.15+h/2,z,.018,h,5);for(let q=0;q<5;q++)k.ball(c,u+.08*sin(q*1.257),.16+h,z+.08*cos(q*1.257),.062,.03,.062,6);k.ball(0xf6b93f,u,.18+h,z,.04,.03,.04,6)})
 sceneryBatch(grass);root.add(grass)
}

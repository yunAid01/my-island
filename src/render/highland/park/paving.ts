import * as T from 'three'
import {parkBeds,parkCentre,parkCourt,parkEast,parkFire,parkFountain,parkLawn,parkSwings,parkTrees,parkWest} from '../../../world/homestead/park-plan.ts'
import type {Joiner} from '../../parts/house-kit.ts'

const slab=[0xf0e7d6,0xe3d8c4],edge=0xcdbfa9,soil=0x7d5a40,joint=0xb9ab95,cream=0xf0dfba,pitch=.76
// The open hill's lanes: straight rows without kerbs. Towards a bend
// the rows lean over to the mitre, so one lane runs through without overlap.
type Point=readonly [number,number]
export type Paving={colors:readonly number[],joint:number,row:number,across:number,half?:number,kerb?:number}
const flagstone:Paving={colors:slab,joint,row:pitch,across:3}
/** Red brick on edge, for the ways to the harbour. */
export const brickLane:Paving={colors:[0xbf654b,0xcb7658,0xb1573f,0xc66e52],joint:0xd6bd9a,row:.38,across:4}
export function laneSlabs(k:Joiner,ground:number|((x:number,z:number)=>number),lane:readonly Point[],look:Paving=flagstone){
 const y=typeof ground==='number'?()=>ground:ground
 const ways=lane.slice(1).map(([u,v],i)=>{const [a,b]=lane[i]!,l=Math.hypot(u-a,v-b);return {a,b,l,dx:(u-a)/l,dz:(v-b)/l}})
 const mitre=ways.map((w,i)=>{const o=ways[i-1];if(!o)return undefined;const d=1+w.dx*o.dx+w.dz*o.dz;return [(w.dz+o.dz)/d,-(w.dx+o.dx)/d] as const})
 const at=(i:number,t:number):readonly [number,number,number,number]=>{
  const w=ways[i]!,reach=Math.min(1.6,w.l/2),first=mitre[i],next=mitre[i+1]
  let nx=w.dz,nz=-w.dx
  const lean=(m:Point|undefined,d:number)=>{if(m&&d<reach){const q=1-d/reach;nx+=(m[0]-w.dz)*q;nz+=(m[1]+w.dx)*q}}
  lean(first,t);lean(next,w.l-t)
  return [w.a+w.dx*t,w.b+w.dz*t,nx,nz]
 }
 const quad=(color:number,p:ReturnType<typeof at>,q:ReturnType<typeof at>,s0:number,s1:number,top:number)=>{
  const [a,b,c,d]=[[p,s0],[p,s1],[q,s1],[q,s0]].map(([o,s])=>{const v=o as ReturnType<typeof at>;return [v[0]+v[2]*(s as number),v[1]+v[3]*(s as number)] as const}) as [Point,Point,Point,Point]
  const points:number[]=[],ring=[a,b,c,d],[A,B,C,D]=ring.map(([x,z])=>y(x,z)) as [number,number,number,number],high=[A,B,C,D]
  const tri=(...v:number[][])=>{for(const e of v)points.push(...e)}
  tri([a[0],A+top,a[1]],[c[0],C+top,c[1]],[b[0],B+top,b[1]],[a[0],A+top,a[1]],[d[0],D+top,d[1]],[c[0],C+top,c[1]])
  ring.forEach((e,i)=>{const f=ring[(i+1)%4]!,h=high[i]!,o=high[(i+1)%4]!;tri([e[0],h-.05,e[1]],[f[0],o+top,f[1]],[f[0],o-.05,f[1]],[e[0],h-.05,e[1]],[e[0],h+top,e[1]],[f[0],o+top,f[1]])})
  const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points,3));g.computeVertexNormals();k.put(g,color,0,0,0,undefined,.025);g.dispose()
 }
 let row=0
 const half=look.half??pitch*1.5,rim=look.kerb===undefined?.04:.17
 ways.forEach((w,i)=>{
  const n=Math.max(1,Math.round(w.l/look.row)),step=w.l/n
  for(let j=0;j<n;j++,row++){
   quad(look.joint,at(i,j*step),at(i,(j+1)*step),-half-rim,half+rim,.032)
   // The edging course, one pale brick to every second row.
   if(look.kerb!==undefined&&row%2===0)for(const s of [-1,1]){const e=j+2<=n?j+2:0;const p=at(i,j*step+.02),q=e?at(i,e*step-.02):i+1<ways.length?at(i+1,Math.min(1,2-(n-j))*ways[i+1]!.l-.02):at(i,w.l);quad(look.kerb,p,q,s>0?half+.01:-half-rim+.02,s>0?half+rim-.02:-half-.01,.062)}
   // Bricks shift by half every other row; flagstones lie straight.
   const wide=half*2/look.across,shift=look.across>3&&row%2?wide/2:0
   for(let s=shift?-1:0;s<look.across;s++){
    const a=Math.max(-half,s*wide+shift-half),b=Math.min(half,(s+1)*wide+shift-half),c=look.colors
    quad(c[look.across>3?(row*7+s*5+(row*s)%3+20)%c.length:(row+s+3)%2]!,at(i,j*step+.018),at(i,(j+1)*step-.018),a+.018,b-.018,.05)
   }
  }
 })
}
function frame(k:Joiner,y:number,x:number,z:number,w:number,d:number,high:number,wide=.17){
 for(const s of [-1,1]){
  for(const [long,at,turn] of [[w*2+wide,d,0],[d*2-wide,w,1]] as const){
   const n=Math.max(1,Math.round(long/.8))
   for(let i=0;i<n;i++){const u=(i+.5)*long/n-long/2;k.box(edge,turn?x+s*at:x+u,y+high/2-.03,turn?z+u:z+s*at,turn?wide:long/n-.015,high+.06,turn?long/n-.015:wide,undefined,.03)}
  }
 }
}
// A square court of large pale slabs in a brick border, open in the middle.
function court(k:Joiner,y:number,x:number,z:number,half:number,hole:number){
 k.box(joint,x,y-.012,z,half*2+.1,.09,half*2+.1,undefined,0)
 const n=Math.round(half*2/1.08),size=half*2/n,rim=size*n/2+.17
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
  const u=(i+.5)*size-half,v=(j+.5)*size-half
  if(Math.hypot(Math.abs(u)+size/2,Math.abs(v)+size/2)>hole)k.box(slab[(i+j)%2]!,x+u,y,z+v,size-.035,.1,size-.035,undefined,.025)
 }
 const m=Math.round(rim*2/.38),step=rim*2/m
 for(let s=0;s<4;s++)k.within(x,y,z,{ry:s*Math.PI/2},()=>{for(let i=0;i<m-1;i++)k.box(brickLane.colors[(i*3+s)%4]!,(i+.5)*step-rim-.17+step/2,.004,rim,step-.03,.1,.34,undefined,.03)})
}
// Two broad brick walks on the axes and a narrow one into each quarter.
function walks(k:Joiner,y:number){
 const {x,z}=parkCentre,rim=parkCourt+.37
 const broad:Paving={...brickLane,half:1.31,kerb:cream},narrow:Paving={...brickLane,half:.95,kerb:cream}
 const all:[readonly (readonly [number,number])[],Paving][]=[
  [[[x,parkLawn.front+.75],[x,z+rim]],broad],[[[x,z-rim],[x,-135.45]],broad],[[[parkLawn.right+.75,z],[x+rim,z]],broad],[[[x-rim,z],[-38.2,z]],broad],
  [[[parkWest,z-1.5],[parkWest,parkFire.z+parkFire.court+.37]],narrow],[[[parkWest,z+1.5],[parkWest,-120]],narrow],
  [[[parkEast,z-1.5],[parkEast,-139]],narrow],[[[parkEast,z+1.5],[parkEast,-117.2]],narrow]]
 all.forEach(([line,look],i)=>laneSlabs(k,y+i*.0015,line,look))
}
// White bars where a walk crosses the running track, flush with its surface.
function crossings(k:Joiner,y:number){
 const {right,front}=parkLawn,{x,z}=parkCentre
 for(const u of [-1,-.5,0,.5,1]){k.box(0xfffaf0,x+u,y-.005,front+1.9,.28,.06,2.1,undefined,.01);k.box(0xfffaf0,right+1.9,y-.005,z+u,2.1,.06,.28,undefined,.01)}
}
export function paving(k:Joiner,y:number){
 walks(k,y);crossings(k,y)
 court(k,y,parkCentre.x,parkCentre.z,parkCourt,parkFountain.r-.05)
 court(k,y,parkFire.x,parkFire.z,parkFire.court,0)
 for(const [a,b] of parkTrees)frame(k,y,a,b,.85,.85,.1)
 for(const [a,b,w,d] of parkBeds)frame(k,y,a,b,w-.08,d-.08,.2)
 // Play sand under the swings, level with the lawn inside its kerb.
 for(const {x,z} of parkSwings)frame(k,y,x,z,2.75,1.75,.06)
 const flat=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
 const sheets:[number,number,number,number,number,number][]=[...parkSwings.map(({x,z}):[number,number,number,number,number,number]=>[0xe9d3a4,x,z,2.7,1.7,.022]),
  ...parkTrees.map(([a,b]):[number,number,number,number,number,number]=>[soil,a,b,.8,.8,.04]),...parkBeds.map(([a,b,w,d]):[number,number,number,number,number,number]=>[soil,a,b,w-.12,d-.12,.13])]
 for(const [c,a,b,w,d,h] of sheets)k.put(flat.clone().scale(w*2,1,d*2),c,a,y+h,b,undefined,0)
 flat.dispose()
}
// Mowing stripes: a light tint over whatever the lawn looks like today.
export function mownLawn(y:number){
 const {left,right,back,front}=parkLawn,at:number[]=[],rgba:number[]=[],n=28
 for(let i=0;i<n;i++){
  const a=left+(right-left)*i/n,b=left+(right-left)*(i+1)/n,c=i%2?[1,1,.72,.11]:[.1,.3,.05,.09]
  for(const [x,z] of [[a,back],[a,front],[b,front],[a,back],[b,front],[b,back]] as const){at.push(x,y+.008,z);rgba.push(...c)}
 }
 const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(at,3)).setAttribute('color',new T.Float32BufferAttribute(rgba,4));g.computeVertexNormals()
 const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
 m.name='hill-park-lawn';m.receiveShadow=true;return m
}

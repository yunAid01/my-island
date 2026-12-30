import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
// A small shipyard. Parts are shaped one by one, painted face by face so that
// stripes stay crisp, and launched as a single mesh.
export type Paint=number|((x:number,y:number,z:number)=>number)
type Turn=readonly [number,number,number]
export type V=readonly [number,number,number]
const vec=(p:V)=>new T.Vector3(p[0],p[1],p[2])
const tint=new T.Color(),spin=new T.Euler(),place=new T.Matrix4(),turnQ=new T.Quaternion(),one=new T.Vector3(1,1,1)
export function yard(){
 const parts:T.BufferGeometry[]=[]
 function put(source:T.BufferGeometry,paint:Paint|undefined,at:V=[0,0,0],turn:Turn=[0,0,0]){
  const g=source.index?source.toNonIndexed():source.clone()
  for(const name of Object.keys(g.attributes))if(!['position','normal','color'].includes(name))g.deleteAttribute(name)
  const p=g.getAttribute('position')
  if(paint!==undefined){
   const color=new Float32Array(p.count*3)
   for(let i=0;i<p.count;i+=3){
    const c=typeof paint==='number'?paint:paint((p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3,(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3)
    tint.setHex(c)
    for(let j=0;j<3;j++)tint.toArray(color,(i+j)*3)
   }
   g.setAttribute('color',new T.BufferAttribute(color,3))
  }
  g.applyMatrix4(place.compose(vec(at),turnQ.setFromEuler(spin.set(...turn)),one))
  parts.push(g)
 }
 return {
  put,
  slab:(paint:Paint,at:V,size:V,round=.05,turn?:Turn)=>put(slabGeometry(size,round),paint,at,turn),
  tube:(paint:Paint,points:readonly V[],r:number,sides=8,closed=false)=>{
   if(points.length===2)points=[points[0]!,[(points[0]![0]+points[1]![0])/2,(points[0]![1]+points[1]![1])/2,(points[0]![2]+points[1]![2])/2],points[1]!]
   put(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(vec),closed,'centripetal'),Math.max(4,points.length*4),r,sides,closed),paint)
   if(!closed)for(const end of [points[0]!,points.at(-1)!])put(new T.SphereGeometry(r,sides,5),paint,end)
  },
  // Turned parts: [radius,height] from the bottom up.
  lathe:(paint:Paint,outline:readonly (readonly [number,number])[],at:V,turn?:Turn,sides=16)=>put(new T.LatheGeometry(outline.map(([r,y])=>new T.Vector2(r,y)),sides),paint,at,turn),
  ring:(paint:Paint,r:number,thick:number,at:V,turn?:Turn)=>put(new T.TorusGeometry(r,thick,7,24),paint,at,turn),
  launch(parent:T.Object3D,roughness=.62){
   const mesh=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true,roughness,side:T.DoubleSide}))
   mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh)
   return mesh
  }
 }
}
// A sail let out to one side, clear of the person sitting behind the mast.
export const eased=(sail:(u:number,v:number)=>V,mast:number,angle:number)=>(u:number,v:number):V=>{
 const [x,h,z]=sail(u,v),c=Math.cos(angle),s=Math.sin(angle)
 return [x*c+(z-mast)*s,h,mast+(z-mast)*c-x*s]
}
// Turn a skin the right way out: shadows are nudged along its normals, so an
// inside-out panel would shade itself.
export function outward(g:T.BufferGeometry,way:(x:number,y:number,z:number)=>V){
 const p=g.getAttribute('position'),n=g.getAttribute('normal');let sum=0
 for(let i=0;i<p.count;i++){const d=way(p.getX(i),p.getY(i),p.getZ(i));sum+=n.getX(i)*d[0]+n.getY(i)*d[1]+n.getZ(i)*d[2]}
 if(sum<0){
  const at=g.index!;for(let i=0;i<at.count;i+=3){const a=at.getX(i);at.setX(i,at.getX(i+1));at.setX(i+1,a)}
  for(let i=0;i<n.count;i++)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i))
 }
 return g
}
const slabs=new Map<string,T.BufferGeometry>()
function slabGeometry(size:V,round:number){
 const r=Math.min(round,...size.map(s=>s*.48)),key=[...size,r].map(v=>v.toFixed(4)).join()
 let g=slabs.get(key)
 if(!g){g=new RoundedBoxGeometry(size[0],size[1],size[2],2,r);if(slabs.size>400)slabs.clear();slabs.set(key,g)}
 return g
}
// A skin stretched over any u,v rule.
export function sheet(rows:number,cols:number,point:(u:number,v:number)=>V){
 const position:number[]=[],index:number[]=[]
 for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++)position.push(...point(i/rows,j/cols))
 for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const a=i*(cols+1)+j,b=a+cols+1;index.push(a,b,a+1,a+1,b,b+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(position,3));g.setIndex(index);g.computeVertexNormals()
 return g
}
export type Lines={length:number,beam:number,draft:number,free:number,sheer:number,transom:number,rake:number}
// Hull lines the way a builder draws them: a full middle, a stem that leans
// forward, a gunwale that lifts toward the bow and a rounded bilge.
export function hullLines({length,beam,draft,free,sheer,transom,rake}:Lines){
 const half=(u:number)=>beam/2*(u<.42?transom+(1-transom)*Math.sin(u/.42*Math.PI/2):Math.max(0,1-((u-.42)/.58)**2.3)**.8)
 const keel=(u:number)=>-draft*(1-.75*u**5),rim=(u:number)=>free+sheer*u**2.2
 const z=(u:number,h:number)=>(u-.5)*length+rake*h*u**5
 const wide=(u:number,y:number)=>{
  const t=Math.max(0,Math.min(1,(y-keel(u))/(rim(u)-keel(u))))
  return half(u)*Math.sin(Math.acos(1-t**1.25))**.75
 }
 const height=(u:number,y:number)=>(y-keel(u))/(rim(u)-keel(u))
 return {half,keel,rim,z,wide,height}
}
export type Band=readonly [paint:number,upTo:(u:number)=>number]
// Seams between laid planks, cut to the outline of whatever they cross.
export function seams(y:ReturnType<typeof yard>,paint:number,step:number,half:(u:number)=>number,at:(u:number,x:number)=>V,from=0,to=1){
 for(let k=0;k<30;k++)for(const s of k?[-1,1]:[1]){
  const x=s*k*step,us=Array.from({length:41},(_,i)=>from+(to-from)*i/40).filter(u=>half(u)>Math.abs(x)+.03)
  if(us.length<2)continue
  const a=us[0]!,b=us.at(-1)!
  y.put(sheet(20,1,(q,v)=>{const p=at(a+(b-a)*q,x);return [p[0]+(v-.5)*.017,p[1]+.005,p[2]]}),paint)
 }
}
export function buildHull(y:ReturnType<typeof yard>,lines:Lines,bands:readonly Band[],inside:number,deckPaint:number,seam:number|undefined,deck:number,rail:number,railSize=.055){
 const {keel,rim,z,wide,height}=hullLines(lines)
 // Every colour is its own strip of planking, so a stripe has a true edge.
 bands.forEach(([paint,upTo],i)=>{
  const low=(u:number)=>i?bands[i-1]![1](u):keel(u)
  for(const s of [-1,1])y.put(outward(sheet(30,upTo(.5)-low(.5)<.12?2:9,(u,v)=>{const up=low(u)+(upTo(u)-low(u))*v**(i?1:1.5);return [s*wide(u,up),up,z(u,height(u,up))]}),()=>[s,0,0]),paint)
 })
 const paint=(_x:number,h:number)=>bands.find(([,upTo])=>h<upTo(0))?.[0]??bands.at(-1)![0]
 const inner=(u:number,h:number)=>Math.max(.004,wide(u,h)-.075)
 for(const s of [-1,1])y.put(sheet(24,2,(a,v)=>{const u=.015+a*.945,up=rim(u)+(deck-rim(u))*v;return [s*inner(u,up),up,z(u,height(u,up))]}),inside)
 y.put(outward(sheet(24,8,(a,v)=>{const u=.015+a*.945;return [(v*2-1)*inner(u,deck),deck,z(u,height(u,deck))]}),()=>[0,1,0]),deckPaint)
 if(seam!==undefined)seams(y,seam,.19,u=>inner(u,deck),(u,x)=>[x,deck,z(u,height(u,deck))],.02,.95)
 for(const [u,color] of [[0,paint],[.016,inside]] as const)y.put(sheet(8,8,(a,v)=>{const low=color===inside?deck:keel(0),up=low+(rim(0)-low)*a;return [(v*2-1)*wide(0,up),up,z(u,1)]}),color)
 const side=(s:number)=>Array.from({length:12},(_,i):V=>{const u=i/11*.995;return [s*Math.max(0,wide(u,rim(u))-.03),rim(u)+.012,z(u,1)]})
 y.tube(rail,[...side(-1),...side(1).reverse().slice(1)],railSize)
 y.tube(rail,[side(-1)[0]!,side(1)[0]!],railSize)
}

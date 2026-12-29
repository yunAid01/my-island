import * as T from 'three'

// A model joined from thousands of small parts, cut into neighbourhoods. Each one
// lists its parts from large to small, so that one draw can stop where the rest
// would be smaller than a dot on the screen. A second list has the round parts with
// fewer triangles, for those that are only a few dots wide.
export type Joined={geometry:T.BufferGeometry,corners?:ArrayLike<number>}
type Piece={x:number,y:number,z:number,r:number,index:number[],rough:number[]}
export type Tile={ball:T.Sphere,steps:Step[],start:number,rough:number}
type Step={radius:number,count:number,rough:number}
const tiles=new WeakMap<T.BufferGeometry,Tile[]>()
export const detailTiles=(g:T.BufferGeometry)=>tiles.get(g)
const enough=6000,share=8000

function split(list:Piece[]):Piece[][]{
 const size=list.reduce((n,p)=>n+p.index.length/3,0)
 if(size<=share||list.length<8)return [list]
 const spread=(k:'x'|'z')=>{let a=Infinity,b=-Infinity;for(const p of list){a=Math.min(a,p[k]);b=Math.max(b,p[k])}return b-a}
 const k=spread('x')>spread('z')?'x':'z'
 list.sort((p,q)=>p[k]-q[k])
 let half=0,at=0
 while(half<size/2)half+=list[at++]!.index.length/3
 return at<list.length?[...split(list.slice(0,at)),...split(list.slice(at))]:[list]
}

// Corners that fall into one cell become one of them. They keep their soft normals.
function simpler(index:readonly number[],at:Float32Array,cell:number,from:number){
 const cells=new Map<string,number>(),to=new Map<number,number>(),out:number[]=[]
 for(const v of index){
  if(to.has(v))continue
  const key=[0,1,2].map(k=>Math.round((at[v*3+k]!-at[from*3+k]!)/cell)).join()
  if(!cells.has(key))cells.set(key,v)
  to.set(v,cells.get(key)!)
 }
 for(let i=0;i<index.length;i+=3){
  const a=to.get(index[i]!)!,b=to.get(index[i+1]!)!,c=to.get(index[i+2]!)!
  if(a!==b&&b!==c&&a!==c)out.push(a,b,c)
 }
 return out.length?out:[...index]
}

// Every part gives flat triangles; `corners` names the shared corner each came from.
export function joinParts(parts:readonly Joined[]):T.BufferGeometry|undefined{
 const total=parts.reduce((n,p)=>n+p.geometry.attributes.position!.count,0)
 if(total<enough*3)return
 const at=new Float32Array(total*3),normal=new Float32Array(total*3),color=new Float32Array(total*3),pieces:Piece[]=[]
 let n=0
 for(const {geometry,corners} of parts){
  const {position:p,normal:q,color:c}=geometry.attributes as Record<string,T.BufferAttribute>,known=new Map<number,number>(),index:number[]=[],from=n
  const low=[Infinity,Infinity,Infinity],high=[-Infinity,-Infinity,-Infinity]
  for(let i=0;i<p!.count;i++){
   const corner=corners?corners[i]!:i,old=known.get(corner)
   if(old!==undefined){index.push(old);continue}
   if(corners)known.set(corner,n)
   for(let k=0;k<3;k++){
    const v=p!.array[i*3+k]!
    at[n*3+k]=v;normal[n*3+k]=q!.array[i*3+k]!;color[n*3+k]=c!.array[i*3+k]!
    if(v<low[k]!)low[k]=v
    if(v>high[k]!)high[k]=v
   }
   index.push(n++)
  }
  const [x,y,z]=low.map((v,k)=>(v+high[k]!)/2) as [number,number,number]
  const r=Math.hypot(high[0]!-x,high[1]!-y,high[2]!-z)
  pieces.push({x,y,z,r,index,rough:corners&&index.length>=72?simpler(index,at,r*.6,from):index})
 }
 const order=new Uint32Array(total+pieces.reduce((n,p)=>n+p.rough.length,0)),made:Tile[]=[],box=new T.Box3(),point=new T.Vector3()
 // All full parts come first: whoever draws the model whole draws just those.
 let start=0,spare=total
 for(const list of split(pieces)){
  list.sort((p,q)=>q.r-p.r);box.makeEmpty()
  const steps:Step[]=[],rough=spare
  let count=0,few=0,last=list[0]!.r
  for(const p of list){
   // Only a few places to stop, so that the driver keeps seeing the same ranges.
   if(p.r<last/1.3){steps.push({radius:p.r,count,rough:few});last=p.r}
   order.set(p.index,start+count);order.set(p.rough,rough+few);count+=p.index.length;few+=p.rough.length
   box.expandByPoint(point.set(p.x-p.r,p.y-p.r,p.z-p.r));box.expandByPoint(point.set(p.x+p.r,p.y+p.r,p.z+p.r))
  }
  steps.push({radius:0,count,rough:few})
  made.push({ball:box.getBoundingSphere(new T.Sphere()),start,rough,steps});start+=count;spare+=few
 }
 const g=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(at.slice(0,n*3),3))
  .setAttribute('normal',new T.BufferAttribute(normal.slice(0,n*3),3)).setAttribute('color',new T.BufferAttribute(color.slice(0,n*3),3))
 g.setIndex(new T.BufferAttribute(order,1));g.setDrawRange(0,total)
 tiles.set(g,made)
 return g
}

const stop=(tile:Tile,limit:number)=>tile.steps.find(s=>s.radius<limit)??tile.steps[tile.steps.length-1]!
// The stretches to draw when `dot` is the radius that covers half a dot.
export function stretches(tile:Tile,dot:number):[start:number,count:number][]{
 const all=stop(tile,dot),near=stop(tile,dot*6),small=all.rough-near.rough
 if(all.count-near.count-small<900)return [[tile.start,all.count]]
 return near.count?[[tile.start,near.count],[tile.rough+near.rough,small]]:[[tile.rough,all.rough]]
}

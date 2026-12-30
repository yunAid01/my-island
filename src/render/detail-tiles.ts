import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {slimGeometry} from './slim-geometry.ts'

// A model joined from thousands of small parts, cut into neighbourhoods. Each one
// lists its parts from large to small, so that one draw can stop where the rest
// would be smaller than a dot on the screen. A second list has the round parts with
// fewer triangles, for those that are only a few dots wide.
export type Part=T.BufferGeometry&{corners?:ArrayLike<number>}
type Piece={x:number,y:number,z:number,r:number,index:Uint32Array,rough:Uint32Array}
export type Tile={ball:T.Sphere,steps:Step[],start:number,rough:number}
type Step={radius:number,count:number,rough:number}
type Cut={list:Tile[],order?:Uint32Array|Uint16Array}
const tiles=new WeakMap<T.BufferGeometry,Cut>()
// Asked when a model is first drawn. Until then it keeps its plain list of
// triangles, for anybody who counts, joins or measures it.
export function detailTiles(g:T.BufferGeometry){
 const cut=tiles.get(g)
 if(cut?.order){
  const whole=g.index!.count
  g.setIndex(new T.BufferAttribute(cut.order,1));g.setDrawRange(0,whole);cut.order=undefined
 }
 return cut?.list
}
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
// A part is at most four cells from its first corner to any other.
const cells=new Int32Array(4096),filled=new Int32Array(4096),simple=new Uint32Array(3*4096)
let turn=0
function simpler(index:Uint32Array,at:Float32Array,cell:number,from:number){
 if(index.length>simple.length)return index
 turn++
 const x=at[from*3]!,y=at[from*3+1]!,z=at[from*3+2]!,one=(v:number)=>{
  const key=Math.round((at[v*3]!-x)/cell)+8+16*(Math.round((at[v*3+1]!-y)/cell)+8)+256*(Math.round((at[v*3+2]!-z)/cell)+8)
  if(filled[key]!==turn){filled[key]=turn;cells[key]=v}
  return cells[key]!
 }
 let n=0
 for(let i=0;i<index.length;i+=3){
  const a=one(index[i]!),b=one(index[i+1]!),c=one(index[i+2]!)
  if(a!==b&&b!==c&&a!==c){simple[n++]=a;simple[n++]=b;simple[n++]=c}
 }
 return n?simple.slice(0,n):index
}

// Every part gives flat triangles; `corners` names the shared corner each came from.
// `flat` keeps three corners of its own for every triangle.
export function joinParts(parts:Part[],flat=false):T.BufferGeometry{
 const total=parts.reduce((n,p)=>n+p.attributes.position!.count,0)
 if(total<enough*3)return slimGeometry(mergeGeometries(parts))
 const at=new Float32Array(total*3),normal=new Float32Array(total*3),color=new Float32Array(total*3),pieces:Piece[]=[]
 const ends=new Uint32Array(total)
 let n=0,read=0,known=new Int32Array(1024)
 for(const part of parts){
  const corners=flat?undefined:part.corners,{position,normal:facing,color:paint}=part.attributes as Record<string,T.BufferAttribute>,from=n,first=read
  const p=position!.array,q=facing!.array,c=paint!.array,count=position!.count
  const low=[Infinity,Infinity,Infinity],high=[-Infinity,-Infinity,-Infinity]
  if(corners){
   let most=0;for(let i=0;i<count;i++)if(corners[i]!>most)most=corners[i]!
   if(most>=known.length)known=new Int32Array(most*2)
   known.fill(-1,0,most+1)
  }
  for(let i=0;i<count;i++){
   if(corners){
    const corner=corners[i]!,old=known[corner]!
    if(old>=0){ends[read++]=old;continue}
    known[corner]=n
   }
   for(let k=0;k<3;k++){
    const v=p[i*3+k]!,o=n*3+k
    at[o]=v;normal[o]=q[i*3+k]!;color[o]=c[i*3+k]!
    if(v<low[k]!)low[k]=v
    if(v>high[k]!)high[k]=v
   }
   ends[read++]=n++
  }
  const index=ends.subarray(first,read)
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
 // Two bytes reach every corner of a model of up to 65,535.
 const list=n<=65535?new Uint16Array(order):order
 g.setIndex(new T.BufferAttribute(list.subarray(0,total),1))
 tiles.set(g,{list:made,order:list})
 return slimGeometry(g,true)
}

const stop=(tile:Tile,limit:number)=>tile.steps.find(s=>s.radius<limit)??tile.steps[tile.steps.length-1]!
// The stretches to draw when `dot` is the radius that covers half a dot.
export function stretches(tile:Tile,dot:number):[start:number,count:number][]{
 const all=stop(tile,dot),near=stop(tile,dot*6),small=all.rough-near.rough
 if(all.count-near.count-small<900)return [[tile.start,all.count]]
 return near.count?[[tile.start,near.count],[tile.rough+near.rough,small]]:[[tile.rough,all.rough]]
}

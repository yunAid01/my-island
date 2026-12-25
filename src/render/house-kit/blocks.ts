// Cut blocks and roof tiles.
import * as T from 'three'
import type {Tile} from '../house-kit.ts'

// A sawn block with every edge taken off, at a quarter of a rounded box's cost.
// Every block has the same corners and flat sides, so shape one and stretch it.
let block:{sign:number[],inset:boolean[],normal:Float32Array}|undefined
export function chamfer(w:number,h:number,d:number,b:number){
 if(!block){
  const g=cutBlock(2,2,2,.5),p=[...g.getAttribute('position').array]
  block={sign:p.map(Math.sign),inset:p.map(v=>Math.abs(v)<1),normal:g.getAttribute('normal').array as Float32Array}
 }
 const {sign,inset,normal}=block,size=[w/2,h/2,d/2],at=new Float32Array(sign.length)
 for(let i=0;i<at.length;i++)at[i]=sign[i]!*(size[i%3]!-(inset[i]?b:0))
 return new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(at,3)).setAttribute('normal',new T.BufferAttribute(normal,3))
}
function cutBlock(w:number,h:number,d:number,b:number){
 const size=[w/2,h/2,d/2],points:number[]=[]
 const corner=(s:readonly number[],axis:number)=>s.map((v,i)=>v*(size[i]!-(i===axis?0:b)))
 const face=(...c:number[][])=>{
  const [p,q,r]=c as [number[],number[],number[]]
  const u=q.map((v,i)=>v-p[i]!),v=r.map((x,i)=>x-p[i]!)
  const out=(u[1]!*v[2]!-u[2]!*v[1]!)*p[0]!+(u[2]!*v[0]!-u[0]!*v[2]!)*p[1]!+(u[0]!*v[1]!-u[1]!*v[0]!)*p[2]!
  const loop=out>0?c:[...c].reverse()
  for(let i=2;i<loop.length;i++)points.push(...loop[0]!,...loop[i-1]!,...loop[i]!)
 }
 const at=(axis:number,a:number,m:number,n:number)=>{const s=[0,0,0];s[axis]=a;s[(axis+1)%3]=m;s[(axis+2)%3]=n;return s}
 for(let axis=0;axis<3;axis++)for(const a of [-1,1]){
  face(corner(at(axis,a,-1,-1),axis),corner(at(axis,a,1,-1),axis),corner(at(axis,a,1,1),axis),corner(at(axis,a,-1,1),axis))
  const next=(axis+1)%3
  for(const e of [-1,1]){const p=at(axis,a,e,-1),q=at(axis,a,e,1);face(corner(p,axis),corner(q,axis),corner(q,next),corner(p,next))}
 }
 for(let i=0;i<8;i++){const s=[i&1?1:-1,i&2?1:-1,i&4?1:-1];face(corner(s,0),corner(s,1),corner(s,2))}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.computeVertexNormals()
 return g
}
function cutTile(points:number[][]){
 const s=new T.Shape(points.map(([x,y])=>new T.Vector2(x!,y!)))
 return new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false})
}
export const tiles:Record<Tile,T.BufferGeometry>={
 round:cutTile([[-.5,0],[-.5,-.66],[-.34,-.91],[0,-1],[.34,-.91],[.5,-.66],[.5,0]]),
 square:cutTile([[-.5,0],[-.5,-.95],[-.43,-1],[.43,-1],[.5,-.95],[.5,0]]),
 straw:cutTile([[-.5,0],[-.5,-.86],[-.31,-1],[-.16,-.84],[.05,-.98],[.22,-.82],[.41,-.95],[.5,-.8],[.5,0]])
}

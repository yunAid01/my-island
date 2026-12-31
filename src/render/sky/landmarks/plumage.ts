import * as T from 'three'
import {type Mason,type P3,PI,sin} from './mason.ts'
import {leafShape} from './greenery.ts'

// Feathers for the carved birds and wings, coloured from quill to tip.
export function feather(k:Mason,x:number,y:number,z:number,angle:number,long:number,wide:number,from:number,to:number,o:{lean?:number,droop?:number}={}){
 const a=new T.Color(from),b=new T.Color(to),c=new T.Color()
 k.within(x,y,z,{rz:PI-angle},()=>k.put(leafShape(long,wide,o.droop??.42,4),p=>c.copy(a).lerp(b,Math.min(1,Math.max(0,p.z/long*1.25-.18))).getHex(),0,0,0,{rx:PI/2-.3+(o.lean??0)}))
}
// Three coats: long flight feathers behind, two shorter ones over them.
export type Coat=readonly [from:number,to:number]
export function wing(k:Mason,s:number,bone:readonly P3[],arm:number,coats:readonly [Coat,Coat,Coat],thick=.23){
 const line=new T.CatmullRomCurve3(bone.map(([x,y,z])=>new T.Vector3(x*s,y,z)))
 k.sweep(arm,line.getPoints(3).map(p=>[p.x,p.y,p.z] as P3),u=>thick-.15*u,10,7)
 for(const [j,n,long,wide,z,t0,t1,a0,a1] of [[0,11,2.15,.25,-.12,.25,1,2.35,.35],[1,9,1.35,.21,.02,.12,.96,2.45,.55],[2,7,.78,.18,.13,.06,.9,2.5,.7]] as const)for(let i=0;i<n;i++){
  const u=i/(n-1),p=line.getPointAt(t0+(t1-t0)*u),a=a0+(a1-a0)*u**.85
  feather(k,p.x,p.y,p.z+z+.012*i,s*a,long*(.72+.42*sin(PI*(.15+.7*u))),wide,...coats[j]!)
 }
}

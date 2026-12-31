import * as T from 'three'
import {sculptor,type Blob,type Foliage} from '../../trees/sculpt.ts'
import {type Mason,type P3,sin,cos,tau} from './mason.ts'

// Plants that grow on and around the monuments, in the same leaves as the trees.
// A leaf has a raised rib and a drooping tip, and is seen from both sides.
export function leafShape(long:number,wide:number,droop:number,steps=4){
 const pos:number[]=[],ix:number[]=[]
 for(let i=0;i<=steps;i++){
  const u=i/steps,w=wide*sin(Math.PI*Math.min(1,u*.92+.08))**.8*(i===steps?0:1),y=long*(u*.5-droop*u*u),z=long*u*(1-.12*u)
  pos.push(-w,y-.22*w,z,0,y+.1*w,z,w,y-.22*w,z)
  if(i){const a=(i-1)*3,b=i*3;ix.push(a,b,a+1,a+1,b,b+1,a+1,b+1,a+2,a+2,b+1,b+2)}
 }
 const n=pos.length/3,g=new T.BufferGeometry()
 g.setIndex([...ix,...ix.map((_,i)=>ix[i-i%3+2-i%3]!+n)])
 g.setAttribute('position',new T.Float32BufferAttribute([...pos,...pos.map((v,i)=>i%3===1?v-.012:v)],3));g.computeVertexNormals()
 return g
}
// A rosette: ferns, banana leaves, aloe, seaweed, by its numbers.
export function rosette(k:Mason,colors:readonly number[],x:number,y:number,z:number,o:{count:number,long:number,wide:number,droop:number,lift?:number,from?:number,arc?:number,steps?:number}){
 for(let i=0;i<o.count;i++){
  const ry=(o.from??0)+(o.arc??tau)*(i+.35*k.roll())/o.count,size=o.long*(.78+.4*k.roll())
  k.put(leafShape(size,o.wide*size/o.long,o.droop,o.steps),k.pick(colors),x+.05*sin(ry),y,z+.05*cos(ry),{ry,rx:-(o.lift??.4)-.3*k.roll()},p=>.72+.4*p.z/size)
 }
}
// A vine that hangs from its first point, with a pair of leaves at every step.
export function vine(k:Mason,stem:number,leaves:readonly number[],path:readonly P3[],n:number,size=.2){
 k.sweep(stem,path,u=>.045*(1-.6*u),path.length*2,4)
 const line=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)))
 for(let i=0;i<n;i++){
  const p=line.getPointAt((i+.6)/n),s=size*(1.15-.5*i/n),ry=i*2.4
  k.put(leafShape(s*1.7,s*.62,.7,2),k.pick(leaves),p.x,p.y,p.z,{ry:cos(ry)>-.2?ry:ry+Math.PI,rx:.45})
 }
}
// A leafy mound out of the same tool that grows the trees of the islands.
export function bush(k:Mason,seed:number,blobs:readonly Blob[],leaves:Foliage,x:number,y:number,z:number){
 const s=sculptor(seed);s.crown(blobs,leaves);k.put(s.bake('mound'),'own',x,y,z)
}
export function blossom(k:Mason,petal:number,heart:number,x:number,y:number,z:number,r:number,ry=0,rx=.9){
 k.within(x,y,z,{ry,rx},()=>{
  for(let i=0;i<5;i++)k.put(leafShape(r*1.15,r*.44,.3,2),petal,0,.02,0,{ry:i*tau/5})
  k.orb(heart,0,r*.1,0,r*.24,5)
 })
}

import * as T from 'three'
import type {Joiner} from '../parts/house-kit.ts'

// The boulders the tunnel mouth is bedded in: broad settled blocks like those
// of the waterfall, laid in courses from the ground up, each on the one below,
// with moss grown over the shoulders that catch the rain.
const stone=[0x918279,0x807b76,0x958375,0x827878,0x8a817b],moss=[0x7fa653,0x6b9548,0x88ad5c]
type Block=readonly [x:number,foot:number,z:number,w:number,h:number,d:number,moss?:1]
// One side, from the ground up; the other side is its mirror, varied a little.
const courses:readonly Block[]=[
 [3.35,-.6,-1.2,1.3,1.95,1.3],[3.2,-.6,-3.3,1.25,3.3,1.25],[4.35,-.6,-2.4,.85,1.95,1.05,1],
 [2.8,1.15,-.95,.85,1.35,1.05],[3.4,1.2,-1.75,.95,1.6,1.05,1],
 [2.85,2.3,-1.15,1.08,1.6,1.25],[3.05,2.5,-3.05,1.15,1.75,1.3,1],
 [2.2,3.7,-1.05,1.05,1.3,1.15,1],[2.2,3.9,-3,1.35,1.4,1.3],[1.12,4.5,-1.1,.82,1.15,1.05]
]
const crown:readonly Block[]=[[.12,4.72,-1.2,.95,1.25,1.15,1],[.95,4.6,-3,1.15,1.3,1.2],[-.8,4.45,-2.9,1.1,1.55,1.15,1]]
// Small ones that rolled to the foot.
const loose:readonly Block[]=[[4.45,-.35,-.75,.52,.95,.5],[2.62,-.3,.12,.4,.68,.34],[4.9,-.3,-1.5,.36,.7,.42,1]]

const sides=11
type Row=readonly [height:number,reach:number]
const body:readonly Row[]=[[0,.86],[.14,.97],[.4,1],[.66,.975],[.85,.9],[.955,.74]]
function lump(rows:readonly Row[],top:number,edge:(i:number,row:number)=>readonly [number,number,number]){
 const at:number[]=[],index:number[]=[]
 rows.forEach((_,j)=>{for(let i=0;i<sides;i++){
  at.push(...edge(i,j))
  if(j){const a=j*sides+i,b=j*sides+(i+1)%sides;index.push(a-sides,a,b-sides,b-sides,a,b)}
 }})
 const last=(rows.length-1)*sides;at.push(0,top,0)
 for(let i=0;i<sides;i++)index.push(last+i,rows.length*sides,last+(i+1)%sides)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setIndex(index);g.computeVertexNormals()
 return g
}
function block(k:Joiner,[x,foot,z,w,h,d,mossy]:Block,n:number){
 // Squared-off outline: a block with its corners worn round, not a ball.
 const turn=k.roll()*.8-.4,lean=(k.roll()-.5)*.26,rim=Array.from({length:sides},(_,i)=>{
  const a=(i+.3*k.roll())/sides*Math.PI*2,c=Math.cos(a),s=Math.sin(a),r=(Math.abs(c)**3.2+Math.abs(s)**3.2)**(-1/3.2)*(.9+.1*k.roll())
  return [c*r,s*r,(k.roll()-.5)*.1] as const
 })
 const spot=(rows:readonly Row[],grow:number,sag:number)=>(i:number,j:number)=>{
  const [f,r]=rows[j]!,[u,v,dip]=rim[i]!,q=r*(1+.025*Math.sin(j*2.3+i*1.7+n))
  return [u*q*w+Math.sign(u)*grow+lean*f*w,h*f+dip*h*f*.6-(j?0:sag*(.55+.45*Math.sin(i*2.2+n))),v*q*d+Math.sign(v)*grow] as const
 }
 const g=lump(body,h*1.005,spot(body,0,0))
 k.put(g,stone[n%stone.length]!,x,foot,z,{ry:turn},.05,(p,m)=>(.8+.22*T.MathUtils.smoothstep(p.y-foot,0,h*.9))*(m.y>.6?1.13:1)*(.97+.05*Math.sin(p.y*7+n)));g.dispose()
 if(!mossy)return
 const cap:readonly Row[]=[[.8,.985],[.9,.9],[.985,.72]],green=lump(cap,h*1.05,spot(cap,.06,h*.2))
 k.put(green,moss[n%moss.length]!,x,foot,z,{ry:turn},.05,(_,m)=>m.y>.6?1.08:.9);green.dispose()
}
export function portalRocks(k:Joiner){
 let n=0
 for(const s of [-1,1])for(const [x,y,z,w,h,d,m] of [...courses,...loose])
  block(k,[s*(x+(k.roll()-.5)*.14),y,z+(k.roll()-.5)*.16,w*(.95+.12*k.roll()),h*(.97+.08*k.roll()),d,m],n++)
 for(const b of crown)block(k,b,n++)
}

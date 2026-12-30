import {galaxyHeight} from '../../world/travel/rail-profile.ts'
import * as T from 'three'
import {rails,wheelContact} from '../vehicles/lunar-train.ts'
import {group,shape,batch} from '../pets/toys.ts'
import {carve} from '../parts/carvings.ts'

function meteor(phase:number){
 const rock=new T.IcosahedronGeometry(1,1)
 const p=rock.getAttribute('position')
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const r=.9+.17*Math.sin(4*x+phase+7*z)+.13*Math.cos(5*y-3*x+phase)
  p.setXYZ(i,x*r,Math.min(.72,y*r),z*r)
 }
 rock.computeVertexNormals()
 return rock
}

function crateredMoon(){
 const globe=new T.IcosahedronGeometry(1,28)
 const p=globe.getAttribute('position')
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  let h=1
  for(const [a,b,r] of [[.29,.43,.28],[-.57,.06,.24],[-.34,-.47,.15],[.38,-.3,.21],[.78,.02,.11],[-.19,.68,.135]] as const){
   const d=Math.hypot(x-a,y-b,z-Math.sqrt(1-a*a-b*b))/r
   h+=r*(.14*Math.exp(-((d-1)**2)/.045)-.21*Math.max(0,1-d*d))
  }
  p.setXYZ(i,x*h,y*h,z*h)
 }
 globe.computeVertexNormals()
 return globe
}
export function nightRoute(root:T.Group){
 const stage=group(root)
 const deck=rails(stage,420,x=>galaxyHeight(x+59))
 deck.position.set(59,7+wheelContact,0)
 const stars=new T.BufferGeometry(),xyz:number[]=[]
 let seed=316
 const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 for(let i=0;i<2400;i++)xyz.push(rand()*248-65,rand()*117-52,-7-rand()*115)
 stars.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 stage.add(new T.Points(stars,new T.PointsMaterial({color:0xfff3ce,size:.27,transparent:true,opacity:.96})))
 const rocks=group(stage),stones=[meteor(.4),meteor(2.9),meteor(5.3)],crystal=new T.CylinderGeometry(.03,.32,1,5)
 for(let j=0;j<54;j++){
  const w=rand()*1.78+.26
  const outcrop=group(rocks,rand()*174-28,rand()*25-9,-10-rand()*29)
  outcrop.scale.set(w*1.14,w*.79,w)
  outcrop.rotation.set(j*.73,0,rand()*4)
  shape(outcrop,stones[j%3]!,j%2?0x655f8d:0x8d83ad,0,0,0)
  if(j%3===1)for(const s of [-1,1])shape(outcrop,crystal,s===1?0x8de1ed:0x9c91ff,s*.24,.82,0,.84,s===1?1.05:.72,.68).rotation.z=-s*.42
 }
 for(let j=0;j<39;j++){
  const s=j%2?-1:1
  carve('spark',rocks,0xffd68a,j*4-16,5.67+galaxyHeight(j*4-16),s*1.13,.079,.11,.106)
 }
 const orb=group(rocks,106,21,-34)
 shape(orb,crateredMoon(),0xe7d8b3,0,0,0,9,9,9)
 batch(rocks)
 return stage
}

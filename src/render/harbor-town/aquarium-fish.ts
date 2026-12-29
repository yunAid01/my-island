import * as T from 'three'
import {fish} from '../../world/fishing/catalog/fishing.ts'
import {trophy} from '../trophy.ts'
import {group} from '../toys.ts'
import {whaleShark} from '../fishing/aquarium/aquarium-whale.ts'

export type Specimen=(typeof fish)[number]
type Place={x:number,y:number,z:number}
const ahead=.03
// Swim along any closed path: the nose always follows the direction of travel.
function steer(o:T.Object3D,path:(t:number)=>Place,t:number,flat=false){
 const a=path(t),b=path(t+ahead),dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z
 o.position.set(a.x,a.y,a.z)
 o.rotation.set(flat?-.6:0,Math.atan2(dz,-dx),-Math.atan2(dy,Math.hypot(dx,dz))*.7,'YZX')
}
// Round the tunnel tank: along one side, up over the glass vault, and back.
export const overTunnel=(lane:number)=>(t:number):Place=>{
 const a=t*(.15+.018*(lane%5))+lane*2.4,x=(10.2-.35*(lane%4))*Math.sin(a),hump=Math.exp(-((x/2.5)**4))
 return {x,y:1.05+.42*(lane%4)+(3.2-.95-.42*(lane%4)+.13*(lane%3))*hump+.1*Math.sin(a*3+lane),z:-.3+(2.1+.28*(lane%3))*Math.cos(a)}
}
export const inMain=(lane:number)=>(t:number):Place=>{
 const a=t*(.11+.013*(lane%5))+lane*1.9
 return {x:(10-.5*(lane%4))*Math.sin(a),y:1.1+.62*(lane%5)+.24*Math.sin(a*2+lane),z:-10+(1.85-.16*(lane%3))*Math.cos(a)}
}
// Twelve small fish share one moving body, so a shoal costs one fish.
export function shoal(scene:T.Object3D,spec:Specimen,size:number,path:(t:number)=>Place,seed:number,options:{count?:number,jitter?:readonly [number,number,number],name?:string}={}){
 const lead=new T.Group(),swim=trophy(lead),count=options.count??12,offset=options.jitter??[.34,.26,.3],sets:{source:T.Mesh,mesh:T.InstancedMesh}[]=[]
 swim(spec.name,spec.color,4)
 lead.traverseVisible(o=>{
  if(!(o instanceof T.Mesh))return
  const mesh=new T.InstancedMesh(o.geometry,o.material,count);mesh.frustumCulled=false;mesh.name=options.name??'aquarium-shoal';scene.add(mesh);sets.push({source:o,mesh})
 })
 const q=new T.Object3D(),m=new T.Matrix4()
 return (t:number)=>{
  swim(spec.name,spec.color,4+t*1.1+seed);lead.updateMatrixWorld(true)
  for(let i=0;i<count;i++){
   steer(q,path,t-i*.31-.12*Math.sin(i*5))
   q.position.x+=offset[0]*Math.sin(i*2.4+seed);q.position.y+=offset[1]*Math.sin(i*3.7+t*.6);q.position.z+=offset[2]*Math.cos(i*2.4+seed)
   q.scale.setScalar(size*(.85+.3*((i*5)%7)/7));q.updateMatrix()
   for(const {source,mesh} of sets)mesh.setMatrixAt(i,m.multiplyMatrices(q.matrix,source.matrixWorld))
  }
  for(const {mesh} of sets)mesh.instanceMatrix.needsUpdate=true
 }
}
const named=(name:string)=>fish.find(f=>f.name===name)!
export function aquariumFish(scene:T.Object3D,stock:()=>readonly Specimen[],level:()=>number){
 const lowLane=(at:(t:number)=>Place,y:number)=>(t:number)=>{const p=at(t);return {...p,y:p.y*.5+y}}
 const shoals=[shoal(scene,named('귤빛돔'),.27,overTunnel(3),1),shoal(scene,named('청보리송사리'),.24,lowLane(overTunnel(1),.35),4),shoal(scene,named('달점농어'),.36,inMain(2),2),shoal(scene,named('홍옥놀래기'),.3,lowLane(inMain(6),.3),7)]
 const whale=group(scene),swimWhale=whaleShark(whale);whale.scale.setScalar(.92)
 const voyage=(t:number):Place=>{const a=t*.13;return {x:8*Math.sin(a),y:3.25+.25*Math.sin(a*2.3),z:-10.1+1.35*Math.cos(a)}}
 const rays=['오로라가오리','천둥가오리'].map((name,i)=>{const g=group(scene),swim=trophy(g),path=i?inMain(4):overTunnel(8);g.scale.setScalar(i?.95:.7);return (t:number)=>{steer(g,path,t*.8,true);swim(name,named(name).color,t*.7+3)}})
 // Each gift gets a place of its own: over the tunnel first, then the big tank.
 const places=Array.from({length:18},(_,i)=>{const g=group(scene);g.visible=false;g.name='donated-fish';return {g,swim:trophy(g),path:i%3===2?inMain(i):overTunnel(i),main:i%3===2}})
 return (t:number,z:number)=>{
  shoals.forEach((s,i)=>{if(i<2?z>-6.8:z<4.5)s(t)})
  steer(whale,voyage,t);swimWhale(t);rays.forEach(r=>r(t))
  const gifts=stock(),room=Math.min(gifts.length,10+4*level()),turn=gifts.length>room?Math.floor(t/20):0
  places.forEach(({g,swim,path,main},i)=>{
   g.visible=i<room;if(!g.visible)return
   const spec=gifts[(i+turn)%gifts.length]!
   steer(g,path,t,/가오리|넙치|가자미/.test(spec.name));g.scale.setScalar((main?.62:.46)+Math.min(.16,spec.size*.0016));g.userData.species=spec.name
   swim(spec.name,spec.color,t*(.7+.05*(i%4))+i*.8+3)
  })
 }
}

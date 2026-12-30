import * as T from 'three'
import {waterparkDeck as deck,waterparkSwimming} from '../../world/waterpark/waterpark.ts'

type Point={x:number,y:number,z:number,visible?:boolean}
type Mark={x:number,z:number,yaw:number,born:number}
const arcs=new T.RingGeometry(.94,1,30,1,Math.PI/2-1.22,2.44).rotateX(-Math.PI/2)
const beads=new T.SphereGeometry(1,6,4)
const ringInk=new T.Color(0xd8ffff),foamInk=new T.Color(0xf0ffff),waterInk=new T.Color(0x6eced2)
const scratch=new T.Object3D(),color=new T.Color()
const ttl=.82,marks=6,drops=12
const surface=deck.y-.057
function instanced(g:T.BufferGeometry,count:number,opacity:number){
 const m=new T.InstancedMesh(g,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity,depthWrite:false,side:T.DoubleSide}),count)
 m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;m.renderOrder=3;m.count=0
 return m
}
/** Local visual-only water displacement: short world-anchored arcs, not a camera-following decal. */
export function swimWake(parent:T.Object3D){
 const root=new T.Group();root.name='swim-wake';parent.add(root);root.visible=false
 const ripples=instanced(arcs,marks+2,.61),splash=instanced(beads,drops,.88)
 root.add(ripples,splash)
 let history:Mark[]=[],prev:Point|undefined,lastMark=-Infinity,lastT=0,yaw=0,motion=0
 function add(mesh:T.InstancedMesh,x:number,y:number,z:number,turn:number,sx:number,sy:number,sz:number,tint:T.Color){
  scratch.position.set(x,y,z);scratch.rotation.set(0,turn,0);scratch.scale.set(sx,sy,sz);scratch.updateMatrix()
  mesh.setMatrixAt(mesh.count,scratch.matrix);mesh.setColorAt(mesh.count,tint);mesh.count++
 }
 function update(t:number,p?:Point){
  const wet=!!p&&p.visible!==false&&waterparkSwimming(p.x,p.z)&&p.y<deck.y+.16
  root.visible=wet;ripples.count=0;splash.count=0
  if(!wet||!p){history=[];prev=undefined;motion=0;lastMark=-Infinity;return}
  if(prev){
   const dx=p.x-prev.x,dz=p.z-prev.z,dist=Math.hypot(dx,dz),dt=t-lastT
   if(dist>2.4||dt<0||dt>.5){history=[];motion=0;lastMark=t}
   else if(dt>.00001){
    const speed=dist/dt;motion=T.MathUtils.lerp(motion,Math.min(1,speed/2.0),1-Math.exp(-8*dt))
    if(speed>.12)yaw=Math.atan2(dx,dz)
   }
  }
  prev={x:p.x,y:p.y,z:p.z};lastT=t
  history=history.filter(m=>t-m.born<ttl)
  const dx=Math.sin(yaw),dz=Math.cos(yaw)
  if(motion>.19&&t-lastMark>.13){
   const x=p.x-dx*.25,z=p.z-dz*.25
   if(waterparkSwimming(x,z)){history.push({x,z,yaw,born:t});if(history.length>marks)history.shift()}
   lastMark=t
  }
  // Keep the old wake where the swimmer actually displaced water; current actor only emits new crests.
  for(const m of history){
   const age=(t-m.born)/ttl,size=.38+age*.78
   color.copy(ringInk).lerp(waterInk,age*.9)
   add(ripples,m.x,surface,m.z,m.yaw,size*(1+age*.28),1,size*.66,color)
  }
  const pulse=(t*.76)%1,radius=.50+pulse*.47
  color.copy(ringInk).lerp(waterInk,pulse*.82)
  add(ripples,p.x,surface,p.z,yaw,radius,1,radius*.8,color)
  add(ripples,p.x,surface+.001,p.z,yaw+Math.PI,radius*.92,1,radius*.8,color)
  // Arc-based hand splashes alternate left/right; idle treading uses only a few small arcs.
  for(let j=0;j<(motion>.15?drops:4);j++){
   const side=j%2?1:-1,phase=(t*(2.7+motion*.55)+Math.floor(j/2)*.17+(side===1?.5:0))%1
   const across=side*(.48+phase*(.32+motion*.29)),aft=.19-phase*(.33+motion*.4)
   const x=p.x+dz*across+dx*aft,z=p.z-dx*across+dz*aft
   if(!waterparkSwimming(x,z))continue
   const s=(.033+.029*motion)*(1-phase*.58),height=.018+Math.sin(Math.PI*phase)*(.09+.22*motion)
   color.copy(foamInk).lerp(ringInk,phase)
   add(splash,x,surface+height,z,yaw,s,.70*s,s,color)
  }
  for(const mesh of [ripples,splash]){mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true}
 }
 return {root,ripples,splash,update}
}

import * as T from 'three'
import {box,oval,shape,group,batch} from '../pets/toys.ts'
import {dungeon} from '../../world/gear-dungeon/routes.ts'
import type {IslandId} from '../../world/land/islands.ts'
import {monster} from '../monsters/monster.ts'
import {terrainProp,guardian} from './dungeon-art.ts'
import {icon} from './motifs.ts'
import type {DungeonRun} from '../../world/gear-dungeon/run.ts'
const cyl=new T.CylinderGeometry(.5,.5,1,12),marker=new T.TorusGeometry(.5,.10,6,20)
const cream=0xf6eedc,oak=0x8d785f
function walkBridge(parent:T.Group,a:{x:number,z:number,h:number},b:{x:number,z:number,h:number},color:number,below:number){
 const p=new T.Vector3(a.x,a.h-.08,a.z),q=new T.Vector3(b.x,b.h-.08,b.z),vec=q.clone().sub(p)
 const mid=p.clone().lerp(q,.5),bridge=box(parent,color,mid.x,mid.y,mid.z,1.04,.22,vec.length())
 bridge.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),vec.clone().normalize())
 for (const t of [.25,.75]) {const foot=p.clone().lerp(q,t);const rise=foot.y-.10-below;if(rise>0)box(parent,color,foot.x,below+rise/2,foot.z,.32,rise,.35)}
 const steps=Math.floor(vec.length()/.38)
 for(let i=1;i<steps;i++){const t=i/steps,l=p.clone().lerp(q,t);const trim=box(parent,cream,l.x,l.y+.13,l.z,1.03,.045,.045);trim.quaternion.copy(bridge.quaternion)}
}
export function dungeonModel(parent:T.Object3D,island:IslandId,native=false){
 let guardianTick:ReturnType<typeof monster>|undefined
 const d=dungeon(island),g=group(parent),fixed=group(g),overlay=group(g)
 const below=island==='sky'?-2:-.65
 box(fixed,d.edge,0,below-.36,-1.1,12.4,.72,16.4)
 if(island==='lava'){for(let i=0;i<5;i++)box(fixed,0xf77f50,-4+i*1.85,below+.04,-1.2,.32,.07,15.5).rotation.y=.13}
 if(island==='moon'){for(let i=0;i<7;i++)shape(fixed,marker,0xc4b9e0,Math.cos(i*2.4)*4,below+.04,Math.sin(i*2.4)*5-1,.9,.9,.9).rotation.x=Math.PI/2}
 for(const [id,a] of d.nodes.entries()){
  const size=a.id==='boss'?2.55:a.id==='entry'||a.id==='exit'?1.9:1.75
  // Each floating/raised platform has tangible strata and a broad walkable top.
  shape(fixed,cyl,d.ground,a.x,below+(a.h-.22-below)/2,a.z,size*.87,Math.max(.15,a.h-.22-below),size*.87)
  shape(fixed,cyl,d.ground,a.x,a.h-.35,a.z,size,.7,size)
  shape(fixed,cyl,d.edge,a.x,a.h-.09,a.z,size+.08,.14,size+.08)
  for(const bId of a.neighbors){const b=d.nodes.find(n=>n.id===bId)!;if(d.nodes.indexOf(b)>id)walkBridge(fixed,a,b,island==='lava'?oak:cream,below)}
  for(const [sx,sz] of [[-.73,.57],[.73,-.57]] as const)terrainProp(g,island,a.x+sx,a.h,a.z+sz,.65)
  if(a.puzzle){icon(g,island,a.x,a.h+.35,a.z,.33);shape(fixed,cyl,cream,a.x,a.h+.08,a.z,.59,.16,.59)}
  if(a.id==='gate'){
   for(const s of [-1,1])box(fixed,d.ground,a.x+s*.66,a.h+.65,a.z,.28,1.32,.31)
   box(fixed,d.edge,a.x,a.h+1.39,a.z,1.65,.28,.34)
  }
  if(a.id==='boss'){if(native){const rig=group(g,a.x+.46,a.h,a.z-.66);rig.name='native-dungeon-guardian';rig.scale.setScalar(.72);guardianTick=monster(rig,island,2)}else guardian(g,island,a.x,a.h,a.z)}
  if(a.id==='exit'){
   shape(fixed,marker,cream,a.x,a.h+.67,a.z,1.2,1.2,1.2)
   oval(fixed,d.edge,a.x,a.h+.1,a.z,.66,.09,.57)
  }
 }
 for(let i=0;i<9;i++){const x=(i%2?-1:1)*(4.95+(i%3)*.24),z=5.4-i*1.28;terrainProp(g,island,x,below+.08,z,.7+(i%3)*.13)}
 batch(fixed,true)
 function sync(run:DungeonRun){
  overlay.clear()
  for(const [i,id] of run.solved.entries()){const n=d.nodes.find(n=>n.id===id)!;shape(overlay,marker,0xffe49f,n.x,n.h+.05,n.z,1.43,1.43,1.43).rotation.x=Math.PI/2;overlay.children[i]!.name='solved'}
  if(native)return
  const colors=[0xf2ad83,0x85a9ef,0xf2c975,0xc9a3e4,0x96d5b1]
  for(const [i,member] of run.members.entries()){
   const n=d.nodes.find(n=>n.id===run.positions[member])!
   oval(overlay,colors[i]!,n.x+Math.sin(i*2.4)*.41,n.h+.29,n.z+Math.cos(i*2.4)*.36,.18,.27,.18)
  }
 }
 return {group:g,sync,tick:(t:number)=>guardianTick?.(t,t*.92)}
}

import * as T from 'three'
import type {BuiltSeat} from '../../world/build/places.ts'
import {springShape,swingShape} from '../../world/build/works.ts'
import type {Site} from '../../world/build/site.ts'
import {rise,span} from '../../world/harbor/harbor.ts'
import {group} from '../pets/toys.ts'
import {ridden,swayAngle,timeNow} from './sway.ts'
import {pieceModel} from './models.ts'
import {partMatrix,type MovingPart} from './works/moving.ts'
import {boardPaint,swingBoard} from './works/swing.ts'

const steamPer=7
type Turning={mesh:T.InstancedMesh,list:{base:T.Matrix4,x:number,z:number,move:MovingPart,own:T.Matrix4}[]}
// The parts of the builds that move: swing seats on their ropes, and steam.
export function livingWorks(home:T.Object3D){
 const root=group(home as T.Group);root.scale.set(1/span,1/rise,1/span);root.name='isle-living'
 let boards:T.InstancedMesh|undefined,steam:T.InstancedMesh|undefined,swings:BuiltSeat[]=[],springs:{x:number,y:number,z:number}[]=[]
 const turning=new Map<string,Turning>()
 const m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(0,0,0,'YXZ'),at=new T.Vector3(),size=new T.Vector3(1,1,1)
 const drop=(mesh?:T.InstancedMesh)=>{mesh?.removeFromParent();mesh?.dispose()}
 // Wheels, horses, planks and sails: one draw for each shape, however many stand.
 function gather(sites:readonly Site[]){
  for(const v of turning.values())v.list.length=0
  for(const s of sites.flatMap(site=>site.standing))if(s.kind.work!==undefined)pieceModel(s.code).traverse(o=>{
   const move=(o.userData.move??o.parent?.userData.move) as MovingPart|undefined
   if(!(o instanceof T.Mesh)||!move)return
   const id=o.geometry.uuid,own=o.userData.move?new T.Matrix4():o.matrix
   let v=turning.get(id)
   if(!v){v={mesh:new T.InstancedMesh(o.geometry,o.material as T.Material,8),list:[]};v.mesh.castShadow=v.mesh.receiveShadow=o.castShadow;v.mesh.frustumCulled=false;root.add(v.mesh);turning.set(id,v)}
   v.list.push({base:new T.Matrix4().makeRotationY(s.turn*Math.PI/180).setPosition(s.x,s.y,s.z),x:s.x,z:s.z,move,own})
  })
  for(const v of turning.values())if(v.list.length>v.mesh.instanceMatrix.count){const old=v.mesh;v.mesh=new T.InstancedMesh(old.geometry,old.material,v.list.length+8);v.mesh.castShadow=v.mesh.receiveShadow=old.castShadow;v.mesh.frustumCulled=false;drop(old);root.add(v.mesh)}
 }
 function move(near:(s:{x:number,z:number})=>boolean){
  for(const v of turning.values()){
   const live=v.list.filter(near);v.mesh.count=live.length;v.mesh.visible=live.length>0
   live.forEach((o,i)=>v.mesh.setMatrixAt(i,partMatrix(o.move.part,o.move.i,timeNow(),ridden(o),m).premultiply(o.base).multiply(o.own)))
   if(live.length)v.mesh.instanceMatrix.needsUpdate=true
  }
 }
 return {
  lay(sites:readonly Site[],seats:readonly BuiltSeat[]){
   gather(sites);swings=seats.filter(s=>s.swing!==undefined);springs=sites.flatMap(s=>s.standing.filter(p=>p.kind.name==='바위 노천탕').map(({x,y,z})=>({x,y,z})))
   if(swings.length>(boards?.instanceMatrix.count??0)){
    drop(boards);boards=new T.InstancedMesh(swingBoard(),boardPaint(),swings.length+4);boards.castShadow=boards.receiveShadow=true;boards.frustumCulled=false;root.add(boards)
   }
   if(springs.length*steamPer>(steam?.instanceMatrix.count??0)){
    drop(steam);steam=new T.InstancedMesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({name:'spring-steam',color:0xffffff,transparent:true,opacity:.17,depthWrite:false}),(springs.length+1)*steamPer);steam.frustumCulled=false;root.add(steam)
   }
  },
  tick(t:number,p:{x:number,z:number}){
   const near=(s:{x:number,z:number})=>Math.hypot(s.x-p.x,s.z-p.z)<70
   move(s=>Math.hypot(s.x-p.x,s.z-p.z)<120)
   if(boards){
    const live=swings.filter(near);boards.count=live.length;boards.visible=live.length>0
    live.forEach((s,i)=>{e.set(swayAngle(s),s.yaw,0);boards!.setMatrixAt(i,m.compose(at.set(s.x,s.floor+swingShape.bar,s.z),q.setFromEuler(e),size.setScalar(1)))})
    if(live.length)boards.instanceMatrix.needsUpdate=true
   }
   if(steam){
    const live=springs.filter(near);steam.count=live.length*steamPer;steam.visible=live.length>0
    live.forEach((s,i)=>{for(let j=0;j<steamPer;j++){
     const life=(t*.17+j/steamPer+i*.37)%1,a=j*2.4+i,r=.25+1.05*((j*.618)%1)
     steam!.setMatrixAt(i*steamPer+j,m.compose(at.set(s.x+r*Math.sin(a)+.2*Math.sin(t*.6+j),s.y+springShape.water+.1+life*1.9,s.z+r*Math.cos(a)),q.identity(),size.setScalar(.36*Math.sin(Math.PI*life)*(.7+life)+.001)))
    }})
    if(live.length)steam.instanceMatrix.needsUpdate=true
   }
  }
 }
}

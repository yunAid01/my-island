import * as T from 'three'
import {farmDuration} from '../../world/farming/farm-motion.ts'
import {treeFall} from '../homes/settlement-view.ts'

type Spot={x:number,y:number,z:number,size:number,turn:number}
// A few trees can come down at once: yours and your friends'. Each borrows one
// turntable, turned so that the tree always falls away from whoever cut it.
export function falls(root:T.Object3D,places=3){
 const rigs:{table:T.Group,tree:T.Group,play:ReturnType<typeof treeFall>,slot:number,start:number}[]=[]
 function rig(){
  const free=rigs.find(r=>r.slot<0)
  if(free||rigs.length>=places)return free??rigs.reduce((a,b)=>a.start<b.start?a:b)
  const table=new T.Group(),tree=new T.Group()
  root.add(table)
  const made={table,tree,play:treeFall(table,[tree],true),slot:-1,start:0}
  rigs.push(made)
  return made
 }
 const matrix=new T.Matrix4()
 return {
  fell(slot:number,spot:Spot,stump:number,yaw:number,start:number){
   const r=rig()
   r.slot=slot;r.start=start
   r.table.visible=true
   r.table.position.set(spot.x,spot.y,spot.z);r.table.rotation.y=yaw;r.table.scale.setScalar(stump)
   r.tree.rotation.y=spot.turn-yaw;r.tree.scale.setScalar(spot.size/stump)
  },
  tick(t:number){
   for(const r of rigs){
    if(r.slot<0)continue
    if(t-r.start>=farmDuration){r.slot=-1;r.table.visible=false;continue}
    r.play([1],'chop',0,Math.max(0,t-r.start),0)
   }
  },
  falling:(slot:number)=>rigs.some(r=>r.slot===slot),
  // Where the tree is now, in the metres of the root, or nothing once it is down.
  pose(slot:number){
   const r=rigs.find(r=>r.slot===slot)
   if(!r?.tree.visible)return
   matrix.identity()
   for(let p:T.Object3D|null=r.tree;p&&p!==root;p=p.parent){p.updateMatrix();matrix.premultiply(p.matrix)}
   return matrix
  }
 }
}

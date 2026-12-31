import * as T from 'three'
import {ferryman,raftAt} from '../../world/expedition/raft.ts'
import {contactShade} from '../sky/daylight.ts'
import {ferrymanModel} from './ferryman.ts'
import {metres} from './metres.ts'
import {raftModel,raftStages,raftWake} from './raft-model.ts'

/** The two rafts of 아마존섬 with their ferrymen, and the landings they call at. */
export function raftScene(parent:T.Object3D,seed:number){
 const river=metres(parent);river.name='river-rafts';river.add(raftStages(seed))
 const pattern=raftModel(),foam=raftWake()
 const boats=[0,1].map(i=>{
  const root=i?pattern.clone():pattern,wake=i?foam.clone():foam,man=ferrymanModel(),water=wake.material=(foam.material as T.MeshBasicMaterial).clone()
  man.root.position.set(ferryman.x,.02,ferryman.z);man.root.rotation.y=Math.PI;root.add(man.root);contactShade(man.root,1.1)()
  river.add(root,wake);return {root,wake,man,water}
 })
 return (t:number)=>boats.forEach(({root,wake,man,water},i)=>{
  const p=raftAt(seed,i,t),work=Math.min(1,p.speed/2)
  root.position.set(p.x,p.y,p.z);root.rotation.set(.012*Math.sin(t*1.1+i),p.yaw,.014*Math.sin(t*.9+i*2))
  wake.position.x=p.x;wake.position.z=p.z;wake.rotation.y=p.yaw;wake.visible=work>.03;water.opacity=work*.8
  man.tick(t+i*2.1,work)
 })
}

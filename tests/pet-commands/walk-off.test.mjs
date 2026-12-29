import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {commandStage} from '../../src/render/pet-commands/stage.ts'

// Pets that had been amusing themselves slid after their owner on stiff legs.
test('a pet called away from its play steps along for as long as its owner walks',()=>{
 for(const lift of ['pet-step','dragon-flight',undefined]){
  const stage=commandStage(),root=new T.Group(),floor=()=>0,owner={x:0,z:3,yaw:0},dt=1/60;let stepped=0
  if(lift){const g=new T.Group();g.name=lift;root.add(g)}
  const actor={root,move:(_,distance)=>{stepped=distance}},chase={key:{},act:()=>({x:1.2,z:0,yaw:0,run:false,roll:0,hop:0})}
  let t=0;const frame=play=>{t+=dt;stepped=0;stage.play(0,[actor],owner,undefined,t,dt,floor,[owner],play);return stepped}
  for(let i=0;i<120;i++)frame(chase)
  assert.equal(root.userData.commanded,true)
  for(let i=0;i<180;i++){
   root.position.z-=5*dt;owner.z-=5*dt
   const before=stage.where(0)?.clone(),step=frame(),after=stage.where(0)
   if(i>5&&after)assert.ok(Math.abs(step-after.distanceTo(before))<1e-6&&step>.02,`${lift} frame ${i}: ${step}`)
  }
  for(let i=0;i<90;i++)frame()
  assert.equal(root.userData.commanded,undefined,'handed back once they stand still')
 }
})

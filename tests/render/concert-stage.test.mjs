import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Scene,Vector3} from 'three'
import {rise,span} from '../../src/world/harbor/harbor.ts'
import {homeReserved} from '../../src/world/nature/forage.ts'
import {habitat} from '../../src/world/land/biome.ts'
import {ground} from '../../src/world/travel/journey.ts'
import {route} from '../../src/world/land/footpath.ts'
import {stageCenter,stageSeats,nearStage,stageBlocked} from '../../src/world/plaza/concert.ts'
import {concertStage} from '../../src/render/plaza/concert-stage.ts'
import {autoWalk} from '../../src/render/hud/autowalk.ts'

test('the stage sits on dry ground with two reachable marks and protected speakers',()=>{
 const {x,z}=stageCenter
 for(let i=-5;i<=5;i++)for(let j=-3;j<=3;j++)assert.equal(ground('home',0,x+i,z+j),0)
 assert.ok(!habitat('home',0).some(p=>nearStage(p.x,p.z)&&!homeReserved(p.x,p.z)))
 for(const p of stageSeats){
  assert.ok(route({x:0,z:2},p,(a,b)=>!stageBlocked(a,b)&&ground('home',0,a,b)!==null).length)
  assert.equal(stageBlocked(p.x,p.z),false)
 }
 for(const s of [-1,1])assert.equal(stageBlocked(x+4.45*s,z-1.5),true)
})

test('stage walk pairs local dancers, leaves the network partner under their own control',t=>{
 const original=globalThis.document
 globalThis.document={getElementById:()=>({classList:{add(){},remove(){}}})}
 t.after(()=>{if(original)globalThis.document=original;else delete globalThis.document})
 for(const online of [false,true]){
  const players=[-1,1].map(x=>({position:new Vector3(x,0,2),rotation:{y:0}}))
  const noop=()=>{}
  const walks=autoWalk(players,[],()=>0,noop,noop,()=>'home',()=>0,stageBlocked,online)
  let arrived=false
  walks.stage(()=>{arrived=true})
  for(let i=0;i<200&&walks.busy();i++)walks.step(.05)
  assert.equal(arrived,true)
  assert.equal(players[0].position.x,stageSeats[0].x)
  assert.equal(players[1].position.x,online?1:stageSeats[1].x)
 }
})

test('concert lens frames musicians and lights on phone and desktop',()=>{
 const home=new Scene()
 home.scale.set(span,rise,span)
 const stage=concertStage(home)
 const root=home.getObjectByName('concert-stage')
 assert.ok(root)
 assert.ok(!stage.shot({x:0,z:0}))
 assert.ok(stage.shot(stageSeats[0]).groupShot)
 for(const aspect of [390/844,16/9]){
  const lens=new PerspectiveCamera(43,aspect,.1,360)
  for(let i=0;i<200;i++){stage.tick(i*.02);stage.frame(lens,.02,true)}
  lens.updateMatrixWorld()
  for(const x of [-4.55,4.55])for(const y of [0,4.3]){
   const p=new Vector3(stageCenter.x+x,y,stageCenter.z-2).project(lens)
   assert.ok(Math.abs(p.x)<1&&Math.abs(p.y)<1)
  }
 }
})

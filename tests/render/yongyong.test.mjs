import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Scene,Group} from 'three'
import {plazaDragon} from '../../src/render/plaza/plaza-dragon.ts'
import {petTeams} from '../../src/render/pets/pet-teams.ts'
import {movePetTeams} from '../../src/render/pets/pet-trails.ts'

test('YongYong’s reference features survive a hood change, except the covered ears',()=>{
 const dragon=plazaDragon(new Scene())
 for(const look of ['bunny','sheep','base']){
  dragon.dress(look)
  dragon.idle(1.05)
  const names=[]
  dragon.root.traverseVisible(o=>names.push(o.name))
  for(const key of ['dragon-horns','whisker-left','whisker-right','fang','dragon-tail','dragon-spines'])
   assert.ok(names.includes(key),key)
  assert.equal(names.includes('mint-ear'),look==='base')
  if(look==='base'){
   assert.equal(names.filter(k=>k==='belly-stripe').length,3)
   const tail=new Box3().setFromObject(dragon.root.getObjectByName('dragon-tail'),true)
   assert.ok(tail.min.z<-.76)
  }
 }
})

test('short strides turn into a continuous climb, swoop and landing with feet tucked',()=>{
 const pet=plazaDragon(new Scene())
 const get=name=>pet.root.getObjectByName(name)
 const dt=1/60
 let last=0,landed=false,climbed=false,high=0,low=Infinity
 for(let i=0;i<920;i++){
  pet.move(i*dt,2.3*dt,dt)
  const h=get('dragon-flight').position.y
  assert.ok(Math.abs(h-last)<.09)
  if(h>.8)climbed=true
  if(climbed&&h<.002)landed=true
  if(i>190&&i<325){
   high=Math.max(high,h)
   low=Math.min(low,h)
   assert.ok(get('left').rotation.x>.3)
  }
  last=h
 }
 assert.ok(landed)
 assert.ok(high-low>.14)
 for(let i=0;i<100;i++)pet.move(16+i*dt,0,dt)
 assert.equal(get('dragon-flight').position.y,0)
 assert.ok(Math.abs(new Box3().setFromObject(pet.root,true).min.y)<.01)
})

test('movement choice affects only the trailing dragon, leaving owner clothing packets intact',()=>{
 const group=petTeams(new Scene(),null)
 const frame={key:'home/0',active:1,casting:false,dt:1/60,elapsed:1/60,t:0,floor:()=>.3}
 const players=[{root:new Group()},{root:new Group()}]
 const dragon=group.teams[1].pets[1].root
 const packet=structuredClone(group.packet(1))
 for(const mode of ['fly','walk']){
  group.dragonMode(1,mode)
  for(let n=0;n<220;n++){
   players[1].root.position.z+=.045
   frame.t+=frame.dt
   movePetTeams(group.teams,players,frame)
  }
  const height=dragon.getObjectByName('dragon-flight').position.y
  assert.equal(mode==='fly',height>.65)
  assert.ok(Math.abs(dragon.position.y-.308)<.001)
  assert.ok(Math.abs(dragon.position.z-players[1].root.position.z)<3)
 }
 assert.deepEqual(group.packet(1),packet)
})

test('Yun can fly independently while Park keeps the original movement preference',()=>{
 const before=globalThis.localStorage,items=new Map([['kkuik.yongyong.motion.v1','walk']])
 try{
  globalThis.localStorage={getItem:key=>items.get(key)??null,setItem:(key,value)=>items.set(key,value)}
  const gear=petTeams(new Scene(),null)
  assert.equal(gear.dragonMode(0),'free')
  assert.equal(gear.dragonMode(1),'walk')
  gear.dragonMode(0,'fly')
  const restored=petTeams(new Scene(),null)
  const frame={key:'home/0',active:0,casting:false,dt:1/60,elapsed:1/60,t:0,floor:()=>.3}
  const players=[{root:new Group()},{root:new Group()}]
  for(let i=0;i<120;i++){
   players[0].root.position.z+=.05
   frame.t+=frame.dt
   movePetTeams(restored.teams,players,frame)
  }
  const [yun,park]=restored.teams.map(team=>team.pets.find(p=>p.root.name==='dragon').root)
  assert.ok(yun.getObjectByName('dragon-flight').position.y>.65)
  assert.equal(park.getObjectByName('dragon-flight').position.y,0)
  assert.ok(yun.position.z>0)
 }finally{
  if(before===undefined)delete globalThis.localStorage
  else globalThis.localStorage=before
 }
})

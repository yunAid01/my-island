import assert from 'node:assert/strict'
import test from 'node:test'
import {Group,Scene,Vector3} from 'three'
import {friend} from '../../src/render/friends.ts'
import {petTeams} from '../../src/render/pet-teams.ts'
import {movePetTeams} from '../../src/render/pet-trails.ts'
import {dances,danceStep} from '../../src/world/dance.ts'
import {houseParty} from '../../src/render/house-party.ts'
import {neighborModel} from '../../src/render/neighbor-model.ts'
import {residents} from '../../src/world/neighbors.ts'

test('performers keep their roots and land the supporting shoe on all three scores',()=>{
 const p=new Vector3()
 for(const seat of [0,1]){
  const actor=friend(new Scene(),!!seat)
  const shoes=actor.root.getObjectsByProperty('name','stride-boot')
  const body=actor.root.getObjectByName('portrait-body')
  for(const game of Object.keys(dances)){
   for(let n=0;n<300;n++){
    const t=n/60,d=danceStep(game,t,seat)
    actor.animate(t,0,false)
    actor.play(game,t,0,0)
    assert.ok(Math.abs(body.rotation.y-d.spin-d.turn)<.0001)
    assert.equal(actor.root.rotation.y,0)
    assert.equal(actor.root.position.length(),0)
    const y=Math.min(...shoes.map(shoe=>shoe.getWorldPosition(p).y))
    assert.ok(Math.abs(y-d.hop)<.0001,game+' '+n)
   }
   actor.animate(5,0,false)
   actor.play('',5,0,0)
   assert.ok(Math.abs(body.rotation.y)<.0001)
   assert.ok(shoes.every(shoe=>Math.abs(shoe.getWorldPosition(p).y)<.0001))
  }
 }
})

test('all seven pets join their own leader with or without costumes and return to idle',()=>{
 const group=petTeams(new Scene(),null),players=[{root:new Group()},{root:new Group()}]
 const {pets,teams}=group
 const frame={key:'home/0',active:0,casting:false,dt:1/60,elapsed:1/60,t:0,floor:()=>0}
 for(const style of ['base','bunny']){
  for(const pet of [...pets,...teams.flatMap(team=>team.pets)])pet.dress(style)
  for(const seat of [0,1])for(const game of Object.keys(dances)){
   const dance=i=>i===seat?danceStep(game,frame.t,i):undefined
   for(const t of [.28,1.81,3.02]){
    frame.t=t
    movePetTeams(teams,players,{...frame,dance})
    pets[0].move(t,0,1/60,dance(0))
    teams.forEach((team,i)=>{
     const d=dance(i)
     for(const pet of i?team.pets:[...team.pets,...pets]){
      const dragon=pet.root.name==='dragon'
      const stage=pet.root.getObjectByName(dragon?'dragon-flight':'pet-step')
      assert.ok(Math.abs(stage.rotation.y-(d?.spin??0))<.0001)
      assert.ok(Math.abs(stage.position.y-.72*(d?.hop??0))<.0001)
      if(d){
       const left=pet.root.getObjectsByProperty('name',dragon?'wing-left':style==='base'?'left-arm':'coat-left').find(p=>p.visible)
       assert.ok(left&&Math.abs(left.rotation.z)>.1,pet.root.name+' '+style+' '+seat+' '+game)
      }
      pet.move(t,0,1/60)
      assert.equal(stage.position.y,0)
      assert.equal(stage.rotation.y,0)
     }
    })
   }
  }
 }
})

test('all five home parties can change dances without moving the outdoor pet rigs',()=>{
 const old=globalThis.document,scene=new Scene(),companions=petTeams(scene,null)
 const parties=houseParty({open:true,addEventListener(){},setAttribute(){},append(){},querySelector(){},
  classList:{add(){},remove(){}}},companions)
 const close={focus(){}}
 let current,seat=0
 const renderer={domElement:{width:390,height:844},render(room){
  room.updateMatrixWorld()
  const pets=[...room.getObjectsByProperty('name','pet-step'),...room.getObjectsByProperty('name','dragon-flight')]
  assert.equal(pets.length,seat===0?4:3)
  for(const pet of pets)assert.ok(Math.abs(pet.rotation.y-(current?.spin??0))<.0001)
  room.traverseVisible(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
 }}
 for(const [index,[spec]] of residents.entries()){
  seat=index%2
  const host=neighborModel(scene,spec)
  const choices=[]
  try{
   globalThis.document={createElement:()=>({remove(){},dataset:{},setAttribute(){},
    querySelector:key=>key==='button'?close:{},querySelectorAll:()=>[{before:b=>choices.push(b)},{}]})}
   parties.enter(host,spec.name,index)
  }finally{globalThis.document=old}
  assert.equal(choices.length,3)
  current=undefined
  parties.draw(renderer,0,seat)
  for(const [i,b] of choices.entries()){
   b.onclick()
   current=danceStep(b.dataset.dance,i+.71,1)
   parties.draw(renderer,i+.71,seat)
  }
  close.onclick()
  assert.equal(parties.draw(renderer,4,seat),false)
  for(const pet of [...companions.pets,...companions.teams.flatMap(t=>t.pets)])assert.equal(pet.root.parent,scene)
 }
})

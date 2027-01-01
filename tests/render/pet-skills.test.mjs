import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Scene,Vector3} from 'three'
import {rosters} from '../../src/world/pets/pet-looks.ts'
import {petTeams} from '../../src/render/pets/pet-teams.ts'
import {petSkills} from '../../src/render/pets/pet-skills.ts'

function lab(){
 const scene=new Scene(),actor=new Group()
 scene.add(actor)
 const team=petTeams(scene,null),notes=[]
 let t=0,role=0,away
 const skills=petSkills(team,()=>role,root=>root===away,s=>notes.push(s),()=>t)
 return {actor,team,skills,notes,seat:i=>role=i,stay:p=>away=p,
  draw:(n,ground=()=>0,allow=true)=>{t=n;skills.tick(t,.016,actor,ground,allow);scene.updateMatrixWorld(true)}}
}
test('each pet performs beside its owner and releases its trail without moving its anchor',()=>{
 const {team,skills,seat,draw}=lab()
 let time=0
 rosters.forEach((roster,i)=>{
  seat(i)
  for(const id of roster){
   const {root}=team.model(i,id)
   root.position.set(-8,0,-3);root.visible=true
   draw(time)
   assert.ok(skills.use(id))
   draw(time+.01);draw(time+1.23)
   assert.ok(root.getWorldPosition(new Vector3()).length()<2.5)
   assert.equal(root.position.x,-8)
   const effects=root.getObjectByName('pet-skill')
   assert.ok(effects.visible)
   assert.equal(skills.view(time+1.23).weight,1)
   if(id==='dragon'){
    const mouth=root.getObjectByName('fang').parent
    const fire=root.getObjectByName('dragon-fire')
    assert.ok(fire.visible&&fire.parent===mouth)
    assert.ok(fire.position.distanceTo(new Vector3(0,-.144,.43))<.001)
   }
   draw(time+3.2)
   assert.ok(!effects.visible&&root.matrixAutoUpdate)
   assert.equal(skills.view(time+3.2),undefined)
   assert.equal(root.getWorldPosition(new Vector3()).x,-8)
   assert.equal(skills.use(id),false)
   time+=4
  }
 })
})
test('daycare, owner, travel and terrain gates apply without using up the trick',()=>{
 const {team,skills,draw,stay}=lab()
 const {root}=team.model(0,'curl')
 stay(root)
 assert.equal(skills.use('curl'),false)
 stay(undefined)
 root.visible=false
 assert.equal(skills.use('curl'),false)
 root.visible=true
 assert.equal(skills.use('wawa'),false)
 assert.ok(skills.use('curl'))
 draw(1,()=>null)
 assert.ok(skills.use('curl'))
 draw(2,()=>0,false)
 assert.ok(skills.use('curl'))
 draw(3);draw(4)
 assert.equal(root.matrixAutoUpdate,false)
 stay(root);draw(4.1)
 assert.equal(root.matrixAutoUpdate,true)
 assert.equal(root.getObjectByName('pet-skill').visible,false)
})
test('both dragons breathe from the moving muzzle in every outfit, even in flight',()=>{
 const {team,skills,draw,seat}=lab()
 let time=0
 for(const i of [0,1]){
  seat(i)
  const dragon=team.model(i,'dragon'),root=dragon.root
  dragon.mode('fly')
  for(const outfit of ['base','bunny','star','acorn','sheep']){
   dragon.dress(outfit)
   draw(time)
   assert.ok(skills.use('dragon'))
   const mouth=root.getObjectByName('fang').parent
   for(let frame=0;frame<50;frame++){
    dragon.move(time,.02,.05)
    draw(time+frame*.05)
    if(frame<12)continue
    const fire=root.getObjectByName('dragon-fire')
    const origin=mouth.localToWorld(new Vector3(0,-.144,.43))
    assert.ok(fire.getWorldPosition(new Vector3()).distanceTo(origin)<.0001)
    assert.ok(origin.y>1)
    for(const child of fire.children)assert.ok(child.geometry.attributes.position.array.every(Number.isFinite))
   }
   assert.equal(dragon.mode(),'fly')
   time+=9
  }
 }
})
test('slow software rendering still shows a full breath before the trail resumes',()=>{
 const {team,actor,skills,draw}=lab()
 draw(0)
 assert.ok(skills.use('dragon'))
 const frame=t=>skills.tick(t,.05,actor,()=>0,true,.56)
 frame(.1);frame(4.12);frame(8.17)
 assert.ok(team.model(0,'dragon').root.getObjectByName('dragon-fire').visible)
 assert.equal(skills.view(8.17).weight,1)
 assert.equal(skills.use('tiger'),false)
 for(let t=9;t<15;t++)frame(t)
 assert.equal(skills.view(15),undefined)
})

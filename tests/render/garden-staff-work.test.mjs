import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,Matrix4,Vector3} from 'three'
import {gardenDesk,gardenWork,gardenDeskWork,gardenHelperWork} from '../../src/render/plaza-gardens/garden-work.ts'
import {gardenHelpers,gardenRoom} from '../../src/world/plaza/plaza-gardens.ts'
import {animalFigure} from '../../src/render/people/animal-crew.ts'
import {joinLateAnimals} from '../../src/render/plaza/town-animals.ts'

test('gardener work phase is deterministic and eases back to greetings',()=>{
 assert.equal(gardenWork(0),0);assert.equal(gardenWork(4),.5);assert.equal(gardenWork(6),1)
 assert.equal(gardenWork(11),.5);assert.equal(gardenWork(12),0)
 for(let t=-32;t<32;t+=.125)assert.equal(gardenWork(t),gardenWork(t+16))
})
test('the real fawn watering can pours into the desk tray, never onto the floor',()=>{
 joinLateAnimals()
 const root=new Group(),f=animalFigure(root,'fawn'),desk=gardenRoom.stands.find(s=>s.id==='keeper')
 f.model.position.set(desk.x+gardenDesk.keeperX,gardenDesk.platformHeight,desk.z+gardenDesk.keeperZ)
 // Both the floor riser and staff base remain inside the existing solid desk stand.
 assert.ok(Math.abs(gardenDesk.keeperX)+.63<=desk.w)
 assert.ok(Math.abs(gardenDesk.keeperZ)+.44<=desk.d)
 const tick=gardenDeskWork(root,f,desk),drops=root.getObjectByName('garden-watering-drops')
 const initial=f.model.position.clone(),mat=new Matrix4(),p=new Vector3()
 tick(0);assert.equal(drops.visible,false)
 tick(7);assert.equal(drops.visible,true)
 for(let i=0;i<drops.count;i++){
  drops.getMatrixAt(i,mat);p.setFromMatrixPosition(mat)
  assert.ok(Math.abs(p.x-(desk.x+gardenDesk.trayX))<gardenDesk.trayHalfX)
  assert.ok(Math.abs(p.z-(desk.z+gardenDesk.trayZ))<gardenDesk.trayHalfZ)
  assert.ok(p.y>=gardenDesk.trayTop&&p.y<1.7)
 }
 tick(13);assert.equal(drops.visible,false);assert.ok(f.model.position.equals(initial))
})
test('each garden helper turns to work and back without shifting the interaction stand',()=>{
 for(const [i,helper] of gardenHelpers.entries()){
  const model=new Group(),head=new Group(),arms=[new Group(),new Group()]
  model.position.set(helper.x,.05,helper.z);model.add(head,...arms)
  const f={model,head,arms},initial=model.position.clone()
  gardenHelperWork(f,helper,7-i*2.7)
  assert.notEqual(model.rotation.y,helper.turn)
  assert.ok(model.position.equals(initial))
  gardenHelperWork(f,helper,13-i*2.7)
  assert.equal(model.rotation.y,helper.turn);assert.ok(model.position.equals(initial))
 }
})

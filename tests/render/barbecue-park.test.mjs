import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Matrix4,Scene,Vector3} from 'three'
import {skewers,startGrill,flipGrill} from '../../src/world/barbecue.ts'
import {barbecuePark} from '../../src/render/barbecue-park.ts'
import {span,rise} from '../../src/world/harbor.ts'

function picnic(){
 const home=new Scene()
 home.scale.set(span,rise,span)
 const park=barbecuePark(home,8,-14)
 home.updateMatrixWorld()
 return {home,park,get:name=>home.getObjectByName('barbecue-'+name)}
}

test('the BBQ deck, table and grill fit the reserved home footprint in world units',()=>{
 const {home,get}=picnic()
 const bounds=new Box3().setFromObject(get('park'),true)
 assert.ok(bounds.min.x>=8-2.1&&bounds.max.x<=8+2.1)
 assert.ok(bounds.min.z>=-14-1.35&&bounds.max.z<=-14+1.35)
 assert.ok(bounds.min.y<=0&&bounds.max.y>2.1)
 const p=get('park').getWorldPosition(new Vector3())
 assert.ok(p.distanceTo(new Vector3(8,0,-14))<.001)
 let draws=0
 home.traverse(o=>{if(o.isMesh)draws++})
 assert.ok(draws<=10)
})

test('food appears over lit coals, browns, chars and clears without rebuilding the picnic',()=>{
 const {get,park}=picnic()
 const food=get('skewers'),smoke=get('smoke'),heat=get('coals')
 assert.equal(food.visible,false)
 assert.equal(smoke.visible,false)
 park.tick(1,'grilling')
 assert.ok(food.visible&&smoke.visible&&heat.visible)
 const raw=food.material.color.getHex()
 park.tick(5,'ready')
 const gold=food.material.color.getHex()
 assert.notEqual(raw,gold)
 park.tick(9,'burnt')
 assert.ok(food.material.color.getHex()<gold)
 park.tick(12,'idle')
 assert.ok(!food.visible&&!smoke.visible&&!heat.visible)
 assert.equal(food,get('skewers'))
})

test('the picnic grill swaps ingredients and turns each skewer on its own axis',()=>{
 const {get,park}=picnic()
 const models=skewers.map(s=>get(s.id==='meat'?'skewers':s.id))
 const shapeSizes=new Set()
 for(const [i,s] of skewers.entries()){
  const raw=startGrill(s,100),turned=flipGrill(raw,100+.8*s.seconds)
  park.tick(0,'grilling',raw)
  const food=models[i]
  assert.deepEqual(models.filter(m=>m.visible),[food])
  shapeSizes.add(food.geometry.attributes.position.count)
  assert.equal(food.count,3)
  park.tick(2,'grilling',turned)
  park.tick(2.8,'ready',turned)
  for(let j=0;j<3;j++){
   const pose=new Matrix4()
   food.getMatrixAt(j,pose)
   assert.ok(pose.elements[5]<-.99)
   assert.ok(Math.abs(pose.elements[12]-(j-1)*.401)<1e-4)
  }
  park.tick(5,'idle',null)
  assert.ok(models.every(m=>!m.visible))
 }
 assert.equal(shapeSizes.size,3)
})

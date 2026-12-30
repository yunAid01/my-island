import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Matrix4,Scene,Vector3} from 'three'
import {skewers,startGrill,flipGrill} from '../../src/world/plaza/barbecue.ts'
import {barbecuePark} from '../../src/render/plaza/barbecue-park.ts'
import {span,rise} from '../../src/world/harbor/harbor.ts'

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

test('3D grill closeup keeps all three skewers above the controls, even on the flip',()=>{
 const {get,park}=picnic()
 const front=startGrill(skewers[2],0),back=flipGrill(front,2.75)
 park.tick(1,'grilling',back)
 park.tick(1.17,'grilling',back)
 const food=get('skewers')
 const m=new Matrix4()
 for(const [w,h,bottom] of [[390,844,120],[320,568,120],[568,320,95],[1280,800,125]]){
  const camera=park.frame(w,h,bottom)
  camera.updateMatrixWorld()
  for(let i=0;i<3;i++){
   food.getMatrixAt(i,m)
   for(const x of [-.12,.12])for(const y of [-.14,.14])for(const z of [-.48,.841]){
    const p=new Vector3(x,y,z).applyMatrix4(m).applyMatrix4(food.matrixWorld).project(camera)
    assert.ok(Math.abs(p.x)<.97&&p.y<.99&&p.y>2*bottom/h-1,'skewer inside safe area')
   }
  }
 }
})

test('the skewer browns gradually on both sides and resets for the next batch',()=>{
 const {get,park}=picnic()
 const front=startGrill(skewers[0],10),back=flipGrill(front,12.6)
 function tint(grill,t){
  park.tick(t,'grilling',grill,t)
  return get('shrimp').material.color.getHex()
 }
 const fresh=tint(front,10),warming=tint(front,11.3),gold=tint(front,12.5)
 assert.ok(fresh>warming&&warming>gold)
 assert.ok(tint(back,13.8)<tint(back,12.61))
 assert.equal(tint(startGrill(skewers[0],26),26),fresh)
})

test('a player or pet cannot block the grill lens and the normal camera keeps original visibility',()=>{
 const {park}=picnic()
 const guest=new Scene(),pet=new Scene()
 pet.visible=false
 assert.throws(()=>park.draw(320,568,120,[guest,pet],camera=>{
  assert.ok(camera.isPerspectiveCamera&&!guest.visible&&!pet.visible)
  throw new Error('dropped frame')
 }),/dropped frame/)
 assert.ok(guest.visible&&!pet.visible)
})

test('the cooking tongs are grounded on a serving ledge and only reach the grill during a flip',()=>{
 const {get,park,home}=picnic(),tool=get('tongs')
 assert.ok(tool?.isMesh)
 const mesh=tool.geometry.attributes.position
 assert.ok(mesh.count/3<1200,'compact single draw utensil model')
 const rest=tool.position.clone(),rotation=tool.rotation.clone()
 const raw=startGrill(skewers[0],0),flipped=flipGrill(raw,2.4)
 park.tick(2,'grilling',raw,2)
 assert.ok(tool.position.distanceTo(rest)<1e-6)
 park.tick(2.4,'grilling',flipped,2.4)
 park.tick(2.58,'grilling',flipped,2.58)
 assert.ok(tool.position.y>rest.y+.1)
 assert.ok(tool.position.z<rest.z-.35)
 assert.ok(Math.abs(tool.rotation.y)<.3)
 home.updateMatrixWorld()
 for(const [w,h,bottom] of [[390,844,120],[1280,800,125]]){
  const lens=park.frame(w,h,bottom);lens.updateMatrixWorld()
  const focal=tool.getWorldPosition(new Vector3()).project(lens)
  assert.ok(Math.abs(focal.x)<.97&&focal.y<.99&&focal.y>2*bottom/h-1,'tongs over food in safe camera area')
 }
 park.tick(2.9,'grilling',flipped,2.9)
 assert.ok(tool.position.distanceTo(rest)<1e-6&&Math.abs(tool.rotation.y-rotation.y)<1e-6)
 park.tick(3,'burnt',flipped,9)
 assert.ok(tool.position.distanceTo(rest)<1e-6)
 park.tick(5,'idle')
 assert.ok(tool.visible&&tool.position.distanceTo(rest)<1e-6)
 assert.equal(get('tongs'),tool)
})

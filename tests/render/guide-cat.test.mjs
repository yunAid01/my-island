import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Box3,Vector3} from 'three'
import {guideCat} from '../../src/render/people/guide-cat.ts'
import {ids} from '../../src/world/land/terrain.ts'

const shown=(guide,id)=>{
 guide.root.updateMatrixWorld(true)
 const cat=guide.root.getObjectByName('guide-cat-'+id)
 return {cat,box:new Box3().setFromObject(cat)}
}
test('one guide wears each island its own round loaf cat, standing on its paws',()=>{
 const guide=guideCat(new Scene())
 for(const id of ids){
  guide.animate(1,0,false,id)
  const {cat,box}=shown(guide,id),size=box.getSize(new Vector3())
  assert.ok(cat.visible,id)
  assert.equal(guide.root.children.filter(o=>o.name.startsWith('guide-cat-')&&o.visible).length,1,id+' alone')
  for(const n of ['body','ears','tail','paw','cap'])assert.ok(cat.getObjectByName('guide-cat-'+n),id+' '+n)
  assert.ok(Math.abs(box.min.y)<.03,id+' on the ground '+box.min.y)
  assert.ok(size.y>.85&&size.y<1.25,id+' height '+size.y)
  assert.ok(size.x>.95&&size.z>size.x,id+' a wide, long loaf '+size.x+' '+size.z)
 }
})
test('diagonal paws step only while walking, and a front paw greets a visitor',()=>{
 const guide=guideCat(new Scene())
 guide.animate(1,0,false,'home')
 const paws=[];guide.root.traverse(o=>{if(o.name==='guide-cat-paw')paws.push(o.parent)})
 const rest=paws.map(p=>p.position.clone())
 guide.animate(2,0,false,'home')
 paws.forEach((p,i)=>assert.ok(p.position.distanceTo(rest[i])<1e-9,'still paws stay planted'))
 for(let i=0;i<8;i++)guide.animate(2+i/30,.04,false,'home')
 const [fr,fl,br,bl]=paws.map((p,i)=>p.position.z-rest[i].z)
 assert.ok(Math.abs(fr-bl)<1e-9&&Math.abs(fl-br)<1e-9&&fr*fl<0,'diagonal gait')
 guide.animate(3,0,true,'home')
 assert.ok(paws[1].position.y>.2&&paws[0].position.y===0,'one paw waves')
})

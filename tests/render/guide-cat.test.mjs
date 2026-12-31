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
test('every move keeps the cat on the ground, whole, and back where it began',()=>{
 const seen=new Set()
 for(const id of ids){
  const guide=guideCat(new Scene())
  let name,prev
  for(let t=0;t<190;t+=1/30){
   guide.animate(t,0,false,id)
   name=guide.doing()
   if(name)seen.add(name==='own'?id:name)
   const cat=guide.root.getObjectByName('guide-cat-'+id),loaf=cat.children[0]
   const now=[loaf.position.y,loaf.rotation.z,loaf.children[0].rotation.x,loaf.children[0].rotation.z]
   // No snapping from one frame to the next, not even between moves.
   if(prev)now.forEach((v,i)=>assert.ok(Math.abs(v-prev[i])<.2,id+' '+name+' '+t.toFixed(2)+' jumps '+i+' '+(v-prev[i])))
   prev=now
   if(Math.round(t*30)%6||name==='own'&&id==='moon'||name==='pouncing')continue
   guide.root.updateMatrixWorld(true)
   let low=Infinity
   for(const n of ['guide-cat-body','guide-cat-cap','guide-cat-paw','guide-cat-tail-fur','guide-cat-ears'])cat.traverse(o=>{if(o.name===n)low=Math.min(low,new Box3().setFromObject(o,true).min.y)})
   assert.ok(low>-.09&&low<.03,id+' '+name+' '+t.toFixed(2)+' lowest point '+low)
  }
 }
 assert.equal(seen.size,19,'ten shared moves and one of its own for each island')
})
test('a visitor wakes the cat: it lets go of the move, then waves',()=>{
 const guide=guideCat(new Scene())
 let t=0
 while(guide.doing()!=='napping'&&t<300)guide.animate(t+=1/30,0,false,'lava')
 assert.equal(guide.doing(),'napping')
 for(let i=0;i<90;i++)guide.animate(t+=1/30,0,false,'lava')
 for(let i=0;i<30;i++)guide.animate(t+=1/30,0,true,'lava')
 assert.equal(guide.busy(),false)
 const paws=[];guide.root.traverse(o=>{if(o.name==='guide-cat-paw')paws.push(o.parent)})
 assert.ok(paws[1].position.y>.2)
})

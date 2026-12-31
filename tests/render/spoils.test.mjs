import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Matrix4,Vector3} from 'three'
import {gathering} from '../../src/render/pet-commands/gathering.ts'
import {litter} from '../../src/render/combat/litter.ts'
import {coinsFor,spoils} from '../../src/render/combat/spoils.ts'
const at={x:0,y:0,z:0},far={x:20,y:0,z:0}
const place=(mesh,i,m=new Matrix4())=>{mesh.getMatrixAt(i,m);return new Vector3().setFromMatrixPosition(m)}
test('coins hop out, come to rest on the ground, and wait there while a pet has an eye on them',()=>{
 const scene=new Scene(),heap=spoils(scene,()=>0),[coins,boxes]=scene.children
 heap.tick(1,far);heap.drop(at,{coins:5,gift:1},1)
 let top=0,y
 for(let t=1;t<4;t+=1/60){litter.watched=true;heap.tick(t,far);y=place(coins,0).y;top=Math.max(top,y);assert.ok(y>0,'never through the floor')}
 assert.ok(top>1);assert.equal(coins.count,5);assert.equal(boxes.count,2);assert.ok(y<.06);assert.equal(litter.lying(4).length,6)
})
test('without a pet they fly to the hunter, however far away',()=>{
 const scene=new Scene(),heap=spoils(scene,()=>0),[coins]=scene.children;litter.watched=false
 heap.tick(1,far);heap.drop(at,{coins:5,gift:1},1);let near=99
 for(let t=1;t<3.4;t+=1/60){heap.tick(t,far);if(coins.count)near=Math.min(near,place(coins,0).distanceTo(new Vector3(20,0,0)))}
 assert.ok(near<3);assert.equal(heap.lying(),0);assert.equal(coins.visible,false)
})
test('a pet that drops out in the middle, a long wait or a seventh heap leaves nothing behind',()=>{
 const heap=spoils(new Scene(),()=>0);heap.tick(1,far)
 for(let i=0;i<7;i++)heap.drop(at,{coins:9},1)
 assert.equal(heap.lying(),6);heap.clear();assert.equal(heap.lying(),0)
 heap.drop(at,{coins:2},1);for(let t=1;t<3;t+=1/60){litter.watched=true;heap.tick(t,far)}
 litter.scoop(litter.lying(3)[0],()=>undefined,3);for(let t=3;t<5;t+=1/60)heap.tick(t,far)
 assert.equal(heap.lying(),0)
})
test('up to three pets fetch every piece and hand it over beside their hunter, also what lies by a wall',()=>{
 const scene=new Scene(),heap=spoils(scene,()=>0),owner={x:0,z:3,yaw:Math.PI},you={x:0,y:0,z:3},floor=(x,z)=>x>1?null:0
 const pets=[0,1,3].map(i=>({x:i-2,z:4.5})),slots=[0,1,3],by=p=>pets[slots.indexOf(p)]
 const crew=gathering({mouth:(i,out)=>out.set(by(i).x,.6,by(i).z)}),phases=new Set();litter.watched=false
 heap.tick(1,you);heap.drop(at,{coins:8,gift:2},1);let end
 for(let t=1;t<14&&!end;t+=1/60){
  const chase=crew.acts(0,slots,by,owner,t,floor);heap.tick(t,you);phases.add(crew.phase())
  if(chase)for(const s of slots){const pos=by(s),a=chase.act(s,pos,pos,0);const d=Math.hypot(a.x-pos.x,a.z-pos.z),k=d?Math.min(1,(a.speed??7.5)/60/d):0;pos.x+=(a.x-pos.x)*k;pos.z+=(a.z-pos.z)*k}
  if(t>3&&!chase&&!heap.lying())end=t
 }
 assert.ok(end&&end<9,'took '+end);for(const p of ['fetch','back','joy'])assert.ok(phases.has(p),p)
})
test('a bigger reward is a bigger pile',()=>{assert.ok(coinsFor(12)<coinsFor(40));assert.ok(coinsFor(1000)<=8)})

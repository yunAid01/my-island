import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Matrix4,Vector3} from 'three'
import {coinsFor,spoils} from '../../src/render/combat/spoils.ts'
const at={x:0,y:0,z:0},far={x:20,y:0,z:0}
const run=(heap,from,to,you)=>{for(let t=from;t<to;t+=1/60)heap.tick(t,you)}
test('coins hop out, come to rest on the ground, and jump to whoever walks up',()=>{
 const scene=new Scene(),heap=spoils(scene,()=>0),[coins,boxes]=scene.children;let picked=0
 heap.tick(1,far);heap.drop(at,{coins:5,gift:1},1,()=>picked++)
 let top=0;const m=new Matrix4(),p=new Vector3()
 for(let t=1;t<4;t+=1/60){heap.tick(t,far);coins.getMatrixAt(0,m);p.setFromMatrixPosition(m);top=Math.max(top,p.y);assert.ok(p.y>0,'never through the floor')}
 assert.ok(top>1);assert.equal(coins.count,5);assert.equal(boxes.count,2);assert.ok(p.y<.06);assert.equal(picked,0)
 run(heap,4,5,at);assert.equal(picked,1);assert.equal(heap.lying(),0);assert.equal(coins.visible,false)
})
test('leaving, waiting too long or a fifth heap picks things up instead of losing them',()=>{
 const heap=spoils(new Scene(),()=>0);let picked=0
 for(let i=0;i<5;i++)heap.drop(at,{coins:9},1,()=>picked++)
 assert.equal(picked,1);heap.clear();assert.equal(picked,5)
 heap.drop(at,{coins:2},1,()=>picked++);heap.tick(60,far);assert.equal(picked,6)
})
test('a bigger reward is a bigger pile',()=>{assert.ok(coinsFor(12)<coinsFor(40));assert.ok(coinsFor(1000)<=8)})

import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Group,Vector3} from 'three'
import {friend} from '../../src/render/people/friends.ts'
import {waterparkView,waterparkFrame} from '../../src/render/waterpark/waterpark.ts'
import {waterparkDeck,waterparkPools,waterparkGround} from '../../src/world/waterpark/waterpark.ts'
import {span,rise} from '../../src/world/harbor/harbor.ts'
test('swimming articulates actual body, arms and legs; waterline keeps face visible',()=>{
 const scene=new Scene(),actor=friend(scene,false),p=waterparkPools[0]
 actor.root.position.set((p.left+p.right)/2,waterparkGround((p.left+p.right)/2,(p.front+p.back)/2),(p.front+p.back)/2)
 const body=actor.root.getObjectByName('portrait-body'),head=actor.root.getObjectByName('portrait-head')
 const hands=body.children.filter(v=>Math.abs(v.position.x)>.36&&Math.abs(v.position.x)<.39&&Math.abs(v.position.y-.795)<.01)
 assert.equal(hands.length,2)
 actor.animate(1,1,false,.02);actor.swim(1,true)
 const a=hands.map(v=>v.quaternion.clone()),foot=actor.root.getObjectByName('stride-boot')
 assert.ok(body.rotation.x>1)
 assert.ok(head.getWorldPosition(new Vector3()).y>waterparkDeck.y-.085)
 assert.ok(foot.getWorldPosition(new Vector3()).y<waterparkDeck.y-.085)
 actor.animate(1.3,1,false,.02);actor.swim(1.3,true)
 assert.ok(hands.every((v,i)=>v.quaternion.angleTo(a[i])>.1))
 actor.animate(2,0,false);assert.ok(Math.abs(body.rotation.x)<.2)
})
test('waterpark geometry is anchored in world metres and swimmer FX hide on dry deck',()=>{
 const scene=new Scene(),home=new Group();home.scale.set(span,rise,span);scene.add(home);waterparkView(home)
 const park=home.getObjectByName('seaside-waterpark');assert.ok(park)
 // Two halves now: the first pools, then the lazy river and splash island.
 assert.ok(park.children.length<30)
 const fx=park.children.at(-4),p=waterparkPools[0],x=(p.left+p.right)/2,z=(p.back+p.front)/2
 waterparkFrame(1,[{x,z,y:waterparkGround(x,z),visible:true}]);assert.ok(fx.visible)
 waterparkFrame(2,[{x:-11.8,z:110.6,y:waterparkDeck.y,visible:true}]);assert.equal(fx.visible,false)
})

// Directional wake crests must persist behind the swimmer in world coordinates.
test('swimming wake persists behind the body, is bounded and clears after leaving water',async()=>{
 const {swimWake}=await import('../../src/render/sea/swim-wake.ts'),{Matrix4}=await import('three')
 const fx=swimWake(new Group()),p=(x,z)=>({x,z,y:waterparkGround(x,z)})
 const matrix=new Matrix4(),center=new Vector3()
 const oldest=()=>{fx.ripples.getMatrixAt(0,matrix);return center.setFromMatrixPosition(matrix).clone()}
 fx.update(0,p(-20,110));assert.equal(fx.ripples.count,2);assert.equal(fx.splash.count,4)
 fx.update(.2,p(-19.5,110));assert.ok(fx.ripples.count>2);const mark=oldest()
 fx.update(.4,p(-19,110));assert.deepEqual(oldest().toArray(),mark.toArray());assert.ok(mark.x<-19)
 assert.ok(fx.ripples.count<=8&&fx.splash.count<=12);assert.equal(fx.root.children.length,2)
 fx.update(.6,p(-11.8,110));assert.equal(fx.root.visible,false);assert.equal(fx.ripples.count,0);assert.equal(fx.splash.count,0)
 fx.update(.8,p(-20,109));assert.equal(fx.ripples.count,2)
 fx.update(.9,p(-24,109));assert.equal(fx.ripples.count,2)
})

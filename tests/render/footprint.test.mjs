import assert from 'node:assert/strict'
import test from 'node:test'
import {span} from '../../src/world/land/scale.ts'
import * as journey from '../../src/world/travel/journey.ts'
import {groves} from '../../src/world/homes/home.ts'
import {treeBlocked} from '../../src/world/land/island-trees.ts'
import {woodlandGeometry} from '../../src/render/plants/woodland.ts'
import {islandWood} from '../../src/render/land/island-wood.ts'

test('a visible home grove trunk blocks, but the empty lawn beneath its canopy is walkable',()=>{
 const [u,v]=groves[2],x=u*span,z=v*span
 assert.equal(journey.ground('home',0,x+2,z),null,'legacy seed sampling remains unchanged')
 assert.equal(journey.walkingGround('home',0,x,z),null)
 assert.notEqual(journey.walkingGround('home',0,x+2,z),null,'outside trunk + walker radius')
 assert.equal(journey.walkingGround('home',0,x+.65,z),null)
})

test('expedition trunks match their visible broad bases instead of one fixed radius',()=>{
 for(const [kind,width] of [['pine',1],['birch',.68],['maple',1.03],['willow',.9],['palm',.9]]){
  const g=kind==='palm'?islandWood('amazon',kind):woodlandGeometry(kind),position=g.getAttribute('position')
  let base=0
  for(let i=0;i<position.count;i++)if(position.getY(i)>=-.1&&position.getY(i)<.75)base=Math.max(base,Math.hypot(position.getX(i),position.getZ(i)))
  const tree={x:0,y:0,z:0,kind,width,height:width,angle:0}
  assert.ok(treeBlocked([tree],base*width+.25,0),kind+' visible root/clearance')
  assert.ok(!treeBlocked([tree],base*width+.55,0),kind+' empty verge')
 }
})

test('manual walk uses the shared object predicate and slides only along a free axis',()=>{
 const blocked=(x,z)=>x>4.01
 const p=journey.advance('home',0,4,12,1,1,.05,blocked)
 assert.equal(p.x,4)
 assert.ok(p.z>12)
})

import {readSpot} from '../../src/world/talk/resume.ts'
import {Group} from 'three'
import {islandForest} from '../../src/render/land/island-forest.ts'
import {autoWalk} from '../../src/render/hud/autowalk.ts'
import {islandTrees} from '../../src/world/land/island-trees.ts'
import {treeRadius,stumpRadius} from '../../src/world/land/tree-footprint.ts'
import {settlement} from '../../src/world/land/settlement.ts'

test('newly passable grove lawn is also a valid saved login position',()=>{
 const [u,v]=groves[2],spot={zone:'home',seed:0,x:u*span+2,z:v*span,yaw:0}
 assert.deepEqual(readSpot(spot),spot)
})

test('expedition collision changes with the actual felled stump, saved reload, seat and regrowth',()=>{
 const storage=globalThis.localStorage,clock=Date.now,data=new Map()
 let now=1000,seat=0
 const root=new Group(),forest=islandForest(root,()=>seat),home=settlement(null)
 home.axe=true
 try{
  Date.now=()=>now;globalThis.localStorage={setItem:(k,v)=>data.set(k,v),getItem:k=>data.get(k)??null}
  const show=()=>{forest.clear();root.clear();forest.show('amazon',0)}
  show()
  const p=islandTrees('amazon',0).find(p=>treeRadius(p.kind,p.width)>stumpRadius+.08)
  assert.ok(p)
  const x=p.x+(treeRadius(p.kind,p.width)+stumpRadius)/2,z=p.z
  assert.ok(forest.blocked(x,z));assert.ok(forest.chop(p,home,p));forest.tick(0)
  assert.ok(forest.blocked(x,z),'standing tree before contact')
  forest.tick(Infinity)
  assert.ok(!forest.blocked(x,z),'narrower visible stump no longer blocks former trunk verge')
  assert.ok(forest.blocked(p.x,p.z),'solid visible stump still blocks')
  show();assert.ok(!forest.blocked(x,z),'saved stump reload')
  seat=1;forest.tick(Infinity);assert.ok(forest.blocked(x,z),'other seat has its own standing tree')
  seat=0;forest.tick(Infinity);assert.ok(!forest.blocked(x,z))
  now=3601000;forest.tick(Infinity);assert.ok(forest.blocked(x,z),'restored trunk after an hour')
 }finally{Date.now=clock;if(storage===undefined)delete globalThis.localStorage;else globalThis.localStorage=storage}
})

test('automatic route uses same object predicate, passes a free verge and stops if a solid arrives',()=>{
 const actor=new Group(),other=new Group(),noop=()=>{}
 const [u,v]=groves[2];actor.position.set(u*span+2,0,v*span);other.visible=false
 const last=globalThis.document;globalThis.document={getElementById:()=>({classList:{add:noop,remove:noop}})}
 let activeBlock=false,arrived=false
 try{
  const blocked=(x,z)=>activeBlock&&z>v*span+.4
  const walk=autoWalk([actor,other],[],()=>0,noop,noop,()=>'home',()=>0,()=>false,true,false,blocked)
  walk.walk(u*span+2,v*span+2,()=>{arrived=true});assert.ok(walk.busy())
  for(let i=0;i<50&&walk.busy();i++){walk.step(.05)}
  assert.ok(arrived);assert.ok(actor.position.z>v*span+1.9)
  actor.position.set(u*span+2,0,v*span);arrived=false
  walk.walk(u*span+2,v*span+2,()=>{arrived=true});assert.ok(walk.busy());activeBlock=true
  for(let i=0;i<50&&walk.busy();i++)walk.step(.05)
  assert.equal(arrived,false);assert.ok(actor.position.z<=v*span+.4+.001)
 }finally{if(last===undefined)delete globalThis.document;else globalThis.document=last}
})

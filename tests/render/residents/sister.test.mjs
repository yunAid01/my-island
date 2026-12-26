import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {newcomersHere,newcomersReady} from '../../../src/render/residents/club/arrive.ts'
import {sister,sisterAt} from '../../../src/world/residents/sister/day.ts'
test('the big sister appears near the player on the home island only',async()=>{
 await newcomersReady()
 const home=new T.Scene(),here=newcomersHere(home,()=>{},true,()=>{}),t=140,at=sisterAt(t),near=new T.Vector3(at.x,0,at.z+1.5)
 assert.equal(here.tick(new T.Vector3(at.x+80,0,at.z),true,t),undefined)
 assert.equal(home.children.length,0)
 assert.match(here.tick(near,true,t+.02).label,new RegExp(sister.name))
 assert.equal(home.children.filter(o=>o.visible&&Math.hypot(o.position.x-at.x,o.position.z-at.z)<1).length,1)
 here.tick(near,false,t+.04);assert.equal(home.children.filter(o=>o.visible).length,0)
 const other=new T.Scene();assert.equal(newcomersHere(other,()=>{},false,()=>{}).tick(near,true,t),undefined);assert.equal(other.children.length,0)
})
